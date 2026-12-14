# magpie-deepai-code-auth

Magpie/OpenCode provider plugin for DeepAI Code's desktop account lane.

## Install from GitHub

```powershell
magpie plugin add github:btcisdown/magpie-deepai-code-auth#v0.1.0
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

- 26 DeepAI Code models from the shipped desktop profile.
- OpenAI-compatible chat completions through `https://api.deepai.org/deepai_code`.
- Streaming and non-streaming responses.
- Reasoning variants: `none`, `low`, `medium`, and `high` where DeepAI exposes them.
- Historical tool-call and tool-result context flattened into text. Native tool support remains disabled in the adapter.
- Image input is advertised because DeepAI Code models accept it; request translation currently accepts text blocks only and fails clearly on image parts.

## Checks

```powershell
node --check index.mjs
node test.mjs
npm pack --dry-run
```

DeepAI Code page: https://deepai.org/chat/ai-code
