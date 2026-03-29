# AGENTS.md

Instructions for AI coding assistants and developers working in this project.

## Product Direction

This repo is no longer a multi-concept studio.

- Build a single front end: `Signal Atlas`.
- Treat it as a live local-intelligence surface, not a design gallery.
- Privilege New Orleans local culture, neighborhood texture, live events, and local reporting over generic national or world-news framing.
- Use the real normalized source material already gathered for the project whenever possible.

## Runtime And Deployment

- Replit remains the primary target runtime and deployment environment.
- Keep the app simple to run locally and simple to run on Replit.
- Prefer static or light-client architecture unless a real backend becomes necessary.
- Do not introduce infrastructure that blocks quick iteration.

## Atlas Data Rules

- The generated Atlas dataset is the source of truth for the front end.
- Preserve and reuse:
  - `signal-atlas-data.js`
  - `scripts/build_signal_atlas_assets.py`
- The map panel should remain a real New Orleans field view derived from Orleans Parish geometry, not an abstract placeholder.
- If the UI needs extra derived views, compute them from the generated Atlas feed rather than reintroducing unrelated mock panels.

## Frontend Rules

- Remove design-studio dross and any UI that exists only to compare alternate concepts.
- The app should read as one coherent product with one visual language.
- Keep the experience source-forward:
  - show publication names
  - show local reasoning
  - show recency
  - show place pressure
  - show category and source-family dynamics
- Filters belong to the live Atlas workflow, not to a concept-browser shell.
- Map interactions should feel operational:
  - zoom
  - pan
  - fullscreen inspection

## Research And Source Handling

- Favor local primary or near-primary cultural and newsroom sources already identified for this project.
- Keep WWOZ Livewire, local Substacks, and local news central to the feed composition.
- If new source material is added, normalize it into the same Atlas feed shape instead of hard-coding special cases into the UI.

## Secrets And Configuration

- Do not rely on checked-in secrets for deployment.
- Use Replit Secrets for deployed credentials.
- Keep local `.env` usage limited to development only.
- Never copy unrelated secrets into app code, sample data, or tracked config.

## Branching And Safety

- When a major UI rewrite begins, preserve the last working state on a branch before removing working code.
- Do not delete generated or scripted Atlas assets unless there is a replacement committed in the same pass.
- Prefer small, legible scripts and deterministic build steps so another agent can regenerate the Atlas dataset quickly.

## Out Of Scope For Now

- Cloudflare DNS automation
- Cloudflare Worker-specific runtime logic
- Final custom-domain binding
- Reintroducing alternate concept themes unless explicitly requested
