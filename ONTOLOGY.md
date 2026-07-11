# ONTOLOGY.md — Signal Atlas object families

The real operating categories of this repo. These are grounded in what
`src/schema/atlas-taxonomy.js` and `src/atlas-mixtapes.js` actually declare, not
in the aspirational V2 graph. Where a category is aspirational, it is marked.

## Event

A time-bound cultural or local happening: a set, a gathering, an opening. In the
taxonomy `event` is a first-class `ITEM_TYPE` and one of `FILTERABLE_ITEM_TYPES`.
The `livewire` source family maps to `event` (see `SOURCE_TYPE_MAP`). Events
carry title, venue/place, start time, participants when present, source
publication, and status. They cluster into time windows (`now`, `later`) via
`RUNTIME_WINDOW_BUCKETS`.

## Source

A reporting or writing item — a newsletter, newsroom article, or magazine piece.
`source` is a first-class `ITEM_TYPE` and filterable. The `substack`, `newsroom`,
and `magazine` families all map to `source`. Sources carry title, summary,
publication, publication date, place mapping, and a source score used for
sorting. In Product Mode, sources are evidence, not the terminal feed unit.

## Listing

A standing practical offer: jobs, services, rentals, asks. `listing` is a
declared, filterable `ITEM_TYPE` with a `TYPE_NOTE`, and it surfaces through the
Classifieds lens and its dedicated rail. Important present-tense fact: the
runtime carries Events and Sources but **no real Listing records yet**. The
category exists in the schema and the UI; the data does not. Do not fake listings.

## Place

The spine of the entire surface. `PLACE_CODES` in the taxonomy fixes the
vocabulary — sixteen keys, e.g. `bywater` (`BYW`), `marigny` (`MRG`),
`frenchman` (`FRN`), `cbd` (`CBD`), `french-quarter` (`FRQ`), `citywide` (`CTY`).
Primary places have map markers and appear in lens filters; secondary places are
GNOCDC canonical neighborhoods with polygon data only. `PLACE_KEYS` is the
derived key list. Place drives marker focus, polygon highlighting, card badges,
place-pressure summaries, and linked-place lists.

## Mixtape

A curated set that binds Sources and Events into one deliberate editorial
sequence. `mixtape` is an `ITEM_TYPE` (not filterable — Mixtapes are interleaved,
not filtered). Two forms, both static-first:

- **Seeded editorial Mixtapes** — declared in `MIXTAPE_SEEDS` in
  `src/atlas-mixtapes.js`. Three exist today: `mixtape-frenchmen-after-dark`,
  `mixtape-bywater-circuit`, `mixtape-city-pressure-file`. Each has id, title,
  summary, description, curator (`Signal Atlas`), `updatedAt`, applicable
  `lenses`, and an ordered `itemIds` list that resolves back to real runtime items.
- **Draft Mixtape** — one lightweight per-browser set built by `createDraftMixtape`
  (`mixtape-draft`, "Your Mixtape", curator `You`), stored in local browser
  storage. Always available, even empty.

A resolved Mixtape exposes item count, event count, source count, dominant place,
and preview items.

## Signal

The observed, source-specific unit beneath everything. Today the runtime is flat:
`atlasFeed` items are the signals, and `signal-atlas-data.js` is the checked-in
signal truth. `Signal` as a distinct first-class object with events grouping many
signals is **aspirational V2** — see `PHASE-PLAN.md`. The known weakness of the
repo is exactly this flat signal substrate.

## Taxonomy

Not an entity but the controlled vocabulary every other category is expressed in.
It lives in `src/schema/atlas-taxonomy.js` and is the single source for: place
codes, item-type labels, filterable types, source-family-to-type mappings, time
windows and their runtime buckets, hero lenses (`world`, `local`, `classifieds`),
reaction types (`track`, `go`, `alert`, `useful`, `verify`), graph entity types,
type notes, map camera config, and the filter groups (`window`, `type`). New
controlled constants belong here, not scattered across UI modules.
