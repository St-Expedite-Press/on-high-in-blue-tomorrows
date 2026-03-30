# Signal Atlas / New Orleans

Signal Atlas is a static, source-driven front end for a locality-weighted personal intelligence product. The current build is focused on New Orleans and treats the city as a live field of signals rather than a generic news feed.

The app combines:

- a zoomable Orleans Parish map derived from TIGER geometry
- a normalized local feed weighted toward culture, events, neighborhood texture, and local reporting
- dynamic filters for `When`, `Topic`, and `Source`
- a single operational interface instead of a multi-concept gallery

## Current repo state

- `main` is the live Atlas-only branch
- `min_working` preserves the earlier concept-studio snapshot
- the front end is static and does not require a build step
- Replit is the primary deployment target

## Project State

This repo is currently **static-first and export-driven**:

- The UI runs directly from the checked-in runtime bundle `signal-atlas-data.js`.
- `server.js` is a minimal static server for Replit/local preview.
- The data generator (`scripts/build_signal_atlas_assets.py`) is the only “build” step; it overwrites `signal-atlas-data.js`.

Recent hygiene work:

- Repo-local agent/editor artifacts are ignored (`.cline/`, `.clinerules`, `MEMORY.md`, local venv/caches).
- A deterministic headless Playwright smoke test exists (`npm run smoke`).
- Playwright MCP automation was validated against the local server (navigation + stable text wait + zero console warnings/errors).

Known constraints:

- The app is still **signal-first** at runtime (`atlasFeed` / `atlasMap`) even though V2 intends to be **event-first**.
- Data regeneration may require network access and may produce large diffs; review/commit deliberately.

## Recommendations

Near-term (keep the product stable):

1. **Treat `signal-atlas-data.js` as a produced artifact**
   - Commit refreshes as isolated commits (data-only) to keep diffs reviewable.
2. **Keep `app.js` thin**
   - Put new UI behavior into focused modules under `src/ui/`.
3. **Use the smoke test in CI / pre-push**
   - `npm run smoke` is a quick regression check that the server boots and the home view renders.

Next substrate steps (align with V2 direction):

1. Add an export bundle shape with `signals`, `events`, `entities`, `places`, `edges` (while maintaining compatibility output during migration).
2. Add a deterministic query layer (`getVisibleEvents`, `getEventsByPlace`, `getRelatedEvents`, `getEntityActivity`, `getPlacePressure`).
3. Move the feed from signal rows to event cards with attached evidence.

Operational notes (Windows):

- Prefer running multi-step commands as separate commands (PowerShell may not support `&&`/`||` depending on host).

## Runtime

This project is intentionally simple:

- `index.html` mounts the app
- `app.js` is now a thin bootstrap entrypoint
- `src/ui/` contains split UI modules for state, filters, map behavior, derived slices, and rendering
- `src/schema/atlas-taxonomy.js` centralizes the current controlled vocabularies and UI-facing taxonomy constants
- `styles.css` defines the visual system
- `signal-atlas-data.js` is the generated data module used by the UI at runtime
- `server.js` is a minimal Node static server for Replit and local preview

## How the current version works

The current runtime was validated on March 30, 2026 with `npm run smoke`. The app is still signal-first, static, and deterministic at render time: the browser loads a checked-in data bundle, `app.js` wires state and events, and the renderer rebuilds the visible shell from the current filters and focus.

### Runtime bootstrap and render loop

```mermaid
flowchart LR
    Browser["Browser loads index.html"] --> App["app.js"]
    App --> Data["signal-atlas-data.js<br/>atlasBuild / atlasFeed / atlasMap"]
    App --> State["createAppState(window.location.search)"]
    App --> MapCtl["createMapController(root, state)"]
    App --> Renderer["createRenderer(...)"]
    Renderer --> Feed["getFilteredFeed(atlasFeed, state)"]
    Feed --> Derived["selectedSignal<br/>placeRows<br/>sectionData"]
    Derived --> DOM["renderer.render()<br/>root.innerHTML"]
    DOM --> MapFx["applyMapTransform()"]
```

### User interaction model

