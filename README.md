# Signal Atlas

Signal Atlas is a static-first local intelligence surface for New Orleans.

It combines local reporting, neighborhood writing, live events, and curated editorial sets into one continuous interface built around place. The product is designed to answer a simple question quickly: what is New Orleans paying attention to right now, and where is that attention clustering?

The current application is not a dashboard, not a chat layer, and not a gallery of disconnected views. It is one map, one feed surface, one visual system, and one New Orleans-first reading environment.

## What The Product Does

Signal Atlas collapses several local information streams into one readable field:

- live event listings from WWOZ-style cultural coverage
- local reporting from newsroom and magazine sources
- neighborhood writing from independent and scene-adjacent publications
- curated Mixtapes that bind Sources and Events into deliberate sets

The result is a UI where a user can move from orientation to evidence to action without leaving the page:

- see the headline state of the city
- inspect where signals cluster on the map
- read Source and Event cards in one shared grid
- scan a dedicated Classifieds rail without it taking over the whole layout
- open a Mixtape detail page for a fuller curated read
- pin a place and watch the rest of the surface update around it

## Demo Tour

If you are seeing this project for the first time, this is the easiest way to understand it:

1. Start on the home surface.
2. Look at the map to see where attention is clustering.
3. Read the item-in-focus panel for one selected Source or Event.
4. Scan the main grid for the broader mix of reporting, events, and Mixtapes.
5. Use the dedicated Classifieds rail to see practical local circulation separately from the main editorial field.
6. Open a Mixtape to see how multiple Sources and Events can be curated into one guided read.

### Home Surface

![Signal Atlas home](docs/screenshots/signal-atlas-home.png)

### Focused Reading

![Signal Atlas selected item](docs/screenshots/02_signal_selected.png)

### World Read

![Signal Atlas world view](docs/screenshots/03_world_lens.png)

### Classifieds Rail

![Signal Atlas classifieds](docs/screenshots/signal-atlas-classifieds.png)

### Mixtape Detail

![Signal Atlas mixtape](docs/screenshots/signal-atlas-mixtape.png)

## Current Surface

The home view is organized into a dense editorial stage rather than stacked dashboard rows.

Left column:

- headline and build metadata
- view metrics
- item-in-focus panel
- main content grid

Right column:

- live map
- dedicated Classifieds rail

Lower page:

- place activity and linked-place summaries
- source/type breakdowns
- bottom-positioned lens and filter controls

The main content grid contains only preview cards:

- Source cards
- Event cards
- Mixtape cards

Mixtapes occupy one normal grid square. They are previews, not oversized hero panels.

## Core Objects

The UI currently works with four practical front-end object families:

### Source

A reporting or writing item. Sources usually come from newsletters, newsrooms, and magazines and carry:

- title
- summary
- publication
- publication date
- place mapping
- source score

### Event

A time-bound cultural or local happening. Events carry:

- title
- venue or place
- start time
- participants when present
- source publication
- status

### Mixtape

A curated set of Sources and Events. Mixtapes are currently static-first and come in two forms:

- seeded editorial Mixtapes in `src/atlas-mixtapes.js`
- one lightweight draft Mixtape stored in local browser storage

Each Mixtape resolves back to real runtime items and exposes:

- title
- summary and description
- curator
- updated timestamp
- dominant place
- item count
- event count
- source count
- preview items

### Place

Place is the spine of the entire surface. It drives:

- map marker focus
- polygon highlighting
- card badges
- place pressure summaries
- linked-place lists

## Interface Walkthrough

### Header Copy

The top-left panel establishes the current read. It includes:

- product headline
- explanatory deck
- build metadata
- current view metrics

Those metrics currently summarize:

- active read slice
- event share
- now count
- top active area

### Map

The top-right panel is the spatial index for the rest of the page.

It supports:

- zoom in / out
- fit to default view
- fullscreen mode
- wheel zoom
- drag panning
- click-to-focus place behavior

The map renders:

- named neighborhood polygons
- primary place markers
- counts per active place
- focus state
- route/connection strokes between active places when appropriate

### Focus Panel

