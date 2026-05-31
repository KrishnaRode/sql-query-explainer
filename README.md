# SQL Query Explainer

> Paste a SQL query, click **Explain SQL**, understand it in 30 seconds — powered by
> free local AI via [Ollama](https://ollama.com). No database. No auth. No paid APIs.
> Nothing leaves your machine.

Part of the **Free AI. Real Problems. Every Sunday.** series, built from the
[Sunday AI Template](https://github.com/KrishnaRode/sunday-ai-template).

---

## Features

- 🧠 Plain-English explanations written like a senior engineer teaching a junior one
- 🗂️ Rich structured output: Executive Summary · **logical execution order, step by step** · Business Interpretation · Observations · Complexity badge
- 🎞️ **Comic-style execution view** — the query's run order animated, frame by frame
- 🛠️ **Improvements & fixes** (performance / syntax / semantic) with a **one-click "use this query"** that drops the optimized SQL back into the editor
- ⏳ **Staged loading UX** — live progress stages + timer so the local wait never feels frozen
- ✍️ **Character limit (5,000)** with a live counter that turns red at 90%
- 🤨 **Witty non-SQL guard** — paste prose or another language's code and get a friendly nudge instead of a wasted model call
- 🔒 100% local: your queries never leave your machine
- 🎛️ Robust error handling (Ollama offline, model missing, timeouts, malformed responses)
- 🌙 Premium dark UI (Next.js App Router + TypeScript + Tailwind v4)
- 🚀 One-command launcher for macOS, Linux, and Windows

---

## Tech stack

| Layer        | Choice                                   | Version     |
| ------------ | ---------------------------------------- | ----------- |
| Framework    | Next.js (App Router)                     | `^15.5.18`  |
| UI library   | React                                    | `19.0.0`    |
| Language     | TypeScript                               | `5.7.3`     |
| Styling      | Tailwind CSS v4 (`@tailwindcss/postcss`) | `^4.3.0`    |
| AI runtime   | Ollama (local HTTP API)                  | —           |
| Animations   | Hand-rolled CSS keyframes (no library)   | —           |

No runtime dependencies beyond `next` / `react` / `react-dom` — no component library, no
state manager, no HTTP client. All UI polish is plain CSS + React, and every animation
respects `prefers-reduced-motion`.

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
  SqlEditor.tsx              # editor + character counter
  ExplainButton.tsx
  ExplanationView.tsx        # composes all result sections
  ExecutionSteps.tsx         # logical execution order, step by step
  ExecutionComic.tsx         # animated comic-strip execution view
  ImprovementsView.tsx       # fixes + "use this query" button
  LoadingState.tsx           # staged progress loader
  ErrorMessage.tsx
  NonSqlAlert.tsx            # witty non-SQL input guard modal
lib/
  ollama.ts                  # Ollama client: limits, retries, JSON coercion
  prompts.ts                 # the explanation prompt
  sqlGuard.ts                # client-side "is this even SQL?" classifier
  types.ts                   # end-to-end shared types
  sampleQuery.ts
app.config.ts                # product identity, default model, limits
```

---

## Prerequisites

- **Node.js 18.18+** (LTS recommended) — <https://nodejs.org>
- **Ollama** — <https://ollama.com/download>

---

## Minimum system requirements

The app itself is featherweight — the real demand comes from running the model locally
via Ollama, which is **RAM-bound**. Numbers below are for the default `qwen2.5-coder`
(7B, ~4.7 GB download).

| Resource | Minimum                      | Recommended                  |
| -------- | ---------------------------- | ---------------------------- |
| OS       | macOS 12+, Windows 10+, or modern Linux | Apple Silicon / recent x86-64 |
| RAM      | **8 GB**                     | **16 GB+**                   |
| Disk     | ~6 GB free (model + deps)    | 10 GB+ free                  |
| CPU/GPU  | Any modern 64-bit CPU (CPU-only works) | GPU or Apple Silicon for fast responses |

**Notes**

- **RAM is the bottleneck.** On 8 GB, close other heavy apps; a 7B model leaves little headroom.
- **No GPU needed** — Ollama runs CPU-only, just slower. Apple Silicon (M-series) is excellent out of the box.
- **Low on RAM or want speed?** Use a smaller model: `MODEL=llama3.2:3b ./run.sh` (~2 GB, runs comfortably on 8 GB). Trade-off: shorter, less detailed explanations.
- **First run is the slow one** — the model download and initial load dominate; later runs are much faster.

---

## Quick start (recommended)

One command does everything. The launcher runs these steps in order:

1. Checks **Node.js** is installed (else points you to nodejs.org)
2. Checks **Ollama** is installed (else points you to ollama.com/download)
3. Starts the Ollama server (`ollama serve`) if it isn't already running
4. **Pulls the model** if it's missing (first run only — can take a few minutes)
5. Runs `npm install` if `node_modules` is absent
6. Starts the dev server on **<http://localhost:3000>**

> The launcher does **not** open your browser automatically — open the URL yourself once it says the app is starting.

**macOS / Linux**

```bash
./run.sh
```

If you get a permission error, make it executable first:

```bash
chmod +x run.sh && ./run.sh
```

**Windows**

Double-click `run.bat` in Explorer, or from a terminal (Command Prompt or PowerShell) in the project folder:

```bat
run.bat
```

To use a different model for the run, set `MODEL` first:

```bat
REM Command Prompt
set MODEL=llama3.2:3b && run.bat
```

```powershell
# PowerShell
$env:MODEL="llama3.2:3b"; .\run.bat
```

On macOS / Linux the equivalent is:

```bash
MODEL=llama3.2:3b ./run.sh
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

### Limits & behavior

| Setting                | Value                  | Where                         | Notes                                                        |
| ---------------------- | ---------------------- | ----------------------------- | ------------------------------------------------------------ |
| Default model          | `qwen2.5-coder`        | `app.config.ts` `defaultModel`| Any installed model works                                    |
| Max query length       | `5,000` chars          | `app.config.ts` `maxQueryChars`| Counter turns red at 90% (4,500)                            |
| Request timeout        | `90s`                  | `lib/ollama.ts` (`OLLAMA_TIMEOUT_MS`) | Aborts and returns a `TIMEOUT` error                  |
| Retries                | `1`                    | `lib/ollama.ts`               | Retries transient/parse errors only — never config errors    |
| Sampling temperature   | `0.2`                  | `lib/ollama.ts`               | Low, for consistent structured JSON                          |
| Output token cap       | none                   | —                             | Bounded only by the model's context window                   |
| Streaming              | off                    | `lib/ollama.ts`               | `stream:false, format:"json"` — one structured response      |
| Input guard            | client-side            | `lib/sqlGuard.ts`             | Blocks non-SQL before it reaches the model                   |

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
