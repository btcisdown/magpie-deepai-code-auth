import assert from "node:assert/strict"
import { _internal } from "./index.mjs"

const models = _internal.modelMap(["deepseek-v4.1-flash", "claude-sonnet-5-5", "missing"])
assert.equal(models["deepseek-v4.1-flash"].limit.output, 131072)
assert.equal(models["claude-sonnet-5-5"].reasoning, true)
assert.equal(models.missing, undefined)

const transcript = _internal.transcript([
  { role: "system", content: "Be concise." },
  { role: "user", content: "hi" },
  { role: "assistant", content: null, tool_calls: [{ id: "call-1", type: "function", function: { name: "read", arguments: "{}" } }] },
  { role: "tool", content: "tool output" },
  { role: "user", content: "continue" },
])
assert.equal(transcript.at(-1).role, "user")
assert.match(transcript[2].content, /Previous tool calls were not executed by DeepAI Code/)
assert.match(transcript[3].content, /Previous tool result; DeepAI Code cannot execute native tools/)

const headers = _internal.rewriteHeaders({ headers: { accept: "text/event-stream" } }, "fixture-key", "fixture-instance")
assert.equal(headers.get("api-key"), "fixture-key")
assert.equal(headers.get("X-DeepAI-Code-Theos"), "8")
assert.equal(headers.get("X-DeepAI-Code-Instance"), "fixture-instance")
console.log("PASS: DeepAI Code Magpie plugin fixtures")
