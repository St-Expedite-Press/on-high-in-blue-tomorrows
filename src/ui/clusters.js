import { lensByKey, placeRows, windowBucket } from "./filters.js";

export function focusPlaceLabel(placeKey, atlasMap) {
  return placeKey && atlasMap.markers[placeKey] ? atlasMap.markers[placeKey].label : "New Orleans";
}

export function linkedPlaceData({ items, focusPlaceKey, atlasMap }) {
  const rows = placeRows({ items, atlasMap });
  const key = focusPlaceKey || rows[0]?.value || "";
  const label = focusPlaceLabel(key, atlasMap);
  const allItems = key ? items.filter((item) => item.placeKey === key) : [];

  return {
    key,
    label,
    count: allItems.length,
    items: allItems.slice(0, 4),
  };
}

export function sectionData({ items, lens }) {
  const lensSections = {
    world: [
      {
        id: "world-pressure",
        title: "Citywide pressure",
        note: "These are the items where New Orleans is colliding with larger systems, institutions, or region-wide attention.",
        items: items.filter((item) => item.category === "civic" || ["citywide", "cbd", "riverfront"].includes(item.placeKey)).slice(0, 4),
      },
      {
        id: "world-newsroom",
        title: "Newsroom desk",
        note: "Local reporting that has the strongest outward pull.",
        items: items.filter((item) => item.sourceFamily === "newsroom").slice(0, 4),
      },
      {
        id: "world-spillover",
        title: "Cultural spillover",
        note: "Local scenes that are still carrying citywide weight.",
        items: items.filter((item) => item.category === "music" || item.sourceFamily === "substack").slice(0, 4),
      },
      {
        id: "world-read-ahead",
        title: "Read ahead",
        note: "Signals that matter more over the next few days than the next few hours.",
        items: items.filter((item) => windowBucket(item) === "later").slice(0, 4),
      },
    ],
    classifieds: [
      {
        id: "classifieds-tonight",
        title: "Tonight",
        note: "Listings and live signals with immediate value.",
        items: items.filter((item) => item.sourceFamily === "livewire" || windowBucket(item) === "now").slice(0, 4),
      },
      {
        id: "classifieds-food",
        title: "Food and drinks",
        note: "Places, openings, and after-work drift.",
        items: items.filter((item) => item.category === "food" || item.category === "nightlife").slice(0, 4),
      },
      {
        id: "classifieds-forward",
        title: "Worth forwarding",
        note: "Items that already read like a message you would send to a friend.",
        items: items.filter((item) => item.sourceFamily === "substack" || item.category === "music").slice(0, 4),
      },
      {
        id: "classifieds-week",
        title: "Later this week",
        note: "Signals to keep around even if you are not acting on them tonight.",
        items: items.filter((item) => windowBucket(item) === "later").slice(0, 4),
      },
    ],
    local: [
      {
        id: "local-music",
        title: "Music tonight",
        note: "WWOZ is still the fastest read on what is live tonight.",
        items: items.filter((item) => item.sourceFamily === "livewire").slice(0, 4),
      },
      {
        id: "local-writing",
        title: "Neighborhood writing",
        note: "Local writers carry scene memory and block-level texture that listings miss.",
        items: items.filter((item) => item.sourceFamily === "substack").slice(0, 4),
      },
      {
        id: "local-reporting",
        title: "Local reporting",
        note: "These stories keep the feed grounded in New Orleans civic pressure.",
        items: items.filter((item) => item.sourceFamily === "newsroom").slice(0, 4),
      },
      {
        id: "local-after-dark",
        title: "Food and after dark",
        note: "Food and nightlife show where the city drifts after work.",
        items: items.filter((item) => item.category === "food" || item.category === "nightlife").slice(0, 4),
      },
    ],
  };

  return lensSections[lens] || lensSections.local;
}

export function signalTitle({ items, lens, atlasMap }) {
  const topPlace = placeRows({ items, atlasMap })[0];
  return topPlace ? `${topPlace.label} is setting the pace in the ${lensByKey(lens).label.toLowerCase()} read.` : "Nothing is active in this view.";
}
