# magpie-deepai-code-auth

Magpie/OpenCode provider plugin for DeepAI Code's desktop account lane.

## Install from GitHub

```powershell
magpie plugin add github:btcisdown/magpie-deepai-code-auth#v0.1.2
magpie plugin login deepai-code
```

## Sign in

1. Run `magpie plugin login deepai-code`.
2. Complete the DeepAI Code browser sign-in.
3. DeepAI redirects to the local callback and Magpie exchanges the code for the account key.

The plugin follows the DeepAI Code desktop flow:

- `https://api.deepai.org/deepai_code/desktop_auth/`
- local `127.0.0.1` callback with state validation
- `POST /deepai_code/desktop_auth/exchange/`
- `api-key` authentication
- `X-DeepAI-Code-Theos: 8`
- per-installation `X-DeepAI-Code-Instance`

Credentials stay in Magpie's plugin auth store. The plugin does not read browser cookies, DeepAI local files, or another application's account database.

## Supported behavior

- 27 DeepAI Code models from the shipped desktop profile. Magpie can show fewer models when its gateway limits how many entries a plugin may list, so the verified free-lane tool-capable models (`deepseek-v4.1-flash`, `qwen-3.8-flash`, `gpt-6-luna`) are kept near the top of the catalog.
- OpenAI-compatible chat completions through `https://api.deepai.org/deepai_code`.
- Streaming and non-streaming responses.
- Native OpenAI `tools`, `tool_choice`, `tool_calls`, and `tool` result messages passed through unchanged so OpenCode/Magpie can execute tool calls locally and modify files on the PC.
- Reasoning variants: `none`, `low`, `medium`, and `high` where DeepAI exposes them.
- Image content parts are passed through to DeepAI models. The catalog advertises image input for every model.
- Upstream availability errors pass through with DeepAI's message: HTTP 403 `machine_required` means the free daily Theos are unavailable, and HTTP 400 `model_not_found` means that model alias is not served on the endpoint. Restarting sign-in or retrying later is safe; no purchase or top-up is attempted.

## Checks

```powershell
node --check index.mjs
node test.mjs
npm pack --dry-run
```

DeepAI Code page: https://deepai.org/chat/ai-code
