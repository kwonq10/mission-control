# Mission Control

A local-first agent dashboard powered by [Ollama](https://ollama.com). Run open-source LLMs on your machine and interact with a team of specialist AI agents through a unified UI — no cloud, no API keys required.

![Agent Grid and Chat](https://placehold.co/800x400/0f1117/4d7fff?text=Mission+Control)

## Features

- **Agent Grid** — eight specialist agents (Orchestrator, Writer, Analyst, Security, Connector, Storage, Researcher, Executor), each with its own system prompt and status indicator
- **Chat** — streaming conversation with any agent; per-agent conversation history kept in memory
- **Model switcher** — change the active Ollama model from the chat header without restarting; each model shows its disk size and a short description
- **Model downloader** — pull any Ollama model directly from the UI with a real-time progress bar; preset shortcuts for common models
- **Vision / image input** — when a multimodal model is selected (detected via `/api/show`), an image attachment panel appears; supports file picker, clipboard paste, and drag-and-drop
- **Workspace** — persistent notes, artifacts, and logs saved to `data/workspace.json` via a local Vite dev-server middleware

## Requirements

| Tool | Version |
|------|---------|
| [Node.js](https://nodejs.org) | 18 or newer |
| [Ollama](https://ollama.com) | latest |

## Setup

```bash
# 1. Clone
git clone https://github.com/your-username/mission-control.git
cd mission-control

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env if you want a different default model

# 4. Pull a model (if you haven't already)
ollama pull qwen2.5-coder:1.5b

# 5. Start Ollama
ollama serve

# 6. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

## Ollama Connection

The Vite dev server proxies `/ollama/*` → `http://localhost:11434/*`, so the browser never makes cross-origin requests. Relevant endpoints used:

| Endpoint | Purpose |
|----------|---------|
| `POST /api/chat` | Streaming chat (NDJSON) |
| `GET /api/tags` | List installed models |
| `POST /api/pull` | Download a model |
| `POST /api/show` | Check model capabilities (vision detection) |

If Ollama is not running, the chat will show a connection error; all other UI remains functional.

## Workspace Persistence

Workspace entries are saved to `data/workspace.json` by a custom Vite plugin (`workspaceApiPlugin` in `vite.config.ts`). This file is excluded from version control via `.gitignore`.

> **Note:** Workspace persistence requires the Vite dev server to be running. It is not available in production builds (`npm run build`). For production use, replace the Vite middleware with a real backend.

## Project Structure

```
src/
  components/   React components (AgentGrid, ChatView, ChatInput, ...)
  hooks/        Custom hooks (useWorkspace, useModelPreference)
  lib/          Business logic (hermesClient, agentPrompts, modelMeta)
  types/        TypeScript types
  data/         Mock agent data and initial workspace seed
  api/          Workspace fetch/save helpers
```

## License

MIT — see [LICENSE](LICENSE).