```mermaid
flowchart TD
    User["User"] --> Lens["Hero lens buttons"]
    User --> Filters["Bottom filter dock"]
    User --> Story["Story cards and live stream"]
    User --> Place["Map markers and area bars"]
    User --> Camera["Map zoom / pan / fullscreen"]
    User --> Reactions["Reaction chips"]
    User --> Source["Open original source"]

    Lens --> State["state"]
    Filters --> State
    Story --> State
    Place --> State
    Camera --> CameraState["mapScale / mapX / mapY"]
    Reactions --> ReactionState["state.reactions"]
    Source --> Publication["External publication"]

    State --> Render["renderer.render()"]
    ReactionState --> Render
    Render --> Map["Map panel"]
    Render --> FeedUI["Section panels + live stream"]
    Render --> Focus["Selected story panel"]
    CameraState --> Map
```

### Map-feed linkage

```mermaid
flowchart LR
    Filtered["Filtered atlasFeed[]"] --> Counts["Marker counts by placeKey"]
    Filtered --> Places["placeRows()"]
    Filtered --> Selected["selectedSignal()"]
    Filtered --> Sections["sectionData()"]

    Counts --> Map["renderMap()"]
    Places --> Activity["Activity by area"]
    Selected --> Focus["Story in focus"]
    Sections --> Panels["Source panels"]

    FocusPlace["state.focusPlace"] --> Counts
    FocusPlace --> Selected
    FocusPlace --> Stream["Stream highlight + sort boost"]

    Map --> PlaceClick["Place click"]
    Activity --> PlaceClick
    PlaceClick --> FocusPlace
```

### URL and state sync rules

```mermaid
flowchart TD
    URL["URL query params"] --> Boot["createAppState()"]
    Boot --> Lens["lens"]
    Boot --> Filters["filters.window/category/family"]
    Boot --> Selection["selectedId / focusPlace"]

    LensClick["Lens click"] --> Sync["syncUrl()"]
    FilterClick["Filter click"] --> Sync
    Reset["Reset filters"] --> Sync

    StoryClick["Story click"] --> LocalState["selection state only"]
    PlaceClick["Place click"] --> LocalState
    ReactClick["Reaction click"] --> LocalOnly["reactions only"]
    MapAction["Zoom / pan / fullscreen"] --> Camera["map camera only"]

    Sync --> URL
```

## Local preview

### Option A: use the included Node server

```bash
npm start
```

Then open `http://127.0.0.1:3000` unless `PORT` is already set.

### Option B: use a simple static server

```bash
python -m http.server 4173
```

Then open `http://127.0.0.1:4173/index.html`.

## Replit

The repo is already set up for Replit:

- `.replit` runs `npm start`
- `package.json` starts `server.js`
- the app serves static files and binds to `0.0.0.0:$PORT`

If Replit shows an older UI after a push, restart or redeploy the workspace so it reloads the latest `main`.

## Playwright verification

The screenshots below were captured against the local static preview with Playwright CLI after the Phase 1 modular split.

![Signal Atlas home view](docs/screenshots/signal-atlas-home.png)

![Signal Atlas classifieds view](docs/screenshots/signal-atlas-classifieds.png)

![Signal Atlas fullscreen map view](docs/screenshots/signal-atlas-map-fullscreen.png)

## Taxonomy

The current UI still runs from `atlasFeed` and `atlasMap`, but those runtime objects already join through a controlled vocabulary. That vocabulary now lives in `src/schema/atlas-taxonomy.js`.

```mermaid
flowchart LR
    Runtime["signal-atlas-data.js runtime"] --> Feed["atlasFeed[]"]
    Runtime --> Map["atlasMap.markers"]
    Taxonomy["src/schema/atlas-taxonomy.js"] --> Categories["CATEGORY_TAXONOMY"]
    Taxonomy --> Sources["SOURCE_FAMILY_TAXONOMY"]
    Taxonomy --> Windows["WINDOW_TAXONOMY"]
    Taxonomy --> Places["PLACE_CODES / PLACE_KEYS"]
    Taxonomy --> Reactions["REACTION_TYPES"]
    Taxonomy --> Lenses["HERO_LENSES"]
    Taxonomy --> Config["MAP_CONFIG"]
    Feed -->|category| Categories
    Feed -->|sourceFamily| Sources
    Feed -->|window| Windows
    Feed -->|placeKey| Places
    Map -->|marker key| Places
    UIState["src/ui/state.js"] --> Filters["src/ui/filters.js"]
    UIState --> MapUI["src/ui/map.js"]
    Feed --> Filters
    Map --> MapUI
    Filters --> Clusters["src/ui/clusters.js"]
    Filters --> Render["src/ui/render.js"]
    Clusters --> Render
    MapUI --> Render
```

