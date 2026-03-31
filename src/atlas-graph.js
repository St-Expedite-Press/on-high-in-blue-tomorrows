// Atlas Graph — single query module.
//
// createAtlasGraph({ atlasFeed, atlasMap }) projects raw feed items into the
// graph-aligned schema and returns a query object. All data access in the UI
// goes through this object. Nothing outside this module reads atlasFeed directly.
//
// Query methods:
//   query({ lens, filters, specs, focusPlace })  → sorted, filtered item array
//   sections({ spec, items })                    → spec-driven section panels
//   selected({ items, state })                   → focused item or null
//   placePressure({ items })                      → sorted place activity rows
//   linkedPlace({ items, focusPlaceKey })         → place detail bundle
//   placeLabel(placeKey)                          → display string
//   cultureShare(items)                           → 0–100 integer
//   rowsByField(items, field, labels)             → sorted count rows
//   signalTitle({ items, lensLabel })             → headline string
//   getById(id)                                   → item or null

import { FILTER_GROUPS, RUNTIME_WINDOW_BUCKETS, SOURCE_TYPE_MAP } from "./schema/atlas-taxonomy.js";

// ── Projection ────────────────────────────────────────────────────────────────

const _scoreCache = new Map();

function stableSourceScore(sourceId) {
  if (_scoreCache.has(sourceId)) return _scoreCache.get(sourceId);
  let h = 0;
  for (let i = 0; i < sourceId.length; i++) h = (Math.imul(31, h) + sourceId.charCodeAt(i)) | 0;
  const score = (Math.abs(h) % 1000) / 1000;
  _scoreCache.set(sourceId, score);
  return score;
}

function projectItem(raw) {
  const type = raw.type || SOURCE_TYPE_MAP[raw.sourceFamily] || "event";
  return {
    id:           raw.id,
    type,
    title:        raw.title,
    summary:      raw.summary,
    url:          raw.url,
    source:       raw.source,
    sourceId:     raw.sourceId,
    sourceScore:  raw.sourceScore ?? stableSourceScore(raw.sourceId || raw.source || ""),
    placeKey:     raw.placeKey,
    place:        raw.place,
    venue:        raw.venue ?? null,
    publishedAt:  raw.publishedAt,
    startTime:    type === "event" ? (raw.startTime ?? raw.publishedAt) : null,
    endTime:      raw.endTime ?? null,
    window:       raw.window,
    status:       type === "event" ? (raw.status ?? "scheduled") : null,
    participants: raw.participants ?? [],
    tags:         raw.tags ?? (raw.category ? [raw.category] : []),
    refs:         raw.refs ?? [],
  };
}

// ── Internal utilities ────────────────────────────────────────────────────────

function windowBucket(item) {
  return RUNTIME_WINDOW_BUCKETS[item.window] || "later";
}

function itemType(item) {
  return item.type || SOURCE_TYPE_MAP[item.sourceFamily] || "event";
}

function matchesSectionFilter(item, filter) {
  if (filter.type   && itemType(item) !== filter.type)                  return false;
  if (filter.window && windowBucket(item) !== filter.window)            return false;
  if (filter.places && !filter.places.includes(item.placeKey))          return false;
  return true;
}

function applyFilters(items, lens, filters, spec) {
  return items.filter((item) => {
    // Type gate from lens spec
    if (spec && !spec.include.includes(itemType(item))) return false;

    // Filter chips
    for (const group of FILTER_GROUPS) {
      const value = filters[group.key];
      if (!value || value === "all") continue;
      if (group.key === "window") {
        if (windowBucket(item) !== value) return false;
      } else {
        if (item[group.field] !== value) return false;
      }
    }

    return true;
  });
}

function sortItems(items, focusPlace) {
  return [...items].sort((a, b) => {
    const aBoost = focusPlace && a.placeKey === focusPlace ? 1 : 0;
    const bBoost = focusPlace && b.placeKey === focusPlace ? 1 : 0;
    if (bBoost !== aBoost) return bBoost - aBoost;
    const aScore = a.sourceScore ?? 0;
    const bScore = b.sourceScore ?? 0;
    if (bScore !== aScore) return bScore - aScore;
    return new Date(b.publishedAt) - new Date(a.publishedAt);
  });
}

// ── Factory ───────────────────────────────────────────────────────────────────

export function createAtlasGraph({ atlasFeed, atlasMap }) {
  const items = atlasFeed.map(projectItem);
  const byId  = new Map(items.map((item) => [item.id, item]));

  // Returns a sorted, filtered array of items for the given lens + filter state.
  // Callers apply overrides by spreading before passing (no internal override logic).
  function query({ lens, filters, specs, focusPlace = "" }) {
    const spec = specs?.[lens];
    return sortItems(applyFilters(items, lens, filters, spec), focusPlace);
  }

  // Resolves spec sections against a pre-filtered feed.
  function sections({ spec, items: feedItems }) {
    if (!spec) return [];
    return spec.sections.map((section) => ({
      ...section,
      items: feedItems
        .filter((item) => matchesSectionFilter(item, section.filter ?? {}))
        .slice(0, section.limit ?? 4),
    }));
  }

  // Returns the focused item: selectedId → focusPlace → first item.
  function selected({ items: feedItems, state }) {
    if (!feedItems.length) return null;
    if (state.selectedId) {
      const found = feedItems.find((item) => item.id === state.selectedId);
      if (found) return found;
    }
    if (state.focusPlace) {
      const found = feedItems.find((item) => item.placeKey === state.focusPlace);
      if (found) return found;
    }
    return feedItems[0];
  }

  // Returns place activity rows sorted by item count descending.
  function placePressure({ items: feedItems }) {
    const counts = new Map();
    feedItems.forEach((item) => {
      counts.set(item.placeKey, (counts.get(item.placeKey) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([key, count]) => ({
        value: key,
        label: atlasMap.markers[key]?.label || key,
        count,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }

  // Returns items and metadata for the focused or top place.
  function linkedPlace({ items: feedItems, focusPlaceKey }) {
    const rows = placePressure({ items: feedItems });
    const key  = focusPlaceKey || rows[0]?.value || "";
    const label = atlasMap.markers[key]?.label || "New Orleans";
    const placeItems = key ? feedItems.filter((item) => item.placeKey === key) : [];
    return { key, label, count: placeItems.length, items: placeItems.slice(0, 4) };
  }

  // Display label for a placeKey.
  function placeLabel(placeKey) {
    return placeKey && atlasMap.markers[placeKey]
      ? atlasMap.markers[placeKey].label
      : "New Orleans";
  }

  // Percentage of feed items that are events (replaces culture share).
  function cultureShare(feedItems) {
    if (!feedItems.length) return 0;
    const count = feedItems.filter((item) => itemType(item) === "event").length;
    return Math.round((count / feedItems.length) * 100);
  }

  // Groups items by a field and returns sorted count rows.
  function rowsByField(feedItems, field, labels = {}) {
    const counts = new Map();
    feedItems.forEach((item) => {
      const value = item[field];
      counts.set(value, (counts.get(value) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([value, count]) => ({ value, label: labels[value] || value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }

  // Headline string for the current view.
  function signalTitle({ items: feedItems, lensLabel }) {
    const rows = placePressure({ items: feedItems });
    return rows[0]
      ? `${rows[0].label} is setting the pace in the ${lensLabel.toLowerCase()} read.`
      : "Nothing is active in this view.";
  }

  return {
    query,
    sections,
    selected,
    placePressure,
    linkedPlace,
    placeLabel,
    cultureShare,
    rowsByField,
    signalTitle,
    getById: (id) => byId.get(id) ?? null,
  };
}
