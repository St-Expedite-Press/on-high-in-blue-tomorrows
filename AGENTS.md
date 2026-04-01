# AGENTS.md

Instructions for coding agents and human collaborators working in this repo.

## Platform Philosophy

This platform is defined by what it enables a user to do, not what it contains. A user should be able to arrive with a question, move from orientation to evidence to action without leaving the environment, and work across knowledge, data, models, and people in one continuous surface.

That continuity matters more than feature count. The product should reduce the time between asking a question and participating meaningfully in its investigation, while also shortening the distance between people working on related problems.

## Product Mode

This repo is `Signal Atlas`, not a concept gallery.

- Preserve one map, one feed, one visual system, and one coherent New Orleans-first intelligence surface.
- Keep New Orleans as the default locality unless a task explicitly changes city scope.
- Keep the experience technical, restrained, and product-like. Do not inflate it into a dashboard, brand deck, chat app, or multi-mode gallery.

## Current Repo State

The app is still static-first and export-driven.

- `signal-atlas-data.js` is the checked-in runtime truth today.
- `app.js` is a thin bootstrap and event-wiring layer. Keep new UI logic in focused modules under `src/ui/`.
- `src/atlas-mixtapes.js` holds curated and draft Mixtape definitions that bind Sources and Events into one user-facing set model.
- `src/ui/render.js` now owns the mixed preview grid, the dedicated Classifieds rail, and the URL-backed Mixtape detail page.
- `src/schema/atlas-taxonomy.js` is the current home for controlled taxonomy and schema constants.
- `server.js` remains a lightweight static server for Replit and local preview.
- `README.md` carries the repo diagrams in GitHub-rendered Mermaid blocks. Keep those diagrams documentation-only.
- The current shell is worth preserving. The weakness is the flat signal substrate beneath it.

## V2 Direction

V2 should preserve the visible product grammar while changing the data model underneath it.

Target flow:

`source adapters -> normalized signals -> canonical events -> entities and places -> derived edges -> static export -> Atlas UI`

The live app may remain static-first, but the export bundle should become structurally intelligent and queryable.

## First-Class Objects

V2 work should treat these as first-class objects:

- `Signal`: one observed source-specific item
- `Event`: one canonical grouped happening with many signals attached
- `Entity`: person, venue, organization, or topic
- `Place`: one canonical locality node grounded in existing `placeKey` vocabulary
- `Edge`: derived relationship such as `occurs_at`, `mentions`, `published_by`, or `related_to`

Do not introduce a graph database. Export plain objects and arrays.

## Canonical Rules

- Signals are evidence, not the final feed unit.
- The feed should migrate from signal-first rows to event-first cards with supporting evidence beneath.
- Geography stays canonical. Use the existing `atlasMap.markers` and `placeKey` vocabulary as the locality spine.
- Clustering, normalization, and query behavior should be deterministic and inspectable.
- Add a query layer before any future agent layer. Agents should call structured queries, not scrape the UI.

## UI Discipline

- Keep the map/feed linkage explicit.
- Preserve bottom filters, map focus behavior, and fullscreen map support.
- Event cards should become richer, but the shell should stay simple.
- Do not remove the Orleans Parish map or collapse it into decorative graphics.
- Do not introduce speculative copy, decorative placeholder language, or fake product chrome.

## Implementation Priorities

1. Keep `app.js` thin while new UI behavior lands in focused modules.
2. Replace the flat runtime shape with a bundle containing `signals`, `events`, `entities`, `places`, and `edges`, while keeping compatibility output during migration.
3. Add deterministic event clustering based on normalized titles, place, time, category, and extracted entities.
4. Add controlled entity extraction for venues, organizations, topics, and people.
5. Change the feed from flat signals to canonical event cards with source evidence beneath.
6. Add place-pressure summaries based on visible event counts, category mix, source mix, and urgency.
7. Build a deterministic query layer such as `getVisibleEvents`, `getEventsByPlace`, `getRelatedEvents`, `getEntityActivity`, and `getPlacePressure`.
8. Centralize taxonomy for categories, source families, windows, places, and entity types.
9. Record ingestion confidence, unresolved places, unresolved entities, and clustering rationale in generated artifacts or debug logs.
10. Keep deployment static-first and export-driven rather than turning the product into a live API platform prematurely.

## Non-Goals For Now

- full database-backed multi-user backend
- freeform user posting
- opaque recommendation systems
- generic chatbot layers on top of weak data
- dashboard sprawl, compare mode, or tab explosion
- vendor-specific runtime complexity without a clear product reason

## Runtime And Deployment

- Replit remains the primary deployment target.
- Keep local work simple and mock-friendly.
- Prefer scheduled or manual export generation over building a live backend unless the product clearly requires it.
- Use Replit Secrets for deployed credentials. Keep `.env` local.

## Workflow And Safety

- Work in small, legible commits.
- Preserve a stable branch or checkpoint before destructive rewrites.
- Update `README.md` and `AGENTS.md` together when the structure changes materially.
- Do not delete generated assets unless replacements land in the same pass.
- Keep generated exports and pipeline logic inspectable by humans.

## Local Memory

`MEMORY.md` is for local working memory only. It should stay out of Git unless the user explicitly asks otherwise.
## Collaboration Protocol (Cline / Agents)
- When starting any work in this repo, **read `AGENTS.md` first**, then check for a local `MEMORY.md`.
- If `MEMORY.md` exists locally, treat it as **session context only** (never commit it; it is ignored).
- Keep `app.js` thin; place new UI behavior in focused modules under `src/ui/`.
- Prefer small, legible commits. Avoid broad rewrites without a checkpoint.
