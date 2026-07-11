# PROCESSES.md — Signal Atlas procedures

Ordered, repeatable procedures for the real workflows in this repo. Task routing
(which procedure for which job) is in `SKILLS.md`; this file is the steps.

## 1. First-run setup

1. `npm install` — pulls Playwright, the only dependency.
2. `npm start` — serves the static app on `http://localhost:3000`.
3. Open the page. Confirm the map, the mixed grid, and the Classifieds rail render.

## 2. Data refresh (regenerate the runtime)

`signal-atlas-data.js` is generated, never hand-edited. Two generators exist:

**Preferred — `npm run pipeline`:**

1. Ensure `Atlas_Graph` is a sibling directory with `exports/signals.json`
   present (`../../Atlas_Graph/exports/signals.json` relative to `pipeline/`).
2. `npm run pipeline`. It reads the export, recomputes `atlasBuild` stats, and
   writes `signal-atlas-data.js`.
3. Read the console line — it reports the event and source counts written.
4. Run the gate (procedure 4). Commit the regenerated module only if smoke passes.

**Heavy — `scripts/build_signal_atlas_assets.py`:**

Fetches the Orleans Parish TIGER/Line faces dataset and scrapes source feeds over
the network, then writes `signal-atlas-data.js` directly. Requires Python with
`requests`, `pyshp`, `beautifulsoup4`. Use only when rebuilding map geometry or
re-scraping sources; it touches the network. Gate afterward.

If neither input is available, stop and report — do not hand-author feed data.

## 3. UI change → smoke loop

1. Put new UI logic in a focused module under `src/ui/`. Keep `app.js` thin.
   Controlled vocabulary constants go in `src/schema/atlas-taxonomy.js`.
2. `npm start` and check the change against the running app, not just the code.
3. Preserve the map/feed linkage, bottom filters, map focus, and fullscreen map.
   Do not open large dead zones in the layout.
4. `npm run smoke`. Fix until it passes. Report failures with output.
5. If the visible layout changed materially, run procedure 5.

## 4. Gate (proves work is done)

1. `npm run smoke` — launches `server.js` (default `PORT=4173`) and drives
   Chromium through: app loads, main grid renders, Classifieds rail renders,
   Mixtape detail navigation works, and no console errors.
2. Green means done. Red means not done — report the failure, do not claim success.

## 5. Demo-surface upkeep (docs stay current with the UI)

The README, screenshots, and diagrams are part of the product. Keep them from drifting.

1. Screenshots: `npm start`, then `node scripts/screenshot.mjs` to regenerate
   `docs/screenshots/*.png` from the live UI.
2. Diagrams: edit the source in `docs/diagrams/*.dot`, then regenerate the
   rendered `.png`/`.svg` (Graphviz). Do not hand-edit the rendered assets.
3. Update `README.md` and `AGENTS.md` together when the visible structure changes.
4. Do not delete a generated asset unless its replacement lands in the same pass.

## 6. Change discipline

- Work in small, legible commits. Preserve a stable branch or checkpoint before a
  destructive rewrite (archive branches already exist — see `MEMORY.md`).
- Keep generated exports and pipeline logic inspectable by humans.
- Record identity/doctrine changes in `MEMORY.md` with a date.
