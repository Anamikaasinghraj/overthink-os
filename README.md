# overthink.exe — Your Mind OS

A Next.js / React / CSS self-reflection project, with OpenAI Responses API only. The default model is `gpt-6-luna`; you can change it to a Responses-compatible model available in your OpenAI project. The server uses native Node fetch, no extra SDK required.

## Windows / Google Antigravity
1. Extract the ZIP. Open the **overthink-os** folder containing `package.json` in Antigravity (File > Open Folder).
2. Open Terminal > New Terminal. Run `node -v` (Node >=20.9), then `npm install`.
3. Create `.env.local` next to package.json. Copy the two lines from `.env.example`, add your own OpenAI key after `OPENAI_API_KEY=`. Never paste a secret in an agent chat or commit it. Existing active OpenAI key can be reused. Create keys at https://platform.openai.com/api-keys and check API billing at https://platform.openai.com/settings/organization/billing/overview.
4. Run `npm run dev`. If Windows PowerShell blocks npm scripts, use `npm.cmd install` and `npm.cmd run dev` instead.
5. Open http://localhost:3001. Port 3001 avoids the usual grammar-checker port 3000. Stop the server with Ctrl+C; restart after changing environment variables.
6. Choose a mode, enter text, acknowledge the data notice, and click Untangle my thoughts. Without a key, choose any mode and use Try a sample (fixed, explicitly labeled; no API call). Brain RAM Cleaner and local release work without a key.
7. Optional: stop dev and run `npm run build` to verify production compilation.

## Features
Nine reflection modes: Brain Dump, BrainCourt, What If?, Unsent Messages, 3AM Mode, Brain RAM Cleaner, Let It Go, Future Self and Reality Check. Manual thought tabs, cosmic animated artwork, mobile layout, copy result, local release animation, mode-specific samples, interactive What If branching map, locally generated rain-like audio in 3AM Mode, particle release, character count and error handling.

## Privacy & deployment
The key stays on the server. No persistent journal or database is used. Input is sent to OpenAI only when a live reflection is requested with consent; `store:false` is requested for Responses, but OpenAI's applicable data retention policies still apply. Clearing the screen does not delete provider-side records. This is a local personal project, not a clinical or crisis service, and AI may be inaccurate. The server binds to localhost. Before public deployment add authentication, robust rate limits, abuse protection, privacy disclosures and appropriate safety review. API usage may cost money. Do not expose .env.local.

## Tests
Run `npm test` for offline mode and mocked API tests. These tests do not call OpenAI or use credits.
