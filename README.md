# Signal Atlas / New Orleans

Signal Atlas is a local intelligence surface for New Orleans. It draws together live music listings, neighborhood writing, civic reporting, and food coverage — then organizes everything by place, time, and reading purpose so you can understand what the city is paying attention to right now.

![Signal Atlas — header with map](docs/screenshots/01_local_lens.png)

---

## What it is

New Orleans produces a lot of local signal: WWOZ publishes a nightly who's-playing-where list, independent Substack writers cover individual neighborhoods in depth, investigative newsrooms file civic stories, and food magazines track where people are eating. None of these sources speak to each other. Signal Atlas listens to all of them at once and surfaces the result as a single, place-organized view.

The app answers three questions simultaneously:

1. **What's happening tonight, and where?** Live music at Bacchanal, a drag show on Frenchman Street, a free show at the AllWays Lounge — all with their start times and neighborhoods.
2. **What are people writing about this city?** Local newsletters, investigative pieces, neighborhood profiles — organized by the place they concern.
3. **What's worth tracking over time?** Things coming up later in the week; articles with staying power; the source mix shaping today's cultural field.

---

## Running locally

```bash
npm start
# → http://localhost:3000
```

To regenerate the data feed from the source (requires the export to have run):

```bash
npm run pipeline
```

---

## The interface

### Header

![Signal Atlas header](docs/screenshots/01_local_lens.png)

The header is a two-column layout. The left column holds the headline copy and a compact metrics strip; the right column holds the interactive map.

**Left column — copy and metrics:**

The large serif headline answers: *what is the city paying attention to right now?*

Below the headline and build metadata, four compact metric items show the live data state:

| Metric | What it shows |
|---|---|
| **View** | Which lens is active |
| **Culture** | Percentage of the current feed that is events |
| **Now** | Count of items happening now or within 72 hours |
| **Top area** | Neighborhood with the most tied items in the current view |

**Right column — map:**

The interactive map sits at the top of every view, above the fold. Controls (zoom in/out, fit, fullscreen) are docked above the viewport. The neighborhood polygon layer and marker dots update with every filter or lens change.

---

### Reading lenses

| Local | World | Classifieds |
|---|---|---|
| ![Local lens](docs/screenshots/01_local_lens.png) | ![World lens](docs/screenshots/03_world_lens.png) | ![Classifieds lens](docs/screenshots/signal-atlas-classifieds.png) |

The **lens selector** sits just below the header. There are three lenses. Each one is a different reading posture — a different answer to "what am I looking for?"

#### Local
*Neighborhood texture, cultural motion, and local reporting in the foreground.*

The default view. Leads with live events, then neighborhood writing, then what's coming up later in the week. If you want to know what's happening in Bywater or on Frenchman Street tonight, this is the starting point.

Sections:
- **Tonight** — events happening now
- **Neighborhood writing** — Substack and local newsletters covering Bywater, Marigny, Frenchman, and St. Claude
- **Later this week** — upcoming events

#### World
*Citywide and civic pressure, read from New Orleans outward.*

Leads with high-scoring sources (newsrooms, magazines), then civic events, then what's coming up. Use this when you want to understand what local reporters are working on, what legal or governmental stories are active, or what the institutional pulse of the city looks like.

Sections:
- **In the news** — top-scoring source articles
- **Citywide events** — events tied to CBD, Riverfront, or Citywide
- **Coming up** — anything scheduled for later

#### Classifieds
*What's available, what's being asked for, and what people are passing around.*

For jobs, rentals, services, and practical asks. The feed mixes listings with events and articles — read this when you want to understand what the city's informal economy and social infrastructure looks like right now.

Sections:
- **Live now** — events currently active
- **Listings** — jobs, rentals, services, asks
- **Coming up** — future events and listings

Each lens shows the same count (items matching that view) and has its own section layout driven by a declarative spec.

![Lens system](docs/diagrams/03_lens_specs.png)

---

### The map

The map is the spatial index for everything in the feed. It shows Orleans Parish at two resolution levels:

