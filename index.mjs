import { createServer } from "node:http"
import { randomBytes } from "node:crypto"

const PROVIDER = "deepai-code"
const PROVIDER_NAME = "DeepAI Code"
const BASE = "https://api.deepai.org/deepai_code"
const AUTH = `${BASE}/desktop_auth/`
const EXCHANGE = `${BASE}/desktop_auth/exchange/`
const NPM = "@ai-sdk/openai-compatible"
const VERSION = "0.1.0"
const THEOS = "8"
const CALLBACK_TIMEOUT = 5 * 60 * 1000
const MAX_INPUT = 2 * 1024 * 1024

const MODEL_DEFS = {
  "deepseek-v4.1-flash": ["DeepSeek V4.1 Flash 1017", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "glm-5.3-flash": ["GLM 5.3 Flash", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "glm-5.3": ["GLM 5.3", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "claude-opus-5-5": ["Claude Opus 5.5", 320_000, 64_000, true, ["none", "low", "medium", "high"]],
  "claude-sonnet-5-5": ["Claude Sonnet 5.5", 320_000, 64_000, true, ["none", "low", "medium", "high"]],
  "claude-fable-5-2": ["Claude Fable 5.2", 320_000, 64_000, true, ["none", "low", "medium", "high"]],
  "deepai-cyber": ["DeepAI Cyber", 320_000, 131_072, true, ["none", "low", "medium", "high", "max"]],
  "gemini-4-argon": ["Gemini 4 Argon", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "gemini-4-carbon": ["Gemini 4 Carbon", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "gemini-4-hydrogen": ["Gemini 4 Hydrogen", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "glyph-cluster": ["Glyph Cluster", 256_000, 131_072, true, ["none", "low", "medium", "high"]],
  "gpt-6-astra": ["GPT-6 Astra", 320_000, 128_000, true, ["none", "low", "medium", "high"]],
  "gpt-6-luna": ["GPT-6 Luna", 320_000, 128_000, true, ["none", "low", "medium", "high"]],
  "gpt-6.1-sol": ["GPT-6.1 Sol", 320_000, 128_000, true, ["none", "low", "medium", "high"]],
  "gpt-6.1-terra": ["GPT-6.1 Terra", 320_000, 128_000, true, ["none", "low", "medium", "high"]],
  "kimi-k3": ["Kimi K3", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "kimi-k3.1-pro": ["Kimi K3.1 Pro", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "mimo-2.6-flash": ["MiMo 2.6 Flash", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "mimo-2.6-pro": ["MiMo 2.6 Pro", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "minimax-m3": ["MiniMax M3", 320_000, 131_000, true, ["none", "low", "medium", "high"]],
  "minimax-m3.1-flash": ["MiniMax M3.1 Flash", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "muse-ember": ["Muse Ember", 320_000, 131_072, true, ["none", "low", "medium", "high", "max"]],
  "muse-spark-1.3": ["Muse Spark 1.3", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "muse-wonder": ["Muse Wonder", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "qwen-3.8-flash": ["Qwen 3.8 Flash", 320_000, 128_000, true, ["none", "low", "medium", "high"]],
  "qwen-3.8-max-prime": ["Qwen 3.8 Max Prime", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
  "solar-mini-4": ["Solar Mini 4", 320_000, 131_072, true, ["none", "low", "medium", "high"]],
}

function modelDefs() {
  return Object.fromEntries(Object.entries(MODEL_DEFS).map(([id, [name, context, output, reasoning, levels]]) => [id, {
    name,
    limit: { context, output },
    reasoning,
    tool_call: true,
    modalities: { input: ["text", "image"], output: ["text"] },
    variants: levels.map((level) => ({ id: level, settings: { reasoningEffort: level } })),
  }]))
}

function apiKey(value) {
  const key = String(value ?? "").trim().replace(/^Bearer\s+/i, "")
  if (!key || key.length > 32_768 || /[\r\n\s]/.test(key)) throw new Error("DeepAI returned an invalid account key")
  return key
}

async function authorizeDeepAI(signal) {
  const state = randomBytes(32).toString("hex")
  let resolveCode
  let rejectCode
  let server
  let timer
  let settled = false
  const callback = new Promise((resolve, reject) => { resolveCode = resolve; rejectCode = reject })
  const cleanup = () => { clearTimeout(timer); server?.close() }
  const settle = (error, value) => {
    if (settled) return
    settled = true
    error ? rejectCode(error) : resolveCode(value)
  }
  server = createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://127.0.0.1")
    if (request.method !== "GET" || url.pathname !== "/auth-callback") return response.writeHead(404).end()
    const code = url.searchParams.get("code")
    const valid = url.searchParams.get("state") === state && typeof code === "string" && code.length > 0
    response.writeHead(valid ? 200 : 400, { "content-type": "text/html; charset=utf-8" })
    response.end(valid ? "<h1>DeepAI connected</h1><p>You can close this window.</p>" : "<h1>DeepAI sign-in failed</h1><p>Start again.</p>")
    if (valid) settle(undefined, code)
    else settle(new Error("DeepAI callback state or code was invalid"))
  })
  server.once("error", (error) => settle(error))
  signal?.addEventListener("abort", () => settle(new Error("DeepAI sign-in was cancelled")), { once: true })
  timer = setTimeout(() => settle(new Error("DeepAI sign-in timed out")), CALLBACK_TIMEOUT)
  await new Promise((resolve, reject) => { server.listen(0, "127.0.0.1", resolve); server.once("error", reject) })
  const address = server.address()
  if (!address || typeof address === "string") { cleanup(); throw new Error("DeepAI sign-in listener failed") }
  const url = `${AUTH}?${new URLSearchParams({ state, port: String(address.port) })}`
  return {
    url,
    instructions: "Sign in through the browser. DeepAI will redirect to the local callback and return you to Magpie.",
    method: "auto",
    async callback(_value, options = {}) {
      try {
        const code = await callback
        const response = await fetch(EXCHANGE, { method: "POST", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify({ code }), signal: options.signal ?? signal })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(`DeepAI sign-in exchange failed: HTTP ${response.status}`)
        const instance = randomBytes(16).toString("hex")
        return { type: "success", key: apiKey(data.api_key), accountId: String(data.username ?? "deepai").slice(0, 320), name: typeof data.username === "string" ? data.username.slice(0, 160) : undefined, isPro: data.is_pro === true, instance }
      } finally { cleanup() }
    },
  }
}

function transcript(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 256) throw new Error("messages must be a non-empty array")
  let length = 0
  const result = []
  for (const message of messages) {
    const role = message?.role
    if (!["system", "user", "assistant", "tool"].includes(role)) throw new Error("Unsupported message role")
    let content
    if (message.tool_calls) content = `[Previous tool calls were not executed by DeepAI Code.]\n${JSON.stringify(message.tool_calls)}`
    else if (role === "tool") content = `[Previous tool result; DeepAI Code cannot execute native tools through this adapter.]\n${String(message.content ?? "")}`
    else if (typeof message.content === "string") content = message.content
    else if (Array.isArray(message.content)) content = message.content.map((part) => { if (part?.type !== "text" || typeof part.text !== "string") throw new Error("Only text content is supported"); return part.text }).join("\n")
    else throw new Error("Text message content is required")
    length += content.length
    if (length > 1_048_576) throw new Error("Conversation text exceeds 1 MiB")
    result.push({ role: role === "tool" ? "assistant" : role, content })
  }
  return result
}

function modelMap(ids = Object.keys(MODEL_DEFS)) { return Object.fromEntries(ids.filter((id) => MODEL_DEFS[id]).map((id) => [id, modelDefs()[id]])) }

function rewriteHeaders(init, key, instance) {
  const headers = new Headers(init?.headers)
  headers.set("api-key", apiKey(key))
  headers.set("X-DeepAI-Code-Theos", THEOS)
  headers.set("X-DeepAI-Code-Instance", instance)
  headers.set("accept", headers.get("accept") ?? "text/event-stream, application/json")
  return headers
}

async function deepAIPluginFetch(getAuth, input, init) {
  const auth = await getAuth()
  if (!auth || auth.type !== "api") return new Response(JSON.stringify({ error: { message: "DeepAI Code sign-in required" } }), { status: 401, headers: { "content-type": "application/json", "x-magpie-sign-in": "expired" } })
  const headers = rewriteHeaders(init, auth.key, auth.instance)
  return fetch(input, { ...init, headers })
}

export default async function DeepAIPlugin() {
  return {
    config: async (cfg) => { cfg.provider ??= {}; cfg.provider[PROVIDER] ??= { name: PROVIDER_NAME, npm: NPM, api: BASE, models: modelMap() } },
    auth: {
      provider: PROVIDER,
      icon: "https://deepai.org/favicon.ico",
      methods: [{ type: "oauth", label: "Sign in with DeepAI Code", async authorize(_inputs, { signal } = {}) { return authorizeDeepAI(signal) } }],
      loader: async (getAuth) => ({ baseURL: BASE, fetch: (input, init) => deepAIPluginFetch(getAuth, input, init) }),
    },
    provider: { id: PROVIDER, async models(provider) { return provider.models } },
  }
}

export const _internal = { modelDefs, modelMap, transcript, rewriteHeaders }
