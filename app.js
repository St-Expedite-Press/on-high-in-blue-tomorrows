import { atlasBuild, atlasFeed, atlasMap } from "./signal-atlas-data.js";

const PLACE_CODES = {
  bywater: "BYW",
  frenchmen: "FRN",
  "st-claude": "STC",
  marigny: "MRG",
  cbd: "CBD",
  warehouse: "WHS",
  riverfront: "RVR",
  citywide: "CTY",
};

const FILTER_GROUPS = [
  {
    key: "window",
    field: "window",
    label: "When",
    options: ["all", "now", "later"],
    labels: { all: "All", now: "Now", later: "Later" },
  },
  {
    key: "category",
    field: "category",
    label: "Topic",
    options: ["all", "music", "nightlife", "neighborhood", "civic", "food"],
    labels: {
      all: "All",
      music: "Music",
      nightlife: "Nightlife",
      neighborhood: "Neighborhood",
      civic: "Civic",
      food: "Food",
    },
  },
  {
    key: "family",
    field: "sourceFamily",
    label: "Source",
    options: ["all", "livewire", "substack", "newsroom", "magazine"],
    labels: {
      all: "All",
      livewire: "WWOZ",
      substack: "Substack",
      newsroom: "Newsroom",
      magazine: "Magazine",
    },
  },
];

const HERO_LENSES = [
  {
    key: "world",
    label: "World",
    note: "Citywide and civic pressure, read from New Orleans outward.",
  },
  {
    key: "local",
    label: "Local",
    note: "Neighborhood texture, cultural motion, and local reporting in the foreground.",
  },
  {
    key: "classifieds",
    label: "Classifieds",
    note: "What to catch, where to go, and what people are already passing around.",
    detailTitle: "Market",
    detailItems: ["Jobs", "Services", "Practical asks"],
  },
];

const REACTION_TYPES = [
  { key: "track", label: "Track" },
  { key: "go", label: "Go" },
  { key: "alert", label: "Heads-up" },
  { key: "useful", label: "Useful" },
  { key: "verify", label: "Verify" },
];

const SOURCE_NOTES = {
  livewire: "WWOZ is the fastest read on what's live tonight.",
  substack: "Independent local writers add neighborhood texture and scene memory.",
  newsroom: "Local reporting keeps civic pressure grounded in place.",
  magazine: "Food and culture coverage shows where the city drifts after work.",
};

const MAP_BASE_SCALE = 0.84;
const MAP_MIN_SCALE = 0.45;
const MAP_MAX_SCALE = 3.2;
const MAP_BUTTON_STEP = 1.1;
const MAP_WHEEL_STEP = 0.045;
const MAP_DOUBLE_CLICK_STEP = 1.12;
const CULTURE_CATEGORIES = new Set(["music", "nightlife", "neighborhood", "food"]);
const BUILD_TIME = new Date(atlasBuild.generatedAt);
const params = new URLSearchParams(window.location.search);
const root = document.getElementById("app");

const relativeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const buildStampFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const longDateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const state = {
  lens: readLens(),
  filters: {
    window: readFilter("window"),
    category: readFilter("category"),
    family: readFilter("family"),
  },
  selectedId: params.get("signal") || "",
  focusPlace: params.get("place") || "",
  reactions: {},
  mapScale: MAP_BASE_SCALE,
  mapX: 0,
  mapY: 0,
  dragging: null,
};

root.addEventListener("click", handleRootClick);
root.addEventListener("wheel", handleMapWheel, { passive: false });
root.addEventListener("dblclick", handleMapDoubleClick);
root.addEventListener("pointerdown", handlePointerDown);
window.addEventListener("pointermove", handlePointerMove);
window.addEventListener("pointerup", handlePointerUp);
window.addEventListener("pointercancel", handlePointerUp);
document.addEventListener("fullscreenchange", applyMapTransform);

function readFilter(key) {
  const group = FILTER_GROUPS.find((item) => item.key === key);
  const value = params.get(key);
  return group && group.options.includes(value) ? value : "all";
}

function readLens() {
  const value = params.get("lens");
  return HERO_LENSES.some((lens) => lens.key === value) ? value : "local";
}

function windowBucket(item) {
  return item.window === "live" || item.window === "72h" ? "now" : "later";
}

function lensByKey(key) {
  return HERO_LENSES.find((lens) => lens.key === key) || HERO_LENSES[1];
}

function groupByKey(key) {
  return FILTER_GROUPS.find((group) => group.key === key);
}

function labelForGroupValue(key, value) {
  const group = groupByKey(key);
  return group && group.labels[value] ? group.labels[value] : value;
}

