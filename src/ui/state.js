import { FILTER_GROUPS, HERO_LENSES, MAP_CONFIG } from "../schema/atlas-taxonomy.js";

function readFilter(params, key) {
  const group = FILTER_GROUPS.find((item) => item.key === key);
  const value = params.get(key);
  return group && group.options.includes(value) ? value : "all";
}

function readLens(params) {
  const value = params.get("lens");
  return HERO_LENSES.some((lens) => lens.key === value) ? value : "local";
}

export function createAppState(search = window.location.search) {
  const params = new URLSearchParams(search);

  return {
    lens: readLens(params),
    filters: {
      window: readFilter(params, "window"),
      category: readFilter(params, "category"),
      family: readFilter(params, "family"),
    },
    selectedId: params.get("signal") || "",
    focusPlace: params.get("place") || "",
    reactions: {},
    mapScale: MAP_CONFIG.baseScale,
    mapX: 0,
    mapY: 0,
    dragging: null,
  };
}

export function reactionStateKey(itemId, reactionKey) {
  return `${itemId}:${reactionKey}`;
}

export function currentFilters(state, overrides = {}) {
  return {
    lens: Object.prototype.hasOwnProperty.call(overrides, "lens") ? overrides.lens : state.lens,
    window: Object.prototype.hasOwnProperty.call(overrides, "window") ? overrides.window : state.filters.window,
    category: Object.prototype.hasOwnProperty.call(overrides, "category") ? overrides.category : state.filters.category,
    family: Object.prototype.hasOwnProperty.call(overrides, "family") ? overrides.family : state.filters.family,
  };
}

export function syncUrl(state, pathname = window.location.pathname) {
  const next = new URLSearchParams();

  if (state.lens !== "local") {
    next.set("lens", state.lens);
  }

  FILTER_GROUPS.forEach((group) => {
    const value = state.filters[group.key];
    if (value !== "all") {
      next.set(group.key, value);
    }
  });

  const query = next.toString();
  const nextUrl = query ? `${pathname}?${query}` : pathname;
  window.history.replaceState({}, "", nextUrl);
}

export function resetFilters(state) {
  state.filters = { window: "all", category: "all", family: "all" };
}
