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
console.log("PASS: DeepAI Code Magpie plugin fixtures")