1. **GNOCDC neighborhood polygons** — 72 named New Orleans neighborhoods from the Greater New Orleans Community Data Center, rendered as filled shapes. Neighborhoods linked to active feed items are highlighted; the focused neighborhood glows in accent yellow.
2. **Primary place markers** — concentric circles with item-count badges sit at the geographic centroid of the eight primary feed places.

**Reading the map:**

- **Circle size** on primary markers grows with the number of items tied to that place
- **Badge** shows the exact item count
- **Neighborhood fill** darkens when a GNOCDC polygon has active items; brightens to yellow when focused
- **Route lines** (curved arcs) connect the anchor place to the next two or three busiest neighborhoods
- **Three-letter codes** (BYW, FRN, MRG, etc.) identify each primary place on card badges and map labels

**Interacting with the map:**

- Click a neighborhood polygon or marker to **pin that place** — the whole feed and section panels filter to items from that neighborhood
- Use **zoom buttons** (+/−), scroll wheel, or drag to navigate
- **Fit** resets to the default view
- Double-click zooms in by 12%

The anchor place (the one with the most items in the current feed) is highlighted automatically. If you've pinned a specific neighborhood, that becomes the anchor.

![Place system](docs/diagrams/06_place_system.png)

---

### Signal cards and the feed

![Signal cards and side panel](docs/screenshots/02_signal_selected.png)

Each item in the feed appears as a **signal card**. Cards are type-branched — events, sources, and listings show different fields.

**Event card** shows:
- Source publication (e.g., WWOZ Livewire)
- Start time
- Title (performer or event name)
- Venue name
- Neighborhood code + name
- Status badge if not scheduled (canceled, postponed, moved, completed)
- Participant names

**Source card** shows:
- Publication name
- Published date
- Title
- Summary excerpt
- Neighborhood code + name
- Window badge (Now / Later)

**Listing card** shows:
- Source
- Title
- Type (Job / Rental / Service / Ask)
- Neighborhood

Below each card is a **reaction row** with five engagement signals:

| Reaction | Meaning |
|---|---|
| Track | I want to watch this |
| Go | I'm going / I went |
| Alert | This needs attention |
| Useful | This is practically useful |
| Verify | I'm not sure this is accurate |

Reaction counts are seeded from the item's content and increment locally when you toggle them.

---

### Selected signal detail

Clicking any card opens a **detail panel** on the right side. It shows:

- Full title, source, and type
- Location (neighborhood + venue if applicable)
- When (start time or publication date, plus the window bucket)
- Who (participants / authors)
- Full summary
- Status (for events)
- Reactions
- **Show on map** — highlights the item's place on the map
- **Open original source** — links to the canonical URL

---

### The stream

The **stream** is a compact scrollable list of all items in the current view, in source-score order. It stays visible in the sidebar while you read the section panels. The currently selected item is highlighted; items from the pinned place are focused in a lighter style.

---

### Filters

The filter bar sits directly below the lens selector, in the controls zone just beneath the header.

**When:**
- All — everything in the current lens
- Now — items live now or within 72 hours
- Later — items scheduled for later in the week

**Type:**
- All — all item types for the active lens
- Event — live music, shows, performances
- Source — articles, newsletters, reporting
- Listing — jobs, rentals, services

Each filter chip shows the count of matching items. Chips with zero items are disabled. The active filter combination is shown as a summary pill: "Local / Now / Event". A reset button clears back to All / All.

---

### Field analysis

The right sidebar's bottom panel shows:

- **Type breakdown** — a bar chart of item counts by type (Event, Source, Listing)
- **Source mix** — a bar chart of item counts by publication, showing which outlets are most active in the current view

---

## Data model

Every item in the feed belongs to one of three types. Each type has a consistent field schema.

![Item types](docs/diagrams/02_item_types.png)

### Events

Events come from WWOZ Livewire — the nightly live music listing for New Orleans venues. Each event records:

- The performer or act name
- The venue (Bacchanal, 30/90, 21st Amendment, AllWays Lounge, etc.)
- The neighborhood the venue sits in
- Start time
- Status (scheduled, completed, canceled, moved, postponed)
- Source publication

### Sources

Sources are articles and posts from local publications. Four families of source are recognized:

