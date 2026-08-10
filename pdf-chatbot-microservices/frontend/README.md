# PDF Chatbot Frontend (React + Vite)

## What each file does

- **`package.json`** — lists dependencies (`react`, `react-dom`) and dev tools (`vite`). `npm install` reads this to know what to download.
- **`vite.config.js`** — configures Vite, the dev server/build tool. Vite is what gives you instant hot-reload while coding — save a file, browser updates immediately, no manual refresh.
- **`index.html`** — the one real HTML file. React takes over the empty `<div id="root">` and renders everything into it — this is why React apps are called "single-page apps."
- **`src/main.jsx`** — the actual entry point; tells React "render `<App />` into the `#root` div."
- **`src/api.js`** — every call to your FastAPI backend lives here, in one place. If the backend URL changes (e.g. once deployed to AWS), you change ONE line here, not hunt through every component.
- **`src/App.jsx`** — the top-level component. Owns the shared state (which document is selected, the document list) and passes it down to children as props.
- **`src/components/UploadPanel.jsx`** — the "Upload PDF" button + file picker.
- **`src/components/DocumentList.jsx`** — sidebar list of uploaded documents, lets you pick one to scope chat to (or "All documents").
- **`src/components/ChatWindow.jsx`** — the actual chat UI: message history, input box, calls `/chat/ask`.
- **`src/styles.css`** — plain CSS, no framework, kept simple so nothing is hidden behind a build step you don't control.

## How to run it locally

1. Install Node.js if you don't have it: https://nodejs.org (LTS version)
2. From this folder:
   ```
   npm install
   npm run dev
   ```
3. Open the URL it prints (usually `http://localhost:5173`)

**Important:** your FastAPI backend must be running at `http://127.0.0.1:8000` (via `python -m app.main`) at the same time — this frontend is a separate process that talks to it over HTTP. Two terminals running side by side: one for the backend, one for `npm run dev`.

## Where to swap in your existing folder

Replace your current `frontend/` folder with everything in this one. Backend code (`app/`) doesn't change.

## Backend URL configuration

`src/api.js` reads the backend URL from `VITE_API_URL` (a Vite env variable), falling back to `http://127.0.0.1:8000` if not set. This is set in `.env` (already included, points at localhost for local dev — not committed to git). When deploying, set `VITE_API_URL` to your real backend address (e.g. your EC2 public IP) in the `.env` used for that build — no code changes needed. `.env.example` shows the shape without real values, safe to commit.

## Backlog / later improvements
- Switch `askQuestion` in `api.js` to a WebSocket connection once we build streaming chat (tracked in your project's `ROADMAP.md`)
