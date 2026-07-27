# AGENTS.md

## Cursor Cloud specific instructions

### Overview

SochiAI Realtor is a React 19 + Vite + Express app for AI-powered real estate agent management, targeting the Sochi property market. It uses Firebase Firestore for persistence and Google Gemini API for AI features.

### Running the app

- **Dev server**: `npm run dev` — starts Express + Vite on `http://localhost:3000`
- **Lint**: `npm run lint` (runs `tsc --noEmit`)
- **Build**: `npm run build` (Vite production build to `dist/`)

### Environment variables

Create `.env.local` in the repo root with:
```
GEMINI_API_KEY="your_key_here"
```
The Vite config injects this into the frontend bundle. Without a valid key, AI features (agent personality generation, chat negotiations) will fail, but the app still loads and non-AI CRUD features work.

### Key caveats

- The server binds to `0.0.0.0:3000`. No other port configuration exists.
- Firebase Firestore config is hardcoded in `firebase-applet-config.json` pointing to cloud project `sanguine-star-6f16k`. The app requires internet access to reach Firebase servers. There is no local emulator setup.
- The `/api/publish` and `/api/market-data` endpoints are fully mocked in `server.ts` — no external real estate platform integration exists.
- There are no automated tests in this repo (no test framework or test files).
- The `lint` script is TypeScript type-checking only (`tsc --noEmit`); there is no ESLint config.
- The **Объекты** view renders from hardcoded seed rows in `PropertiesList.tsx`; only agents are fetched from Firestore on mount. Publishing a draft listing calls the mocked `POST /api/publish` and updates local UI state.
- Firestore security rules may block create/update/delete unless Firebase Auth is configured; read-only UI flows and Express mock APIs work without auth.
- For automated UI checks in this VM, headless Chrome is available at `/usr/bin/google-chrome` (Puppeteer can use `puppeteer-core` without a bundled Chromium download).
