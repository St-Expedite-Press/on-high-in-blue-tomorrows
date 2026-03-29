import {
  CULTURE_CATEGORIES,
  FILTER_GROUPS,
  HERO_LENSES,
  RUNTIME_WINDOW_BUCKETS,
} from "../schema/atlas-taxonomy.js";
import { currentFilters } from "./state.js";

export function windowBucket(item) {
  return RUNTIME_WINDOW_BUCKETS[item.window] || "later";
}

export function lensByKey(key) {
  return HERO_LENSES.find((lens) => lens.key === key) || HERO_LENSES[1];
}

export function groupByKey(key) {
  return FILTER_GROUPS.find((group) => group.key === key);
}

export function labelForGroupValue(key, value) {
  const group = groupByKey(key);
  return group && group.labels[value] ? group.labels[value] : value;
}

export function matchesLens(item, lensKey) {
  if (lensKey === "world") {
    return item.category === "civic" || item.sourceFamily === "newsroom" || ["citywide", "cbd", "riverfront"].includes(item.placeKey);
  }

  if (lensKey === "classifieds") {
    return item.sourceFamily === "livewire" || item.category === "nightlife" || item.category === "food" || windowBucket(item) === "now";
  }

  return (
    CULTURE_CATEGORIES.has(item.category) ||
    item.sourceFamily === "substack" ||
    item.sourceFamily === "magazine" ||
    ["bywater", "marigny", "frenchmen", "st-claude"].includes(item.placeKey)
  );
}

export function getFilteredFeed({ feed, state, overrides = {} }) {
  const filters = currentFilters(state, overrides);

  return feed
    .filter((item) => matchesLens(item, filters.lens))
    .filter((item) =>
      FILTER_GROUPS.every((group) => {
        const value = filters[group.key];
        if (value === "all") {
          return true;
        }
        if (group.key === "window") {
          return windowBucket(item) === value;
        }
        return item[group.field] === value;
      })
    )
    .sort((left, right) => {
      const leftFocusBoost = state.focusPlace && left.placeKey === state.focusPlace ? 1 : 0;
      const rightFocusBoost = state.focusPlace && right.placeKey === state.focusPlace ? 1 : 0;

      if (rightFocusBoost !== leftFocusBoost) {
        return rightFocusBoost - leftFocusBoost;
      }
      if (right.priority !== left.priority) {
        return right.priority - left.priority;
      }
      return new Date(right.publishedAt) - new Date(left.publishedAt);
    });
}

export function getFilterOptionCount({ feed, state, group, option }) {
  const overrides = { [group.key]: option };
  return getFilteredFeed({ feed, state, overrides }).length;
}

export function rowsByField(items, field, labels = {}) {
  const counts = new Map();
  items.forEach((item) => {
    const value = item[field];
    counts.set(value, (counts.get(value) || 0) + 1);
  });

  return [...counts.entries()]
    .map(([value, count]) => ({ value, label: labels[value] || value, count }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));
}

export function placeRows({ items, atlasMap }) {
  const labels = Object.keys(atlasMap.markers).reduce((acc, key) => {
    acc[key] = atlasMap.markers[key].label;
    return acc;
  }, {});

  return rowsByField(items, "placeKey", labels);
}

export function selectedSignal({ items, state }) {
  if (!items.length) {
    return null;
  }

  if (state.selectedId) {
    const selected = items.find((item) => item.id === state.selectedId);
    if (selected) {
      return selected;
    }
  }

  if (state.focusPlace) {
    const focused = items.find((item) => item.placeKey === state.focusPlace);
    if (focused) {
      return focused;
    }
  }

  return items[0];
}

export function currentSliceLabel(state) {
  const lens = lensByKey(state.lens);
  const labels = FILTER_GROUPS
    .map((group) => labelForGroupValue(group.key, state.filters[group.key]))
    .filter((value) => value !== "All");
  return [lens.label, ...labels].join(" / ");
}

export function cultureShare(items) {
  if (!items.length) {
    return 0;
  }

  const cultureCount = items.filter((item) => CULTURE_CATEGORIES.has(item.category)).length;
  return Math.round((cultureCount / items.length) * 100);
}