function matchesLens(item, lensKey) {
  if (lensKey === "world") {
    return item.category === "civic" || item.sourceFamily === "newsroom" || ["citywide", "cbd", "riverfront"].includes(item.placeKey);
  }

  if (lensKey === "classifieds") {
    return item.sourceFamily === "livewire" || item.category === "nightlife" || item.category === "food" || windowBucket(item) === "now";
  }

  return CULTURE_CATEGORIES.has(item.category) || item.sourceFamily === "substack" || item.sourceFamily === "magazine" || ["bywater", "marigny", "frenchmen", "st-claude"].includes(item.placeKey);
}

function syncUrl() {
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
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState({}, "", nextUrl);
}

function currentFilters(overrides = {}) {
  return {
    lens: Object.prototype.hasOwnProperty.call(overrides, "lens") ? overrides.lens : state.lens,
    window: Object.prototype.hasOwnProperty.call(overrides, "window") ? overrides.window : state.filters.window,
    category: Object.prototype.hasOwnProperty.call(overrides, "category") ? overrides.category : state.filters.category,
    family: Object.prototype.hasOwnProperty.call(overrides, "family") ? overrides.family : state.filters.family,
  };
}

function getFilteredFeed(overrides = {}) {
  const filters = currentFilters(overrides);

  return atlasFeed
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

function getFilterOptionCount(group, option) {
  const overrides = {};
  overrides[group.key] = option;
  return getFilteredFeed(overrides).length;
}

function rowsByField(items, field, labels = {}) {
  const counts = new Map();
  items.forEach((item) => {
    const value = item[field];
    counts.set(value, (counts.get(value) || 0) + 1);
  });

  return [...counts.entries()]
    .map(([value, count]) => ({ value, label: labels[value] || value, count }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));
}

function placeRows(items) {
  return rowsByField(
    items,
    "placeKey",
    Object.keys(atlasMap.markers).reduce((acc, key) => {
      acc[key] = atlasMap.markers[key].label;
      return acc;
    }, {})
  );
}

function selectedSignal(items) {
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

function currentSliceLabel() {
  const lens = lensByKey(state.lens);
  const labels = FILTER_GROUPS.map((group) => labelForGroupValue(group.key, state.filters[group.key])).filter((value) => value !== "All");
  return [lens.label, ...labels].join(" / ");
}

function cultureShare(items) {
  if (!items.length) {
    return 0;
  }

  const cultureCount = items.filter((item) => CULTURE_CATEGORIES.has(item.category)).length;
  return Math.round((cultureCount / items.length) * 100);
}

function formatRelativeDate(dateString) {
  const target = new Date(dateString);
  const minutes = Math.round((target - BUILD_TIME) / 60000);

  if (Math.abs(minutes) < 60) {
    return relativeFormatter.format(Math.round(minutes || 0), "minute");
  }
  if (Math.abs(minutes) < 24 * 60) {
    return relativeFormatter.format(Math.round(minutes / 60), "hour");
  }
  if (Math.abs(minutes) < 7 * 24 * 60) {
    return relativeFormatter.format(Math.round(minutes / (24 * 60)), "day");
  }

  return longDateFormatter.format(target);
}

function buildStamp() {
  return buildStampFormatter.format(BUILD_TIME);
}

function itemSeed(value) {
  return [...value].reduce((total, char, index) => (total + char.charCodeAt(0) * (index + 3)) % 997, 0);
}

function reactionBaseCount(item, reactionKey) {
  const seed = itemSeed(`${item.id}:${reactionKey}`);

  if (reactionKey === "track") {
    return 3 + Math.floor(item.priority / 18) + (seed % 4);
  }

  if (reactionKey === "go") {
    const eventBias = item.sourceFamily === "livewire" || item.category === "music" || item.category === "nightlife" || item.category === "food" ? 4 : 1;
    const timeBias = windowBucket(item) === "now" ? 3 : 1;
    return eventBias + timeBias + (seed % 3);
  }

  if (reactionKey === "alert") {
    const civicBias = item.category === "civic" ? 4 : 1;
    const sourceBias = item.sourceFamily === "newsroom" ? 3 : 1;
    return civicBias + sourceBias + (seed % 3);
  }

  if (reactionKey === "useful") {
    const confidenceBias = item.confidence >= 88 ? 4 : 2;
    const writerBias = item.sourceFamily === "substack" || item.sourceFamily === "magazine" ? 2 : 0;
    return confidenceBias + writerBias + (seed % 3);
  }

  if (reactionKey === "verify") {
    const cautionBias = item.confidence < 85 ? 4 : 1;
    const ageBias = windowBucket(item) === "later" ? 2 : 0;
    return cautionBias + ageBias + (seed % 3);
  }
  return 1 + (seed % 3);
}

function reactionStateKey(itemId, reactionKey) {
  return `${itemId}:${reactionKey}`;
}

function reactionCount(item, reactionKey) {
  const active = state.reactions[reactionStateKey(item.id, reactionKey)] ? 1 : 0;
  return reactionBaseCount(item, reactionKey) + active;
}

function renderReactionRow(item, extraClass = "") {
  const rowClass = ["reaction-row", extraClass].filter(Boolean).join(" ");
  return `
    <div class="${rowClass}">
      ${REACTION_TYPES.map((reaction) => {
        const active = Boolean(state.reactions[reactionStateKey(item.id, reaction.key)]);
        return `
          <button class="reaction-chip ${active ? "is-active" : ""}" data-reaction-item="${item.id}" data-reaction-key="${reaction.key}" type="button">
            <span>${reaction.label}</span>
            <strong>${reactionCount(item, reaction.key)}</strong>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function focusPlaceLabel(placeKey) {
  return placeKey && atlasMap.markers[placeKey] ? atlasMap.markers[placeKey].label : "New Orleans";
}

function linkedPlaceData(items, focusPlaceKey) {
  const rows = placeRows(items);
  const key = focusPlaceKey || rows[0]?.value || "";
  const label = focusPlaceLabel(key);
  const allItems = key ? items.filter((item) => item.placeKey === key) : [];

  return {
    key,
    label,
    count: allItems.length,
    items: allItems.slice(0, 4),
  };
}

function sectionData(items) {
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

  return lensSections[state.lens] || lensSections.local;
}

function signalTitle(items) {
  const topPlace = placeRows(items)[0];
  return topPlace ? `${topPlace.label} is setting the pace in the ${lensByKey(state.lens).label.toLowerCase()} read.` : "Nothing is active in this view.";
}
function handleRootClick(event) {
  const lensButton = event.target.closest("[data-lens]");
  if (lensButton) {
    const nextLens = lensButton.dataset.lens;
    if (nextLens && nextLens !== state.lens) {
      state.lens = nextLens;
      state.selectedId = "";
      state.focusPlace = "";
      syncUrl();
      render();
    }
    return;
  }

  const filterOption = event.target.closest("[data-filter-key]");
  if (filterOption) {
    const key = filterOption.dataset.filterKey;
    const value = filterOption.dataset.filterValue;
    if (state.filters[key] !== value) {
      state.filters[key] = value;
      state.selectedId = "";
      state.focusPlace = "";
      syncUrl();
      render();
    }
    return;
  }

  const resetButton = event.target.closest("[data-reset-filters]");
  if (resetButton) {
    state.filters = { window: "all", category: "all", family: "all" };
    state.selectedId = "";
    state.focusPlace = "";
    syncUrl();
    render();
    return;
  }

  const reactionButton = event.target.closest("[data-reaction-item][data-reaction-key]");
  if (reactionButton) {
    const itemId = reactionButton.dataset.reactionItem;
    const reactionKey = reactionButton.dataset.reactionKey;
    const reactionId = reactionStateKey(itemId, reactionKey);
    state.reactions[reactionId] = !state.reactions[reactionId];
    render();
    return;
  }

  const clearFocus = event.target.closest("[data-clear-focus]");
  if (clearFocus) {
    state.selectedId = "";
    state.focusPlace = "";
    render();
    return;
  }

  const signalButton = event.target.closest("[data-select-signal]");
  if (signalButton) {
    state.selectedId = signalButton.dataset.selectSignal;
    state.focusPlace = signalButton.dataset.placeKey || "";
    render();
    return;
  }

  const placeButton = event.target.closest("[data-place-focus]");
  if (placeButton) {
    const nextPlace = placeButton.dataset.placeFocus;
    if (state.focusPlace === nextPlace) {
      state.selectedId = "";
      state.focusPlace = "";
      render();
      return;
    }

    const feed = getFilteredFeed();
    state.focusPlace = nextPlace;
    const placeSignal = feed.find((item) => item.placeKey === nextPlace);
    state.selectedId = placeSignal ? placeSignal.id : "";
    render();
    return;
  }

  const mapAction = event.target.closest("[data-map-action]");
  if (mapAction) {
    const action = mapAction.dataset.mapAction;
    if (action === "zoom-in") {
      state.mapScale = Math.min(state.mapScale * MAP_BUTTON_STEP, MAP_MAX_SCALE);
      applyMapTransform();
      return;
    }
    if (action === "zoom-out") {
      state.mapScale = Math.max(state.mapScale / MAP_BUTTON_STEP, MAP_MIN_SCALE);
      applyMapTransform();
      return;
    }
    if (action === "fit-map") {
      resetMapCamera();
      applyMapTransform();
      return;
    }
    if (action === "toggle-fullscreen") {
      toggleMapFullscreen();
      return;
    }
  }
}

function handlePointerDown(event) {
  const viewport = event.target.closest("[data-map-viewport]");
  if (!viewport || event.button !== 0) {
    return;
  }

  state.dragging = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originX: state.mapX,
    originY: state.mapY,
  };

  viewport.setPointerCapture(event.pointerId);
}

function handlePointerMove(event) {
  if (!state.dragging || state.dragging.pointerId !== event.pointerId) {
    return;
  }

  state.mapX = state.dragging.originX + (event.clientX - state.dragging.startX);
  state.mapY = state.dragging.originY + (event.clientY - state.dragging.startY);
  applyMapTransform();
}

function handlePointerUp(event) {
  if (!state.dragging || state.dragging.pointerId !== event.pointerId) {
    return;
  }

  state.dragging = null;
  applyMapTransform();
}

function handleMapWheel(event) {
  const viewport = event.target.closest("[data-map-viewport]");
  if (!viewport) {
    return;
  }

  event.preventDefault();
  const direction = event.deltaY < 0 ? 1 + MAP_WHEEL_STEP : 1 - MAP_WHEEL_STEP;
  state.mapScale = Math.max(MAP_MIN_SCALE, Math.min(MAP_MAX_SCALE, state.mapScale * direction));
  applyMapTransform();
}

function handleMapDoubleClick(event) {
  const viewport = event.target.closest("[data-map-viewport]");
  if (!viewport) {
    return;
  }

  event.preventDefault();
  state.mapScale = Math.min(state.mapScale * MAP_DOUBLE_CLICK_STEP, MAP_MAX_SCALE);
  applyMapTransform();
}

function resetMapCamera() {
  state.mapScale = MAP_BASE_SCALE;
  state.mapX = 0;
  state.mapY = 0;
}

function toggleMapFullscreen() {
  const panel = document.getElementById("atlas-map-panel");
  if (!panel) {
    return;
  }

  if (document.fullscreenElement === panel) {
    document.exitFullscreen();
    return;
  }

  if (panel.requestFullscreen) {
    panel.requestFullscreen();
  }
}

function applyMapTransform() {
  const canvas = root.querySelector(".atlas-map-canvas");
  const zoom = root.querySelector("[data-map-zoom]");
  const viewport = root.querySelector("[data-map-viewport]");
  if (!canvas || !zoom || !viewport) {
    return;
  }

  const maxOffsetX = Math.max(0, (viewport.clientWidth * (state.mapScale - 1)) / 2);
  const maxOffsetY = Math.max(0, (viewport.clientHeight * (state.mapScale - 1)) / 2);
  state.mapX = Math.max(-maxOffsetX, Math.min(maxOffsetX, state.mapX));
  state.mapY = Math.max(-maxOffsetY, Math.min(maxOffsetY, state.mapY));
  canvas.style.transform = `translate(${state.mapX}px, ${state.mapY}px) scale(${state.mapScale})`;
  zoom.textContent = `${Math.round(state.mapScale * 100)}%`;
}

function renderMap(items, focusPlaceKey) {
  const markerCounts = new Map();
  items.forEach((item) => {
    markerCounts.set(item.placeKey, (markerCounts.get(item.placeKey) || 0) + 1);
  });

  const activePlaces = [...markerCounts.entries()]
    .filter(([placeKey, count]) => count > 0 && atlasMap.markers[placeKey])
    .sort((left, right) => right[1] - left[1]);

  const anchorKey = focusPlaceKey || activePlaces[0]?.[0] || "citywide";
  const anchor = atlasMap.markers[anchorKey] || atlasMap.markers.citywide;

  const routeMarkup = focusPlaceKey
    ? ""
    : activePlaces
        .filter(([placeKey]) => placeKey !== anchorKey)
        .slice(0, 3)
        .map(([placeKey], index) => {
          const target = atlasMap.markers[placeKey];
          const direction = target.x > anchor.x ? 1 : -1;
          const controlX = (anchor.x + target.x) / 2 + direction * (30 + index * 12);
          const controlY = Math.min(anchor.y, target.y) - (54 + index * 16);
          return `<path d="M${anchor.x} ${anchor.y} Q${controlX} ${controlY} ${target.x} ${target.y}"></path>`;
        })
        .join("");

  const markerMarkup = Object.keys(atlasMap.markers)
    .map((key) => {
      const marker = atlasMap.markers[key];
      const count = markerCounts.get(key) || 0;
      const active = key === focusPlaceKey;
      const markerClass = `${count ? "is-active" : "is-idle"} ${active ? "is-focus" : ""}`.trim();
      const code = PLACE_CODES[key] || marker.label.slice(0, 3).toUpperCase();
      const showLabel = count > 0 || active;
      const tagText = `${code} ${marker.label}`;
      const tagWidth = Math.max(46, tagText.length * 6.2 + 18);
      const ringRadius = count ? 14 + Math.min(count, 4) * 2.2 : 11;

      return `
        <g class="atlas-map__marker ${markerClass}" data-place-focus="${key}" tabindex="0">
          <circle class="atlas-map__marker-ring" cx="${marker.x}" cy="${marker.y}" r="${ringRadius}"></circle>
          <circle class="atlas-map__marker-core" cx="${marker.x}" cy="${marker.y}" r="5.5"></circle>
          ${
            count
              ? `
                <circle class="atlas-map__marker-badge" cx="${marker.x + 16}" cy="${marker.y - 14}" r="10"></circle>
                <text class="atlas-map__marker-count" x="${marker.x + 16}" y="${marker.y - 10}">${count}</text>
              `
              : ""
          }
          ${
            showLabel
              ? `
                <rect class="atlas-map__marker-tag" x="${marker.x + 10}" y="${marker.y + 10}" width="${tagWidth}" height="16" rx="8"></rect>
                <text class="atlas-map__marker-label" x="${marker.x + 18}" y="${marker.y + 21}">${tagText}</text>
              `
              : ""
          }
        </g>
      `;
    })
    .join("");

  return `
    <svg class="atlas-map-svg" viewBox="${atlasMap.viewBox}" role="img" aria-label="Signal Atlas map of New Orleans source pressure">
      <defs>
        <pattern id="atlas-grid" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M 34 0 L 0 0 0 34" fill="none" stroke="currentColor" stroke-width="0.45" opacity="0.14"></path>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#atlas-grid)"></rect>
      <g class="atlas-map__field">
        ${atlasMap.paths.map((path) => `<path d="${path}"></path>`).join("")}
      </g>
      <g class="atlas-map__routes">${routeMarkup}</g>
      <g class="atlas-map__markers">${markerMarkup}</g>
    </svg>
  `;
}

function renderMetricCard(label, value, note) {
  return `
    <article class="metric-card">
      <div class="micro-label">${label}</div>
      <strong>${value}</strong>
      <p>${note}</p>
    </article>
  `;
}

function renderHeroBar() {
  const activeLens = lensByKey(state.lens);

  return `
    <section class="panel panel--hero-bar">
      <div class="hero-bar__copy">
        <div>
          <div class="micro-label">Read mode</div>
          <h2>${activeLens.label}</h2>
        </div>
        <p>${activeLens.note}</p>
      </div>
      <div class="hero-bar__segments">
        ${HERO_LENSES.map((lens) => {
          const active = lens.key === state.lens;
          const count = getFilteredFeed({ lens: lens.key }).length;
          return `
            <button class="hero-segment ${active ? "is-active" : ""}" data-lens="${lens.key}" type="button">
              <span>${lens.label}</span>
              <strong>${count}</strong>
              <small>${lens.note}</small>
              ${
                lens.detailTitle
                  ? `
                    <div class="hero-segment__detail">
                      <em>${lens.detailTitle}</em>
                      <div class="hero-segment__detail-tags">
                        ${lens.detailItems.map((item) => `<i>${item}</i>`).join("")}
                      </div>
                    </div>
                  `
                  : ""
              }
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderSignalCard(item, activePlaceKey = "") {
  const linkedClass = activePlaceKey && item.placeKey === activePlaceKey ? " is-linked" : "";
  return `
    <article class="signal-card${linkedClass}">
      <button class="signal-card__button" data-select-signal="${item.id}" data-place-key="${item.placeKey}" type="button">
        <div class="signal-card__top">
          <span>${item.source}</span>
          <time datetime="${item.publishedAt}">${formatRelativeDate(item.publishedAt)}</time>
        </div>
        <strong>${item.title}</strong>
        <p>${item.summary}</p>
        <div class="signal-card__meta">
          <span class="place-pill">${PLACE_CODES[item.placeKey] || "NOLA"}</span>
          <span>${item.place}</span>
          <span>${labelForGroupValue("window", windowBucket(item))}</span>
          <span>${labelForGroupValue("family", item.sourceFamily)}</span>
        </div>
      </button>
      ${renderReactionRow(item)}
    </article>
  `;
}

function renderSectionPanel(section, activePlaceKey) {
  return `
    <article class="panel source-panel">
      <div class="panel-header">
        <div>
          <div class="micro-label">From the feed</div>
          <h3>${section.title}</h3>
        </div>
        <p>${section.note}</p>
      </div>
      <div class="source-panel__list">
        ${section.items.length ? section.items.map((item) => renderSignalCard(item, activePlaceKey)).join("") : `<div class="empty-state">Nothing matches this view yet.</div>`}
      </div>
    </article>
  `;
}
function renderRowBars(rows, options = {}) {
  const { interactive = false, activeValue = "" } = options;

  if (!rows.length) {
    return `<div class="empty-state">Nothing is active in this view.</div>`;
  }

  const maxCount = rows[0].count || 1;
  return rows
    .map((row) => {
      const tag = interactive ? "button" : "div";
      const data = interactive ? ` data-place-focus="${row.value}" type="button"` : "";
      const active = interactive && row.value === activeValue ? "is-active" : "";
      const code = interactive ? `<span class="place-pill">${PLACE_CODES[row.value] || "NOLA"}</span>` : "";
      return `
        <${tag} class="row-bar ${active}"${data}>
          <div class="row-bar__meta">
            <span>${code}${row.label}</span>
            <strong>${row.count}</strong>
          </div>
          <div class="row-bar__track"><i style="width:${(row.count / maxCount) * 100}%"></i></div>
        </${tag}>
      `;
    })
    .join("");
}

function renderFiltersPanel(feed, focusPlaceKey, hasPinnedPlace) {
  const nowCount = feed.filter((item) => windowBucket(item) === "now").length;
  const laterCount = feed.length - nowCount;
  const lens = lensByKey(state.lens);

  return `
    <section class="panel panel--filters">
      <div class="filters-head">
        <div>
          <div class="micro-label">Refine this read</div>
          <h2>Adjust ${lens.label.toLowerCase()} without leaving the page.</h2>
        </div>
        <p>${hasPinnedPlace ? `${focusPlaceLabel(focusPlaceKey)} is still pinned across the map and feed.` : `${focusPlaceLabel(focusPlaceKey)} is setting the pace right now. Narrow by time, topic, or source when you need a cleaner read.`}</p>
      </div>

      <div class="filters-grid">
        ${FILTER_GROUPS.map(
          (group) => `
            <section class="filter-group">
              <div class="micro-label">${group.label}</div>
              <div class="filter-group__options">
                ${group.options
                  .map((option) => {
                    const count = getFilterOptionCount(group, option);
                    const active = state.filters[group.key] === option;
                    return `
                      <button class="filter-chip ${active ? "is-active" : ""} ${option === "all" ? "is-muted" : ""}" data-filter-key="${group.key}" data-filter-value="${option}" type="button" ${!active && count === 0 ? "disabled" : ""}>
                        <span>${group.labels[option]}</span>
                        <strong>${count}</strong>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            </section>
          `
        ).join("")}
      </div>

      <div class="filters-summary">
        <span class="dock-pill">${currentSliceLabel()}</span>
        <span class="dock-pill">${nowCount} in Now</span>
        <span class="dock-pill">${laterCount} in Later</span>
        ${hasPinnedPlace ? `<button class="inline-action" data-clear-focus type="button">Clear ${focusPlaceLabel(focusPlaceKey)}</button>` : ""}
        <button class="inline-action" data-reset-filters type="button">Reset filters</button>
      </div>
    </section>
  `;
}

function renderLinkedPlace(items, focusPlaceKey) {
  const linked = linkedPlaceData(items, focusPlaceKey);

  if (!linked.key || !linked.count) {
    return `
      <section class="map-footer__column map-details">
        <div class="micro-label">Mapped stories</div>
        <strong>Nothing is active yet.</strong>
        <p>Widen the filters to bring items back onto the map.</p>
      </section>
    `;
  }

  return `
    <section class="map-footer__column map-details">
      <div class="map-details__head">
        <div>
          <div class="micro-label">Mapped stories</div>
          <h3>${linked.label}</h3>
        </div>
        <span class="dock-pill">${linked.count} items here</span>
      </div>
      <p>${linked.count === 1 ? "This is the only visible item tied to this area." : "These are the visible feed items tied to this area right now."}</p>
      <div class="map-details__list">
        ${linked.items
          .map(
            (item) => `
              <button class="map-mini-card" data-select-signal="${item.id}" data-place-key="${item.placeKey}" type="button">
                <div class="map-mini-card__top">
                  <span>${PLACE_CODES[item.placeKey] || "NOLA"} / ${item.source}</span>
                  <time datetime="${item.publishedAt}">${formatRelativeDate(item.publishedAt)}</time>
                </div>
                <strong>${item.title}</strong>
                <p>${item.whyLocal}</p>
              </button>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderSelectedSignal(signal) {
  if (!signal) {
    return `
      <article class="panel panel--selected">
        <div class="panel-header">
          <div>
            <div class="micro-label">Story in focus</div>
            <h3>Nothing matches this view</h3>
          </div>
          <p>Broaden the filters to repopulate the map and feed.</p>
        </div>
      </article>
    `;
  }

  return `
    <article class="panel panel--selected">
      <div class="panel-header">
        <div>
          <div class="micro-label">Story in focus</div>
          <h3>${signal.title}</h3>
        </div>
        <p>${signal.source} / ${signal.place}</p>
      </div>
      <p class="selected-deck">${signal.summary}</p>
      <div class="tag-row">
        <span>${labelForGroupValue("family", signal.sourceFamily)}</span>
        <span>${labelForGroupValue("category", signal.category)}</span>
        <span>${labelForGroupValue("window", windowBucket(signal))}</span>
        <span>confidence ${signal.confidence}</span>
      </div>
      <div class="selected-grid">
        <div>
          <span>Why it matters here</span>
          <strong>${signal.whyLocal}</strong>
        </div>
        <div>
          <span>Published</span>
          <strong>${buildStampFormatter.format(new Date(signal.publishedAt))}</strong>
        </div>
      </div>
      ${renderReactionRow(signal, "reaction-row--selected")}
      <div class="selected-actions">
        <button class="inline-action" data-place-focus="${signal.placeKey}" type="button">Show ${signal.place} on the map</button>
        <a class="inline-link" href="${signal.url}" target="_blank" rel="noreferrer">Open original source</a>
      </div>
    </article>
  `;
}

function renderStreamItem(item, selected, focusPlaceKey) {
  const active = selected && item.id === selected.id ? "is-selected" : "";
  const focus = focusPlaceKey && item.placeKey === focusPlaceKey ? "is-focused" : "";

  return `
    <article class="stream-item ${active} ${focus}">
      <button class="stream-item__button" data-select-signal="${item.id}" data-place-key="${item.placeKey}" type="button">
        <div class="stream-item__top">
          <span>${item.source}</span>
          <time datetime="${item.publishedAt}">${formatRelativeDate(item.publishedAt)}</time>
        </div>
        <strong>${item.title}</strong>
        <p>${item.whyLocal}</p>
        <div class="stream-item__meta">
          <span class="place-pill">${PLACE_CODES[item.placeKey] || "NOLA"}</span>
          <span>${item.place}</span>
          <span>${labelForGroupValue("window", windowBucket(item))}</span>
          <span>${labelForGroupValue("family", item.sourceFamily)}</span>
        </div>
      </button>
      ${renderReactionRow(item)}
    </article>
  `;
}

function render() {
  const feed = getFilteredFeed();
  const selected = selectedSignal(feed);
  const placePressureRows = placeRows(feed);
  const hasPinnedPlace = Boolean(state.focusPlace || state.selectedId);
  const focusPlaceKey =
    state.focusPlace ||
    (state.selectedId && selected ? selected.placeKey : "") ||
    placePressureRows[0]?.value ||
    (selected ? selected.placeKey : "") ||
    "";
  const nowCount = feed.filter((item) => windowBucket(item) === "now").length;
  const sourceRows = rowsByField(feed, "source").slice(0, 7);
  const familyRows = rowsByField(feed, "sourceFamily", groupByKey("family").labels);
  const sectionPanels = sectionData(feed);
  const topPlace = placePressureRows[0];
  const cultureWeight = cultureShare(feed);

  root.innerHTML = `
    <div class="atlas-app">
      <header class="atlas-header">
        <div class="atlas-header__copy">
          <div class="micro-label">Signal Atlas / New Orleans</div>
          <h1>What New Orleans is paying attention to right now.</h1>
          <p>Signal Atlas brings together WWOZ, neighborhood writers, local reporting, and food coverage so you can see what's shaping New Orleans, by place.</p>
          <div class="headline-strip">
            <span>built ${buildStamp()}</span>
            <span>${atlasBuild.inputCount} live local sources</span>
            <span>${atlasBuild.publicationCount} publications</span>
            <span>${atlasBuild.familyCount} source types</span>
          </div>
        </div>

        <div class="atlas-header__metrics">
          ${renderMetricCard("Current view", currentSliceLabel(), signalTitle(feed))}
          ${renderMetricCard("Culture share", `${cultureWeight}%`, "Music, nightlife, neighborhood writing, and food are still carrying most of the stack.")}
          ${renderMetricCard("Now", String(nowCount), "Items happening now or within the next 72 hours stay in the foreground.")}
          ${renderMetricCard("Busiest area", topPlace ? topPlace.label : "No area", topPlace ? `${topPlace.count} visible items are tied to this area.` : "No area survives the current filters.")}
        </div>
      </header>

      ${renderHeroBar()}

      <main class="atlas-layout">
        <div class="atlas-main-column">
          <article class="panel panel--map" id="atlas-map-panel">
            <div class="panel-header">
              <div>
                <div class="micro-label">Map / New Orleans core</div>
                <h2>Where attention is clustering.</h2>
              </div>
              <p>${hasPinnedPlace ? `${focusPlaceLabel(focusPlaceKey)} is highlighted. Click another area or story to move the map.` : `${focusPlaceLabel(focusPlaceKey)} is leading this view. Click a story or a neighborhood to pin the map and feed together.`}</p>
            </div>

            <div class="map-toolbar">
              <div class="map-toolbar__left">
                <button class="map-button" data-map-action="zoom-out" type="button">-</button>
                <button class="map-button" data-map-action="zoom-in" type="button">+</button>
                <button class="map-button" data-map-action="fit-map" type="button">overview</button>
                <button class="map-button" data-map-action="toggle-fullscreen" type="button">full map</button>
              </div>
              <div class="map-toolbar__right">
                <span class="dock-pill" data-map-zoom>${Math.round(state.mapScale * 100)}%</span>
                <span class="dock-pill">${atlasMap.paths.length} polygons</span>
                <span class="dock-pill">${feed.length} visible items</span>
              </div>
            </div>

            <div class="atlas-map-viewport" data-map-viewport>
              <div class="atlas-map-canvas">${renderMap(feed, focusPlaceKey)}</div>
            </div>

            <div class="map-footer">
              <section class="map-footer__column">
                <div class="micro-label">Basemap</div>
                <a href="${atlasBuild.mapSource}" target="_blank" rel="noreferrer">Orleans Parish TIGER/Line faces polygons</a>
                <p class="map-note">The visible markers and lists below update directly from the same filtered feed.</p>
              </section>

              <section class="map-footer__column">
                <div class="micro-label">Activity by area</div>
                <div class="row-bar-list">${renderRowBars(placePressureRows, { interactive: true, activeValue: focusPlaceKey })}</div>
              </section>

              ${renderLinkedPlace(feed, focusPlaceKey)}
            </div>
          </article>

          <section class="source-grid">
            ${sectionPanels.map((section) => renderSectionPanel(section, focusPlaceKey)).join("")}
          </section>
        </div>

        <aside class="atlas-side-column">
          ${renderSelectedSignal(selected)}

          <article class="panel panel--stream">
            <div class="panel-header">
              <div>
                <div class="micro-label">Live stream</div>
                <h3>${lensByKey(state.lens).label} stream</h3>
              </div>
              <p>${feed.length} items are visible in this read, with place, source, and local context carried through.</p>
            </div>
            <div class="stream-list">
              ${
                feed.length
                  ? feed.map((item) => renderStreamItem(item, selected, focusPlaceKey)).join("")
                  : `<div class="empty-state">Nothing matches this view. Reset filters to bring items back.</div>`
              }
            </div>
          </article>

          <article class="panel panel--field">
            <div class="panel-header">
              <div>
                <div class="micro-label">Source mix</div>
                <h3>Publications and source types</h3>
              </div>
              <p>These counts update directly from the live feed.</p>
            </div>

            <div class="field-grid">
              <section>
                <div class="micro-label">Source types</div>
                <div class="row-bar-list">${renderRowBars(familyRows)}</div>
              </section>
              <section>
                <div class="micro-label">Publications</div>
                <div class="row-bar-list">${renderRowBars(sourceRows)}</div>
              </section>
            </div>

            <div class="field-notes">
              ${familyRows
                .map(
                  (row) => `
                    <article>
                      <span>${row.label}</span>
                      <p>${SOURCE_NOTES[row.value] || "Local source material is being normalized into the same feed."}</p>
                    </article>
                  `
                )
                .join("")}
            </div>
          </article>
        </aside>
      </main>

      ${renderFiltersPanel(feed, focusPlaceKey, hasPinnedPlace)}
    </div>
  `;

  applyMapTransform();
}

render();