| Family | Examples |
|---|---|
| **Livewire** | WWOZ Livewire (maps to Event type) |
| **Substack** | Up All Night NOLA, Zen Orleans, The Good The Bad & The Funky |
| **Newsroom** | Verite News, The Lens |
| **Magazine** | Eater Nola |

Each source article records its publication, published date, coverage area (neighborhood), and a source score that drives sort order.

### Listings

Listings are standing offers — jobs, rentals, services, asks. They carry an offered-at date and an expiry date. The Classifieds lens surfaces these alongside events.

---

## Place system

Signal Atlas recognizes two tiers of place. Both tiers share the same `placeKey` contract: `skos:notation` slugs in the ontology flow through the export pipeline and appear verbatim as `placeKey` on feed items and as keys in `atlasMap.markers`.

### Primary places

Eight primary places have dedicated map marker dots, three-letter display codes, and appear as place filters in lens sections. Four also have GNOCDC polygon data (polygon column).

| Place | Code | Type | Polygon |
|---|---|---|---|
| Bywater | BYW | Neighborhood | yes |
| Marigny | MRG | Neighborhood | yes |
| St. Claude | STC | Neighborhood | yes |
| CBD | CBD | Neighborhood | yes |
| Warehouse | WHS | Neighborhood | — |
| Riverfront | RVR | Neighborhood | — |
| Frenchman | FRN | District | — |
| Citywide | CTY | AbstractPlace | — |

*Frenchman refers to the Frenchman Street cultural corridor, which sits within Marigny and is not a GNOCDC statistical neighborhood. Warehouse and Riverfront are custom-defined areas not covered by the GNOCDC shapefile.*

### Secondary places

Eight additional places are sourced from the GNOCDC Neighborhood Statistical Areas shapefile. They have polygon rendering on the map and appear in feed cards, but do not have dedicated marker dots.

| Place | Code | GNOCDC label |
|---|---|---|
| French Quarter | FRQ | French Quarter |
| Tremé-Lafitte | TRE | Treme-Lafitte |
| Mid-City | MID | Mid-city |
| Uptown | UPT | Uptown |
| Garden District | GDN | Garden District |
| Lower Garden District | LGD | Lower Garden District |
| Lower Ninth Ward | L9W | Lower Ninth Ward |
| Irish Channel | ICH | Irish Channel |

### Passive neighborhoods

The remaining 56 GNOCDC neighborhoods (Algiers Point, Broadmoor, Lakeview, etc.) are rendered as polygon shapes on the map for geographic context but are not yet connected to any feed items. They have `placeKey: null` in `gnocdc_neighborhoods.json`.

---

## Window buckets

Items are grouped into temporal buckets based on when they happen or were published:

| Raw value | User-facing bucket | Meaning |
|---|---|---|
| `live` | Now | Happening right now |
| `72h` | Now | Within the next 72 hours |
| `week` | Later | Within the next week |
| `archive` | Later | Older content |

The "Now" filter includes both `live` and `72h` items. The "Later" filter includes both `week` and `archive` items.

---

## Data pipeline

Signal Atlas is a static application — it does not make network requests at runtime. All data is baked into `signal-atlas-data.js` before the app loads.

To update the data:

1. Run the export script (produces `exports/signals.json`)
2. Run `npm run pipeline` in this repo (reads `signals.json`, writes `signal-atlas-data.js`)

The pipeline computes `atlasBuild` metadata (item counts, publication counts, source family count, culture share percentage) and writes the full feed and map geometry into the data module.

![Data flow](docs/diagrams/01_data_flow.png)

The data module exports three things:

| Export | Contents |
|---|---|
| `atlasFeed` | Array of all feed items (events, sources, listings) |
| `atlasMap` | SVG viewBox, 8 place markers with x/y coordinates, 642 polygon paths |
| `atlasBuild` | Build metadata: timestamp, counts, map source attribution |

---

## State and URL

Every meaningful user choice is encoded in the URL query string so that views can be linked directly.

| State | URL parameter | Example |
|---|---|---|
| Active lens | `lens` | `?lens=world` |
| Time filter | `window` | `?window=now` |
| Type filter | `type` | `?type=event` |

