# PHASE-PLAN.md — Signal Atlas

## Current phase: product-demo surface live, substrate weak

The visible product is coherent and demo-ready: a place-driven Orleans Parish
map, a mixed Source/Event/Mixtape grid, a dedicated Classifieds rail, a
URL-backed Mixtape detail page, a browser-local draft Mixtape, and a query layer
(`src/atlas-graph.js`) that keeps the shell coherent. Screenshots and diagrams
are maintained as part of the product.

The weakness is underneath. The runtime is a flat `atlasFeed` in
`signal-atlas-data.js`. There is no real Signal→Event grouping, no Entities, no
Places-as-nodes, no derived Edges. Listings are a declared type with no records.
The shell is ahead of the data.

Posture for this phase: **preserve the visible grammar; strengthen the model
beneath it.** Do not add product surface area. Do not inflate the UI. Every data
change must keep the export static-first and human-inspectable, and must pass the
browser gate.

## Gate to the next phase

Next phase is **structured export**: the runtime becomes the V2 object graph
while the visible product stays unchanged.

Target flow:

`source adapters → normalized signals → canonical events → entities and places → derived edges → static export → Atlas UI`

Advance only when all hold:

1. `signal-atlas-data.js` (or its successor bundle) exports `signals`, `events`,
   `entities`, `places`, and `edges` as plain objects/arrays — no graph database.
2. Events are canonical groupings with supporting signals attached; the feed
   reads event-first with evidence beneath, not signal-first rows.
3. Clustering, normalization, and queries are deterministic and inspectable.
4. A query layer (`getVisibleEvents`, `getEventsByPlace`, `getRelatedEvents`,
   `getEntityActivity`, `getPlacePressure`) sits between data and UI.
5. The visible product grammar is unchanged and `npm run smoke` stays green
   through the migration, with compatibility output during transition.

Explicit non-goals for this phase and the next: database-backed multi-user
backend, freeform posting, opaque recommendation, chatbot layers on weak data,
dashboard sprawl. See `AGENTS.md` locked invariants.