The focus panel shows the currently selected Source or Event.

It includes:

- title
- source
- place
- time context
- why-it-matters framing
- local reactions
- add-to-mixtape action when applicable
- open-source link

### Main Grid

The main grid is the primary browsing field. It mixes Sources, Events, and Mixtapes in one stream while preserving card semantics.

Cards remain previews. The app does not expand them into long full-content containers inside the grid.

### Classifieds Rail

Classifieds is intentionally separated from the main content grid.

The rail keeps practical circulation visible without flattening the entire product into a utility board. It is derived from the Classifieds lens logic but rendered as its own frame on the right.

### Mixtape Detail Page

Clicking a Mixtape card opens a URL-backed in-app detail page. That page shows:

- Mixtape title and deck
- item counts
- source mix
- place clustering
- the actual curated cards in sequence

The draft Mixtape can be edited in place by removing saved items.

### Bottom Controls

The lens selector and filter controls now sit below the content so the page opens on content immediately.

Available lens modes:

- `local`
- `world`
- `classifieds`

Available filters:

- `window`
- `type`

## Mixtape Behavior

Mixtapes are a first-class UI model, but they are still implemented in a static-first way.

Current behavior:

- seeded Mixtapes are declared in `src/atlas-mixtapes.js`
- the draft Mixtape is assembled from user saves in local storage
- Source and Event cards expose `Add to Mixtape`
- the draft Mixtape is always available even when empty
- Mixtape detail pages are driven by URL state, not a framework router

Current URL example:

```text
/?view=mixtape&mixtape=mixtape-frenchmen-after-dark
```

## Runtime Model

The checked-in runtime is still generated and committed as a static data module:

- `signal-atlas-data.js`

That module exports:

- `atlasBuild`
- `atlasFeed`
- `atlasMap`

`atlasFeed` is still the runtime truth today, but the UI already projects it into a more structured query layer through `src/atlas-graph.js`.

## Data Flow

```mermaid
flowchart LR
  A[source adapters / exported signals] --> B[signal-atlas-data.js]
  B --> C[createAtlasGraph]
  C --> D[query helpers]
  D --> E[rendered UI]
  E --> F[map]
  E --> G[main grid]
  E --> H[classifieds rail]
  E --> I[mixtape detail]
```

The front end does not fetch live data at runtime. Everything needed to render the application is available up front.

## Query Layer

`src/atlas-graph.js` is the main read/query layer for the app. The renderer does not read `atlasFeed` directly after startup.

Current responsibilities include:

- projecting raw runtime items into UI-safe objects
- filtering by lens and filter state
- sorting by source score and place focus
- producing place pressure rows
- resolving selected items
- building the dedicated Classifieds rail payload
- resolving seeded and draft Mixtapes against real items
- interleaving Mixtapes into the main card grid

## Taxonomy And Controlled Vocabulary

`src/schema/atlas-taxonomy.js` centralizes the app vocabulary used across render and query logic.

This includes:

- place codes
- item type labels
- filterable item types
- source-family-to-type mappings
- time window buckets
- lens definitions
- reaction types
- map camera defaults

## State Model

`src/ui/state.js` is responsible for browser-visible state and local persistence.

It currently manages:

- active lens
- active filters
- selected item id
- focused place
- current page view (`home` vs `mixtape`)
- active Mixtape id
- local reactions
- draft Mixtape item ids
- map zoom and pan state

The draft Mixtape is stored locally in browser storage so the user can build a small personal set without a backend.

## URL Model

The UI uses URL state so views can be linked directly.

Supported parameters include:

- `lens`
- `window`
- `type`
- `view`
- `mixtape`

Examples:

```text
/?lens=world
/?lens=local&window=now&type=source
/?view=mixtape&mixtape=mixtape-city-pressure-file
```

## File Structure

