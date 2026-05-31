# SQL Query Explainer

> Paste a SQL query, click **Explain SQL**, understand it in 30 seconds — powered by
> free local AI via [Ollama](https://ollama.com). No database. No auth. No paid APIs.
> Nothing leaves your machine.

Part of the **Free AI. Real Problems. Every Sunday.** series, built from the
[Sunday AI Template](https://github.com/KrishnaRode/sunday-ai-template).

---

## Features

- 🧠 Plain-English explanations written like a senior engineer teaching a junior one
- 🗂️ Structured output: Executive Summary · Step-by-step · Business Interpretation · Observations · Complexity badge
- ⚡ One screen, no clutter — the explanation **is** the product
- 🔒 100% local: your queries never leave your machine
- 🎛️ Robust error handling (Ollama offline, model missing, timeouts, malformed responses)
- 🌙 Premium dark UI (Next.js App Router + TypeScript + Tailwind v4)
- 🚀 One-command launcher for macOS, Linux, and Windows

---

## Architecture

```
Browser (app/page.tsx)
   │  paste SQL → click Explain
   ▼
POST /api/explain-sql  (app/api/explain-sql/route.ts)
   │  validate request
   ▼
lib/ollama.ts → buildExplainPrompt() → Ollama /api/generate (stream:false, format:"json")
   │  parse + coerce → SqlExplanation
   ▼
ExplanationView renders the answer
```

- **No server state, no database.** The Next.js API route is a thin, typed proxy to Ollama.
- **Model + branding** live in one file: [`app.config.ts`](app.config.ts).
- **Types** are shared end-to-end in [`lib/types.ts`](lib/types.ts).

### Project structure

```
app/
  api/explain-sql/route.ts   # POST endpoint → Ollama
  layout.tsx  page.tsx  globals.css
components/
  SqlEditor.tsx  ExplainButton.tsx  ExplanationView.tsx  LoadingState.tsx  ErrorMessage.tsx
lib/
  ollama.ts  prompts.ts  types.ts  sampleQuery.ts
app.config.ts                # product identity + default model
```

---

## Prerequisites

- **Node.js 18.18+** (LTS recommended) — <https://nodejs.org>
- **Ollama** — <https://ollama.com/download>

---

## Quick start (recommended)

The launcher checks your tools, starts Ollama, pulls the model, installs deps, and runs the app.

**macOS / Linux**

```bash
./run.sh
```

**Windows**

```bat
run.bat
```

Then open <http://localhost:3000>.

---

## Manual setup

```bash
# 1. Install and start Ollama, then pull the model
ollama pull qwen2.5-coder

# 2. Install dependencies
npm install

# 3. Run the dev server
npm run dev
```

Open <http://localhost:3000>.

> **Model note:** the default is `qwen2.5-coder` (great at SQL). Any installed model
> works — change `defaultModel` in [`app.config.ts`](app.config.ts), or set `MODEL=...`
> before running the launcher.

---

## Configuration

| Env var             | Default                  | Purpose                            |
| ------------------- | ------------------------ | ---------------------------------- |
| `OLLAMA_HOST`       | `http://localhost:11434` | Where the Ollama server listens    |
| `OLLAMA_TIMEOUT_MS` | `90000`                  | Per-request timeout (ms)           |
| `MODEL`             | from `app.config.ts`     | Model the launcher pulls/uses      |

---

## Troubleshooting

**"Ollama is not running. Start it using: ollama serve"**
Run `ollama serve` in a separate terminal (the launcher does this for you), then retry.

**"Model … is not installed."**
Pull it: `ollama pull qwen2.5-coder` (or whatever `defaultModel` is set to).

**Port 3000 already in use**
Run on another port: `PORT=3001 npm run dev` (macOS/Linux) or `set PORT=3001 && npm run dev` (Windows).

**The model is slow / times out**
Use a smaller model (e.g. `llama3.2:3b`) or raise `OLLAMA_TIMEOUT_MS`.

**Explanation looks malformed**
The app retries once and coerces the JSON. If it persists, the model may be too small —
try `qwen2.5-coder` or a larger variant.

---

## License

MIT — use it, remix it, ship your own Sunday build.
