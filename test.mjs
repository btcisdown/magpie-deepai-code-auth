import assert from "node:assert/strict"
import { _internal } from "./index.mjs"

const models = _internal.modelMap(["deepseek-v4.1-flash", "claude-sonnet-5-5", "missing"])
assert.equal(models["deepseek-v4.1-flash"].limit.output, 131072)
assert.equal(models["claude-sonnet-5-5"].reasoning, true)
assert.equal(models["claude-sonnet-5-5"].tool_call, true)
assert.deepEqual(models["claude-sonnet-5-5"].modalities.input, ["text", "image"])
assert.equal(models.missing, undefined)

const headers = _internal.rewriteHeaders({ headers: { accept: "text/event-stream" } }, "fixture-key", "fixture-instance")
assert.equal(headers.get("api-key"), "fixture-key")
assert.equal(headers.get("X-DeepAI-Code-Theos"), "8")
assert.equal(headers.get("X-DeepAI-Code-Instance"), "fixture-instance")
assert.equal(headers.get("accept"), "text/event-stream")

const all = _internal.modelMap()
assert.equal(Object.keys(all).length, 27)
const ids = Object.keys(all)
assert.ok(ids.indexOf("deepseek-v4.1-flash") < 24)
assert.ok(ids.indexOf("qwen-3.8-flash") < 24)
assert.ok(ids.indexOf("gpt-6-luna") < 24)
console.log("PASS: DeepAI Code Magpie plugin fixtures")