```text
signal-atlas-data.js          generated runtime module
app.js                        bootstrap and event wiring
index.html                    static HTML shell
styles.css                    full styling layer
server.js                     static preview server

pipeline/
  load-data.js                writes signal-atlas-data.js

scripts/
  smoke/
    playwright-smoke.mjs      browser smoke test

src/
  atlas-graph.js              query and projection layer
  atlas-mixtapes.js           seeded and draft Mixtape definitions
  schema/
    atlas-taxonomy.js         controlled vocabularies and UI constants
    lens-specs.js             legacy/spec-driven lens payloads
  ui/
    filters.js                filter helpers and labels
    map.js                    map controller and SVG renderer
    render.js                 all HTML rendering
    state.js                  app state and URL sync
```

## Rendering Architecture

```mermaid
flowchart TD
  A[app.js] --> B[createAppState]
  A --> C[createAtlasGraph]
  A --> D[createMapController]
  A --> E[createRenderer]
  E --> F[header]
  E --> G[focus panel]
  E --> H[main grid]
  E --> I[classifieds rail]
  E --> J[bottom controls]
```

`app.js` stays intentionally thin. Rendering logic lives in `src/ui/render.js`, and map interaction logic lives in `src/ui/map.js`.

## Styling Direction

The visual system is restrained, editorial, and static-first.

Current characteristics:

- serif headline typography
- mono utility labels
- light paper-like ground
- tight bordered cards
- no generic dashboard chrome
- no oversized feature panels
- no heavy dependency stack

## Map Geometry

The map uses checked-in geometry and marker metadata from `atlasMap`.

It renders:

- a viewBox-backed SVG
- field polygons
- neighborhood paths
- active route strokes
- marker rings, cores, badges, and labels

Place interaction is deterministic and inspectable. The map does not depend on a third-party slippy map library.

## Development

### Run locally

```bash
npm start
```

Default preview:

```text
http://localhost:3000
```

Alternative port:

```bash
PORT=3002 node server.js
```

### Build step

The app has no compile/build pipeline in the usual SPA sense.

```bash
npm run build
```

This currently reports that the app is static and has no separate build step.

### Smoke test

```bash
npm run smoke
```

This launches the local server and verifies that:

- the app loads
- the main grid renders
- the Classifieds rail renders
- Mixtape detail navigation works

## Deployment Model

The project remains static-first and Replit-friendly.

That means:

- no runtime API dependency is required for the app shell
- local development stays simple
- deployment can remain a static or near-static preview target
- generated data remains human-inspectable

## Current Constraints

There are a few important present-tense constraints in the codebase:

- the runtime currently contains Events and Sources, but no real Listing records yet
- Mixtapes are front-end first and not persisted to a backend
- the draft Mixtape is local only
- the UI has a query layer, but the underlying export model is not yet the full V2 object graph

## V2 Direction

The longer-term direction remains:

```mermaid
flowchart LR
  A[Signals] --> B[Events]
  B --> C[Entities]
  B --> D[Places]
  C --> E[Edges]
  D --> E
  E --> F[Static export]
  F --> G[Atlas UI]
```

The visible product grammar should stay coherent while the data model underneath becomes more structurally intelligent.

Planned object families:

- Signals
- Events
- Entities
- Places
- Edges

The intent is to make the export bundle queryable and inspectable without turning the app prematurely into a live backend platform.

## Non-Goals

This project is explicitly not trying to become:

- a generic dashboard
- a multi-tab analytics suite
- a freeform social posting platform
- an opaque recommendation system
- a generic chatbot layer on top of weak data
- a graph database product

## Source Attribution

The current runtime references local reporting and cultural coverage sources such as:

- WWOZ Livewire
- The Lens
- Verite News
- Eater Nola
- scene-adjacent and neighborhood writing sources already present in `signal-atlas-data.js`

The map source noted in `atlasBuild.mapSource` is the Orleans Parish TIGER/Line topological faces dataset.

## Summary

Signal Atlas is currently a static-first New Orleans intelligence surface with:

- a place-driven map
- a mixed Source/Event/Mixtape grid
- a dedicated Classifieds rail
- a URL-backed Mixtape detail page
- a browser-local draft Mixtape flow
- a query layer that keeps the visible shell coherent while the underlying model evolves

The repo is in a productive middle state: the visible product is already coherent, and the next major work is to strengthen the export/runtime model underneath it without losing the simplicity of the shell.
