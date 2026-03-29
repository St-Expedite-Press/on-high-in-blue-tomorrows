# AGENTS.md

Instructions for coding agents and human collaborators working in this repo.

## Product baseline

This repository is a single-product front end now. Do not treat it like a concept gallery.

- Build and refine `Signal Atlas`
- Keep New Orleans as the active default locality unless the user explicitly changes cities
- Weight local culture, events, neighborhoods, and local reporting above generic national framing
- Make the interface feel like a live instrument, not a blog, dashboard template, or speculative brand deck

## What is live on `main`

`main` should stay aligned with the current Atlas-only experience:

- one map
- one feed
- one visual system
- one set of filters

The old multi-concept shell belongs to history. The preserved branch for that stage is `min_working`.

## UI rules

- Keep copy natural and product-like
- Remove placeholder slogans, fake strategy language, and decorative labels that do not help the user read the system
- Keep the feed and map visibly connected
- Preserve map zoom, pan, and fullscreen behavior
- Keep filters in the working Atlas flow, not in a separate concept-browser control rail
- `When` filters should support `All`, `Now`, and `Later`

## Data rules

- `signal-atlas-data.js` is the runtime source of truth
- `scripts/build_signal_atlas_assets.py` is the canonical generator
- Prefer deriving new UI views from normalized Atlas data instead of introducing detached mock content
- Preserve locality metadata such as place mapping, source family, topic, and recency
- If new sources are added, normalize them into the existing feed shape

## Map rules

- Keep the Orleans Parish geometry-based panel
- Do not collapse the map back into an abstract blob or decorative thumbnail
- Maintain a usable zoom range, including a meaningful zoomed-out state
- If a feed item implies a place, the interface should make that place legible

## Runtime and deployment

- Replit is the primary deployment target
- Keep the app no-build or near-no-build unless a real constraint justifies more complexity
- The included Node static server is the default runtime for local preview and Replit
- Do not introduce infrastructure that slows down iteration without a clear product reason

## Docs and repo hygiene

- Keep `README.md` synchronized with the actual product state
- If the product shell changes materially, update `AGENTS.md` in the same pass
- Keep local scratch notes in `MEMORY.md` only if needed, and do not commit them
- Ignore throwaway screenshots, local archives, and browser automation artifacts

## Secrets

- Do not commit secrets
- Use Replit Secrets for deployed credentials
- Keep `.env` local
- Do not echo private tokens into generated data, docs, or screenshots

## Branching safety

- Preserve a stable branch before major destructive rewrites
- Do not delete generated assets unless replacements are committed in the same pass
- Prefer small, legible commits over large undocumented resets