## Data pipeline

The checked-in UI runs directly from `signal-atlas-data.js`. That file is generated by `scripts/build_signal_atlas_assets.py`.

The generator:

- fetches and normalizes local sources
- builds a common signal schema
- assigns source family, topic, recency, and locality metadata
- maps items to named New Orleans places
- converts Orleans Parish geometry into SVG paths for the map panel

Regenerating data will hit the network and overwrite `signal-atlas-data.js`, so review and commit that output deliberately.

## V2 event graph and data flow

V2 keeps the visible shell static-first, but changes the substrate from a flat feed into a queryable event graph export.

```mermaid
flowchart LR
    Raw["Raw source items"] --> Normalize["Normalized signals"]
    Normalize --> Signal["Signal objects"]
    Signal --> Cluster["Canonical event clustering"]
    Signal --> Entity["Entity extraction"]
    Signal --> Place["Canonical place mapping"]
    Cluster --> Event["Event objects"]
    Event --> Edge["Derived edges"]
    Entity --> Edge
    Place --> Edge
    Signal --> Export["Static export bundle"]
    Event --> Export
    Entity --> Export
    Place --> Export
    Edge --> Export
    Export --> Query["Deterministic query layer"]
    Query --> UI["Signal Atlas UI"]
```

## Constructing the V2 event graph

If you want to turn the current Atlas feed into a reusable event graph, start from the normalized records in `signal-atlas-data.js` rather than scraping the UI.

- Treat each item in `atlasFeed` as the base event or signal node.
- Create place nodes from `placeKey` and `place`, using the existing marker set in `atlasMap.markers` as the canonical locality vocabulary.
- Create source nodes from `sourceId`, `source`, and `sourceFamily`.
- Create lightweight taxonomy nodes for `category`, `window`, and optionally `state` if you want freshness semantics in the graph itself.
- Add a primary edge from each event node to one place node, one source node, one source-family node, one category node, and one time-bucket node.
- Carry `priority`, `confidence`, and `publishedAt` onto the event node or edge weights so ranking and recency survive outside the front end.
- If you want stronger event clustering, merge or relate items with the same normalized title pattern, same day, and same `placeKey`, especially for listings-style material like WWOZ.
- For local routing, derive place-to-place or source-to-place edges by aggregating event counts across the current feed instead of hand-authoring neighborhood relationships.
- For map pressure, roll up visible event counts by `placeKey`; that is the same locality spine the current UI already uses.
- Keep the graph append-only at ingestion time and derive editorial views such as `World`, `Local`, `Classifieds`, or future `Market` slices as query layers over the graph.

## Source profile

The current Atlas feed is intentionally biased toward local material, including:

- WWOZ Livewire
- New Orleans-area Substack writers
- local newsrooms
- local culture and food publications

World or national framing should stay secondary unless it clearly matters to the local field.

## Product rules

Signal Atlas should continue to read as one coherent product:

- no concept switcher
- no compare mode
- no bottom hero dock
- no placeholder copy that sounds like a mood board

The map and feed should stay linked. If a signal is shown prominently, its place logic should be legible in the map, filters, or related rows.

## File guide

- `index.html`: app shell and metadata
- `app.js`: bootstrap and event wiring
- `docs/screenshots/`: stable Playwright captures used by the README
- `src/ui/state.js`: URL-backed application state helpers
- `src/ui/filters.js`: feed filtering and slice helpers
- `src/ui/clusters.js`: derived section and locality helpers
- `src/ui/map.js`: map interactions and SVG map renderer
- `src/ui/render.js`: DOM rendering and card/panel markup
- `src/schema/atlas-taxonomy.js`: taxonomy and schema constants
- `styles.css`: visual system and layout
- `signal-atlas-data.js`: generated map and feed data
- `server.js`: static runtime for Replit/local preview
- `scripts/build_signal_atlas_assets.py`: generator for feed and geometry
- `AGENTS.md`: working rules for coding agents
- `RESEARCH.md`: visual and product research context
