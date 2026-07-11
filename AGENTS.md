# AGENTS.md — Signal Atlas

Signal Atlas is a static-first local-intelligence surface for New Orleans. It
collapses local reporting, neighborhood writing, live events, and curated
Mixtapes into one place-driven reading environment: one map, one feed, one
visual system. This file is the project doctrine. Surfaces carry their own thin
`AGENTS.md`; see routing at the bottom.

## Doctrine block

Root non-negotiables, restated so they survive a bare clone:

- **Never invent** facts, sources, metrics, quotes, or outcomes. If a signal
  isn't in the checked-in data, it doesn't exist. Mark anything unsourced or
  leave it out.
- **Never present** proposed copy or a mock number as a verified result.
- **Ask before the irreversible:** pushing, deleting generated assets, force
  operations, editing `.env` or anything holding credentials.
- **Report faithfully.** A failing `npm run smoke` is reported as failing, with
  output. Skipped steps are named. Done means the gate passed.

Voice floor (full hand in the root `VOICE.md`):

- Verdict first, then the reason. Don't make the reader wait for the point.
- Concrete over abstract: name the file, the function, the command.
- Plain Anglo-Saxon verb over the corporate Latinate one. Say the true thing and stop.
- Name uncertainty out loud: "this is unverified," "I assumed X because Y."
- No corporate filler, no hype, no reflexive apology.

## Locked invariants

Treat these as locked. No change without explicit approval, and name the risk first.

- **New Orleans is the default locality.** Do not add another city mode unless a
  task explicitly changes city scope.
- **One map, one feed, one visual system, one coherent surface.** Do not inflate
  it into a dashboard, brand deck, chat app, or multi-mode gallery.
- The Orleans Parish map and its `placeKey` vocabulary are the locality spine.
  Do not remove the map or collapse it into decorative graphics.
- `signal-atlas-data.js` is generated. Do not hand-edit it; regenerate it.

## Platform Philosophy

This platform is defined by what it enables a user to do, not what it contains. A
user should be able to arrive with a question, move from orientation to evidence
to action without leaving the environment, and work across knowledge, data,
models, and people in one continuous surface.

That continuity matters more than feature count. The product should reduce the
time between asking a question and participating meaningfully in its
investigation, and shorten the distance between people working on related problems.

## Product Mode

This repo is Signal Atlas, not a concept gallery.

- Preserve one map, one feed, one visual system, and one coherent New
  Orleans-first intelligence surface.
- Keep New Orleans as the default locality unless a task explicitly changes city scope.
- Keep the experience technical, restrained, and product-like. Do not inflate it
  into a dashboard, brand deck, chat app, or multi-mode gallery.

## Current Repo State

The app is static-first and export-driven, but the visible surface now reads more
like a product demo than a technical prototype.

- `signal-atlas-data.js` is the checked-in runtime truth today.
- `app.js` is a thin bootstrap and event-wiring layer. New UI logic goes in
  focused modules under `src/ui/`.
- `src/atlas-mixtapes.js` holds curated and draft Mixtape definitions that bind
  Sources and Events into one user-facing set model.
- `src/atlas-graph.js` is the read/query layer; the renderer does not read
  `atlasFeed` directly after startup.
- `src/schema/atlas-taxonomy.js` is the home for controlled taxonomy and schema constants.
- `server.js` is a lightweight static server for Replit and local preview.
- `docs/screenshots/` and `docs/diagrams/` are part of the product-demo surface.
  Keep them current with the actual UI and architecture.
- The visible shell is worth preserving. The weakness is still the flat signal
  substrate beneath it.

## Demo Posture

Assume the repo may be shown to someone with little or no background in the
implementation.

- Prefer plain-language explanations before internal jargon.
- Favor diagrams that explain what the user sees and why it matters, not just
  module names.
- Keep screenshots current with the shipped interface.
- Treat the README, screenshots, and diagrams as product, not afterthoughts.

## Key files

- `index.html`, `styles.css` — static shell and the full styling layer.
- `app.js` — bootstrap and event wiring; keep it thin.
- `signal-atlas-data.js` — generated runtime module: `atlasBuild`, `atlasMap`, `atlasFeed`.
- `src/atlas-graph.js` — query/projection layer.
- `src/atlas-mixtapes.js` — seeded and draft Mixtape definitions.
- `src/schema/atlas-taxonomy.js` — controlled vocabulary and UI constants.
- `src/ui/` — `render.js`, `map.js`, `state.js`, `filters.js`.
- `pipeline/load-data.js` — regenerates `signal-atlas-data.js` from an `Atlas_Graph` export.
- `scripts/smoke/playwright-smoke.mjs` — the gate.

## Run and gate

```bash
npm install        # installs Playwright (only dependency)
npm start          # static server on http://localhost:3000
npm run pipeline   # regenerate signal-atlas-data.js from ../../Atlas_Graph export
npm run smoke      # GATE: Playwright smoke test (defaults to PORT 4173)
```

`npm run build` is a no-op by design — the app is static, with no compile step.
`npm run smoke` is what proves a change is done.

## Routing to surfaces

- `src/AGENTS.md` — UI, query, schema modules.
- `pipeline/AGENTS.md` — data regeneration.
- `scripts/AGENTS.md` — smoke gate, screenshots, Python asset builder.
- `docs/AGENTS.md` — screenshots and diagrams (the demo surface).

Object families: `ONTOLOGY.md`. Procedures: `PROCESSES.md`. Task routing:
`SKILLS.md`. Durable facts and change log: `MEMORY.md`. Phase: `PHASE-PLAN.md`.
