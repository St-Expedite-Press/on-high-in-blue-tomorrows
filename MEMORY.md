# MEMORY.md — Signal Atlas

Durable repo facts and a dated change log. Committed. Scrubbed: no secrets, no
tokens, no personal data. This supersedes the old "MEMORY is local-only, keep it
out of Git" convention from the pre-framework AGENTS.md — under the framework
standard, project MEMORY is committed.

## Durable facts

- `signal-atlas-data.js` is the checked-in runtime truth. It is **generated**
  (by `pipeline/load-data.js` or `scripts/build_signal_atlas_assets.py`), never
  hand-edited. It exports `atlasBuild`, `atlasMap`, `atlasFeed`.
- The data pipeline expects `Atlas_Graph` as a sibling directory:
  `../../Atlas_Graph/exports/signals.json`. That repo is not vendored here.
- The only runtime dependency is Playwright (`devDependencies`), used by the
  smoke gate and the screenshot script. `npm run build` is intentionally a no-op.
- `npm start` serves on port 3000; `npm run smoke` serves on port 4173. Different
  ports by design — the smoke test spawns its own server.
- Known weakness: the **flat signal substrate**. The runtime is a flat
  `atlasFeed`; the V2 object graph (Signals → Events → Entities → Places → Edges)
  is not built. The visible shell is ahead of the data beneath it.
- The runtime carries Events and Sources but **no real Listing records** yet,
  though `listing` is a declared type with a Classifieds surface.
- Archive branches exist on `origin` (do not delete):
  - `main-archive-2026-04-01-pre-atlas-refresh` — state before the Atlas refresh.
  - `min_working` — a minimal working checkpoint.
  - `pre-pipeline` — state before the data pipeline landed.
- Map geometry is the Orleans Parish TIGER/Line 2023 topological faces dataset
  (`atlasBuild.mapSource`).
- Primary deployment target is Replit; the app stays static-first.

## Change log

- **2026-07-11** — Framework restructure. Brought the repo to the Common Action
  framework standard: added thin `CLAUDE.md` shim; restructured `AGENTS.md` into
  the standard shape while preserving Platform Philosophy, Product Mode, Current
  Repo State, and Demo Posture with meaning intact; added `ONTOLOGY.md`,
  `PROCESSES.md`, `SKILLS.md`, `MEMORY.md`, `EVALS.md`, `PHASE-PLAN.md`; added
  thin surface `AGENTS.md` files in `src/`, `pipeline/`, `scripts/`, `docs/`.
  Moved entity taxonomy out of AGENTS into ONTOLOGY, workflow steps into
  PROCESSES, and V2 direction into PHASE-PLAN. Flipped MEMORY from local-only to
  committed per the standard. Flavor: front-end + data.
