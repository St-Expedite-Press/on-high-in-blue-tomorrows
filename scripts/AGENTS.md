# scripts/ — gate, screenshots, asset builder

Tooling around the app, not the app itself.

- `smoke/playwright-smoke.mjs` — the gate. Spawns `server.js` (default
  `PORT=4173`), drives Chromium through app load, main grid, Classifieds rail,
  and Mixtape detail navigation, and fails on any console error.
- `screenshot.mjs` — regenerates `docs/screenshots/*.png` from the live UI
  (needs `npm start` running, or set `BASE_URL`).
- `build_signal_atlas_assets.py` — Python asset builder. Fetches the Orleans
  Parish TIGER/Line faces dataset and scrapes source feeds over the network, then
  writes `signal-atlas-data.js`. Needs `requests`, `pyshp`, `beautifulsoup4`.

## Local rules

- The smoke test is the repo's proof-of-done. Do not weaken its assertions to
  make a change pass. If it fails, the change is not done.
- `build_signal_atlas_assets.py` touches the network — treat a run as
  intentional, not incidental. Prefer `npm run pipeline` for routine refreshes.
- Regenerate screenshots after any material layout change so docs do not drift.

## Gate

`npm run smoke` (this directory hosts it).

## Gotchas

- Smoke uses port 4173; `npm start` uses 3000. Don't assume one port.

Project doctrine: `../AGENTS.md`