Defaults (Local lens, All / All) are omitted from the URL. A direct link like `?lens=world&window=now&type=source` opens Signal Atlas in World lens with Now + Source filters active.

![State and interaction](docs/diagrams/08_state_and_interaction.png)

---

## Architecture

![Module architecture](docs/diagrams/04_module_architecture.png)

Signal Atlas has four layers:

### Data layer
`signal-atlas-data.js` — the generated data module. It exports `atlasFeed`, `atlasMap`, and `atlasBuild`. This file is written by the pipeline and should never be edited by hand.

### Schema layer (`src/schema/`)
Two files define the shape of the app:

- **`atlas-taxonomy.js`** — all controlled vocabularies: `PLACE_CODES`, `ITEM_TYPES`, `FILTER_GROUPS`, `HERO_LENSES`, `REACTION_TYPES`, `MAP_CONFIG`
- **`lens-specs.js`** — the `LENS_SPECS` object: one entry per lens, each declaring which item types to include, how to sort, and what sections to render with what filters

### Graph layer (`src/atlas-graph.js`)
The single query module. `createAtlasGraph({ atlasFeed, atlasMap })` projects the raw feed into the graph-aligned schema at startup, then returns a query object:

| Method | Returns |
|---|---|
| `query({ lens, filters, specs, focusPlace })` | Sorted, filtered item array |
| `sections({ spec, items })` | Section panels with resolved items |
| `selected({ items, state })` | The single item in focus |
| `placePressure({ items })` | Items per place, sorted by count |
| `linkedPlace({ items, focusPlaceKey })` | Items and count for one place |
| `placeLabel(placeKey)` | Human-readable place name |
| `cultureShare(items)` | Integer 0–100: event percentage |
| `rowsByField(items, field, labels)` | Grouped count rows for bar charts |
| `signalTitle({ items, lensLabel })` | Headline string for metric card |
| `getById(id)` | Single item by ID |

All data access in the UI goes through this object. Nothing reads `atlasFeed` directly after startup.

### UI layer (`src/ui/`)
Four modules handle rendering and interaction:

- **`render.js`** — all HTML output: header, lens bar, map, section panels, signal detail, stream, filters
- **`state.js`** — app state, URL sync, initialization from query params
- **`map.js`** — map controller: zoom, pan, fullscreen, transform application
- **`filters.js`** — utility functions: window bucket mapping, label lookup, slice label

---

## UI layout

![UI layout](docs/diagrams/07_ui_layout.png)

The page is organized into five zones, from top to bottom:

1. **Header** — two columns: left holds headline copy and compact metrics strip; right holds the interactive map (always visible, above the fold)
2. **Controls** — compact lens selector row (hero bar) + filter chips, directly below the header
3. **Map footer** (main column, top) — activity bars by area, linked place detail
4. **Section panels** (main column, below) — three spec-driven content grids, one per section in the active lens
5. **Side column** — selected signal detail (top), stream list (middle), field analysis (bottom)

---

## File structure

```
signal-atlas-data.js     ← generated data module (do not edit)
app.js                   ← entry point: bootstrap, event wiring
index.html               ← minimal HTML shell
styles.css               ← all visual styles
server.js                ← static file server (port 3000)
pipeline/
  load-data.js           ← reads signals.json, writes signal-atlas-data.js
src/
  atlas-graph.js         ← query API (createAtlasGraph)
  schema/
    atlas-taxonomy.js    ← controlled vocabularies and constants
    lens-specs.js        ← LENS_SPECS (one per lens)
  ui/
    render.js            ← all HTML rendering
    state.js             ← app state and URL sync
    map.js               ← map controller
    filters.js           ← filter utilities
docs/
  diagrams/              ← architecture diagrams (.dot, .svg, .png)
  screenshots/           ← app screenshots
scripts/
  smoke/                 ← Playwright smoke test
```

---

## Map source

The parish geometry is derived from the [TIGER/Line 2023 Orleans Parish topological faces](https://catalog.data.gov/dataset/tiger-line-shapefile-2023-county-orleans-parish-la-topological-faces-polygons-with-all-geocodes) dataset published by the US Census Bureau.
