import { concepts, mockData } from "./concepts.js";
import { atlasBuild, atlasFeed, atlasMap } from "./signal-atlas-data.js";

const ATLAS_FILTER_GROUPS = [
  {
    key: "atlasCategory",
    field: "category",
    label: "Category",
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
    key: "atlasWindow",
    field: "window",
    label: "Timeline",
    options: ["all", "live", "72h", "week", "archive"],
    labels: {
      all: "All",
      live: "Live",
      "72h": "72h",
      week: "Week",
      archive: "Archive",
    },
  },
  {
    key: "atlasFamily",
    field: "sourceFamily",
    label: "Sources",
    options: ["all", "livewire", "substack", "newsroom", "magazine"],
    labels: {
      all: "All",
      livewire: "Livewire",
      substack: "Substack",
      newsroom: "Newsroom",
      magazine: "Magazine",
    },
  },
];

const CULTURE_CATEGORIES = new Set(["music", "nightlife", "neighborhood", "food"]);
const ATLAS_BUILD_TIME = new Date(atlasBuild.generatedAt);
const ATLAS_DAY_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const ATLAS_CLOCK_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  hour: "numeric",
  minute: "2-digit",
});

const params = new URLSearchParams(window.location.search);

const state = {
  activeId: params.get("concept") || concepts[0].id,
  compare: params.get("compare") === "1",
  atlasCategory: readAtlasParam("atlasCategory"),
  atlasWindow: readAtlasParam("atlasWindow"),
  atlasFamily: readAtlasParam("atlasFamily"),
};

const root = document.getElementById("app");
let atlasSvgIds = 0;

root.addEventListener("click", (event) => {
  const conceptTrigger = event.target.closest("[data-concept]");
  if (conceptTrigger) {
    state.activeId = conceptTrigger.dataset.concept;
    state.compare = false;
    syncUrl();
    render();
    return;
  }

  const atlasTrigger = event.target.closest("[data-atlas-filter]");
  if (!atlasTrigger) {
    return;
  }

  const nextKey = atlasTrigger.dataset.atlasFilter;
  const nextValue = atlasTrigger.dataset.value;
  if (!(nextKey in state) || state[nextKey] === nextValue) {
    return;
  }

  state[nextKey] = nextValue;
  syncUrl();
  render();
});

root.addEventListener("change", (event) => {
  if (event.target.id !== "compare-toggle") {
    return;
  }
  state.compare = event.target.checked;
  syncUrl();
  render();
});

function syncUrl() {
  const next = new URLSearchParams();
  next.set("concept", state.activeId);
  if (state.compare) {
    next.set("compare", "1");
  }
  ATLAS_FILTER_GROUPS.forEach((group) => {
    if (state[group.key] !== "all") {
      next.set(group.key, state[group.key]);
    }
  });
  const nextUrl = `${window.location.pathname}?${next.toString()}`;
  window.history.replaceState({}, "", nextUrl);
}

function activeConcept() {
  return concepts.find((concept) => concept.id === state.activeId) || concepts[0];
}

function themeVars(palette) {
  return Object.entries(palette)
    .reduce((rules, [key, value]) => {
      const kebabKey = key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      rules.push(`--${key}:${value}`);
      if (kebabKey !== key) {
        rules.push(`--${kebabKey}:${value}`);
      }
      return rules;
    }, [])
    .join(";");
}

function readAtlasParam(key) {
  const value = params.get(key);
  const group = ATLAS_FILTER_GROUPS.find((item) => item.key === key);
  return group && group.options.includes(value) ? value : "all";
}

function nextAtlasSvgId(prefix) {
  atlasSvgIds += 1;
  return `${prefix}-${atlasSvgIds}`;
}

function getStudioStats() {
  return [
    { label: "Atlas inputs", value: String(atlasBuild.inputCount) },
    { label: "Publications", value: String(atlasBuild.publicationCount) },
    { label: "Source families", value: String(atlasBuild.familyCount) },
    { label: "Culture weight", value: `${atlasBuild.cultureShare}%` },
  ];
}

function matchesAtlasFilters(item, overrides = {}) {
  const filters = {
    atlasCategory: Object.prototype.hasOwnProperty.call(overrides, "atlasCategory") ? overrides.atlasCategory : state.atlasCategory,
    atlasWindow: Object.prototype.hasOwnProperty.call(overrides, "atlasWindow") ? overrides.atlasWindow : state.atlasWindow,
    atlasFamily: Object.prototype.hasOwnProperty.call(overrides, "atlasFamily") ? overrides.atlasFamily : state.atlasFamily,
  };

  if (filters.atlasCategory !== "all" && item.category !== filters.atlasCategory) {
    return false;
  }

  if (filters.atlasWindow !== "all" && item.window !== filters.atlasWindow) {
    return false;
  }

  if (filters.atlasFamily !== "all" && item.sourceFamily !== filters.atlasFamily) {
    return false;
  }

  return true;
}

function getAtlasFeed(overrides = {}) {
  return atlasFeed
    .filter((item) => matchesAtlasFilters(item, overrides))
    .sort((left, right) => {
      if (right.priority !== left.priority) {
        return right.priority - left.priority;
      }
      return new Date(right.publishedAt) - new Date(left.publishedAt);
    });
}

function getAtlasScopedFeed(excludedKey) {
  return getAtlasFeed({ [excludedKey]: "all" });
}

function getAtlasRows(items, field, labels = {}) {
  const counts = new Map();
  items.forEach((item) => {
    const value = item[field];
    counts.set(value, (counts.get(value) || 0) + 1);
  });

  return [...counts.entries()]
    .map(([value, count]) => ({
      value,
      count,
      label: labels[value] || value,
    }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));
}

function getAtlasOptionCount(group, value) {
  const scopedFeed = getAtlasScopedFeed(group.key);
  if (value === "all") {
    return scopedFeed.length;
  }
  return scopedFeed.filter((item) => item[group.field] === value).length;
}

function atlasCultureShare(items) {
  if (!items.length) {
    return 0;
  }

  const localCultureCount = items.filter((item) => CULTURE_CATEGORIES.has(item.category)).length;
  return Math.round((localCultureCount / items.length) * 100);
}

function atlasSliceLabel() {
  const activeFilters = ATLAS_FILTER_GROUPS.map((group) => group.labels[state[group.key]]).filter((label) => label !== "All");
  return activeFilters.length ? activeFilters.join(" / ") : "All local inputs";
}

function formatAtlasWhen(dateString) {
  const time = new Date(dateString);
  const deltaMinutes = Math.round((ATLAS_BUILD_TIME - time) / 60000);

  if (deltaMinutes < -1) {
    const futureMinutes = Math.abs(deltaMinutes);
    if (futureMinutes < 60) {
      return `in ${futureMinutes}m`;
    }
    return `in ${Math.round(futureMinutes / 60)}h`;
  }

  if (deltaMinutes < 60) {
    return `${Math.max(deltaMinutes, 0)}m ago`;
  }

  if (deltaMinutes < 24 * 60) {
    return `${Math.round(deltaMinutes / 60)}h ago`;
  }

  if (deltaMinutes < 7 * 24 * 60) {
    return `${Math.round(deltaMinutes / (24 * 60))}d ago`;
  }

  return ATLAS_DAY_FORMAT.format(time);
}

function formatAtlasClock(dateString) {
  return ATLAS_CLOCK_FORMAT.format(new Date(dateString));
}

function atlasStateLabel(value) {
  return {
    live: "Live",
    fresh: "Fresh",
    tracked: "Tracked",
    stale: "Archive",
  }[value] || value;
}

function renderAtlasCountList(rows) {
  if (!rows.length) {
    return `<div class="atlas-empty">No signals in this slice.</div>`;
  }

  const maxCount = rows[0].count;
  return `
    <div class="atlas-count-list">
      ${rows
        .map(
          (row) => `
            <div class="atlas-count-row">
              <div class="atlas-count-row__meta">
                <strong>${row.label}</strong>
                <span>${row.count}</span>
              </div>
              <div class="atlas-count-row__bar">
                <i style="width:${(row.count / maxCount) * 100}%"></i>
              </div>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderAtlasFilterGroup(group) {
  return `
    <div class="atlas-filter-group">
      <span>${group.label}</span>
      <div class="atlas-chip-row">
        ${group.options
          .map((value) => {
            const count = getAtlasOptionCount(group, value);
            const active = state[group.key] === value;
            return `
              <button
                class="atlas-chip ${active ? "is-active" : ""}"
                data-atlas-filter="${group.key}"
                data-value="${value}"
                type="button"
                ${!active && count === 0 ? "disabled" : ""}
              >
                <span>${group.labels[value]}</span>
                <strong>${count}</strong>
              </button>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderAtlasSummaryCard(label, value, note) {
  return `
    <article class="surface atlas-summary-card">
      <div class="studio-micro">${label}</div>
      <strong>${value}</strong>
      <p>${note}</p>
    </article>
  `;
}

function renderAtlasFeedItem(item) {
  return `
    <article class="atlas-feed-item">
      <div class="atlas-feed-meta">
        <div class="atlas-feed-tags">
          <span class="atlas-badge atlas-badge--${item.state}">${atlasStateLabel(item.state)}</span>
          <span class="atlas-badge">${item.place}</span>
          <span class="atlas-badge">${item.sourceFamily}</span>
          <span class="atlas-badge">${item.category}</span>
        </div>
        <time datetime="${item.publishedAt}">${formatAtlasWhen(item.publishedAt)}</time>
      </div>
      <h4>
        <a href="${item.url}" target="_blank" rel="noreferrer">${item.title}</a>
      </h4>
      <p>${item.summary}</p>
      <div class="atlas-feed-footer">
        <span>${item.source}</span>
        <span>${formatAtlasClock(item.publishedAt)} / confidence ${item.confidence}</span>
      </div>
      <p class="atlas-feed-why">${item.whyLocal}</p>
    </article>
  `;
}

function render() {
  const concept = activeConcept();
  root.innerHTML = `
    <div class="studio-shell" style="${themeVars(concept.palette)}">
      <header class="studio-header">
        <div class="studio-header__copy">
          <div class="studio-micro">Ellie / concept studio</div>
          <h1>Modernist systems for a location-aware personal intelligence product.</h1>
          <p>${mockData.overview}</p>
          <div class="studio-dna">
            ${mockData.researchDNA.map((item) => `<span>${item}</span>`).join("")}
          </div>
        </div>
        <div class="studio-header__meta">
          <label class="switch">
            <span>Focused</span>
            <input id="compare-toggle" type="checkbox" ${state.compare ? "checked" : ""}>
            <span class="switch__track"><span class="switch__thumb"></span></span>
            <span>Compare all</span>
          </label>
          <div class="stats-grid">
            ${getStudioStats().map(renderStat).join("")}
          </div>
        </div>
      </header>

      <div class="studio-body">
        <aside class="rail">
          <div class="rail-card">
            <div class="studio-micro">Concept family</div>
            <div class="concept-list">
              ${concepts.map((item) => renderConceptButton(item, concept.id)).join("")}
            </div>
          </div>

          <div class="rail-card">
            <div class="studio-micro">Subject model</div>
            <div class="profile-rail">
              <strong>${mockData.profile.name}</strong>
              <span>${mockData.profile.neighborhood}, ${mockData.profile.city}</span>
              <p>${mockData.profile.status}</p>
            </div>
            <div class="entity-chip-row entity-chip-row--wrap">
              ${mockData.subjectProfile.declaredInterests.map((item) => `<span>${item}</span>`).join("")}
            </div>
            <p class="rail-note">${mockData.subjectProfile.currentMode}</p>
          </div>

          <div class="rail-card">
            <div class="studio-micro">Active palette</div>
            <div class="palette-strip">
              ${renderSwatches(concept)}
            </div>
            <p class="rail-note"><strong>${concept.name}.</strong> ${concept.rationale}</p>
          </div>
        </aside>

        <main class="stage-wrap">
          ${state.compare ? renderCompareWall() : renderFocusedStage(concept)}
        </main>
      </div>
    </div>
  `;
}

function renderStat(item) {
  return `
    <article class="stat-card">
      <span>${item.label}</span>
      <strong>${item.value}</strong>
    </article>
  `;
}

function renderConceptButton(item, activeId) {
  return `
    <button
      class="concept-button ${item.id === activeId ? "is-active" : ""}"
      data-concept="${item.id}"
      type="button"
      style="${themeVars(item.palette)}"
    >
      <div class="concept-button__top">
        <span class="concept-button__mode">${item.mode}</span>
        <span class="concept-button__swatches">${renderSwatches(item)}</span>
      </div>
      <strong>${item.name}</strong>
      <span class="concept-button__tagline">${item.tagline}</span>
    </button>
  `;
}

function renderFocusedStage(concept) {
  return `
    <section class="stage ${concept.themeClass}" style="${themeVars(concept.palette)}">
      <div class="stage-header">
        <div>
          <div class="studio-micro">${concept.mode}</div>
          <h2>${concept.name}</h2>
        </div>
        <div class="stage-meta">
          <span>${concept.description}</span>
          <span>${concept.typography}</span>
        </div>
      </div>
      ${renderStageLayout(concept)}
    </section>
  `;
}

function renderCompareWall() {
  return `
    <section class="compare-wall">
      ${concepts
        .map(
          (concept) => `
            <article class="compare-card ${concept.themeClass}" style="${themeVars(concept.palette)}">
              <div class="compare-card__head">
                <div>
                  <div class="studio-micro">${concept.mode}</div>
                  <h2>${concept.name}</h2>
                </div>
                <button data-concept="${concept.id}" type="button">Focus</button>
              </div>
              <p>${concept.description}</p>
              <div class="compare-card__preview">
                ${renderPreview(concept)}
              </div>
              <p class="compare-card__rationale">${concept.rationale}</p>
            </article>
          `
        )
        .join("")}
    </section>
  `;
}

function renderStageLayout(concept) {
  switch (concept.id) {
    case "signal-atlas":
      return renderAtlas();
    case "brass-ledger":
      return renderLedger();
    case "quiet-ministry":
      return renderMinistry();
    case "vector-chamber":
      return renderChamber();
    case "oxide-archive":
      return renderArchive();
    default:
      return "";
  }
}

function renderPreview(concept) {
  switch (concept.id) {
    case "signal-atlas":
      return `
        <div class="mini-grid mini-grid--atlas">
          <div class="mini-map">${renderLocalFieldMap({ compact: true, feed: atlasFeed })}</div>
          <div class="mini-atlas-row">
            <span></span><span></span><span></span>
          </div>
        </div>
      `;
    case "brass-ledger":
      return `
        <div class="mini-grid mini-grid--ledger">
          <div class="mini-ledger-rule"></div>
          <div class="mini-ledger-columns">
            <span></span><span></span>
          </div>
        </div>
      `;
    case "quiet-ministry":
      return `
        <div class="mini-grid mini-grid--ministry">
          <span></span><span class="wide"></span><span></span>
        </div>
      `;
    case "vector-chamber":
      return `
        <div class="mini-grid mini-grid--chamber">
          <div class="mini-matrix">
            ${new Array(12).fill("<span></span>").join("")}
          </div>
        </div>
      `;
    case "oxide-archive":
      return `
        <div class="mini-grid mini-grid--archive">
          <div class="mini-stamp"></div>
          <div class="mini-ledger-columns">
            <span></span><span></span>
          </div>
        </div>
      `;
    default:
      return "";
  }
}

function renderAtlas() {
  const filteredFeed = getAtlasFeed();
  const topPlace = getAtlasRows(filteredFeed, "place")[0];
  const topSource = getAtlasRows(filteredFeed, "source")[0];
  const familyRows = getAtlasRows(filteredFeed, "sourceFamily", ATLAS_FILTER_GROUPS[2].labels);
  const sourceRows = getAtlasRows(filteredFeed, "source").slice(0, 6);
  const placeRows = getAtlasRows(filteredFeed, "place").slice(0, 5);
  const timelineRows = getAtlasRows(filteredFeed, "window", ATLAS_FILTER_GROUPS[1].labels);
  const liveCount = filteredFeed.filter((item) => item.state === "live").length;
  const cultureShare = atlasCultureShare(filteredFeed);
  const fieldNarrative = filteredFeed.length
    ? `${cultureShare}% of this slice is local culture, food, nightlife, or neighborhood texture. ${
        topPlace ? `${topPlace.label} is carrying the hottest local pressure.` : "The geography is evenly distributed."
      } ${topSource ? `${topSource.label} is the lead publication in this cut.` : ""}`
    : "The current filter combination strips the field down to zero items. Open one dimension back up and the local map will repopulate immediately.";

  return `
    <div class="layout-atlas">
      <section class="atlas-summary-grid">
        <article class="surface surface--hero atlas-brief">
          <div class="studio-micro">Signal Atlas / Orleans Parish</div>
          <h3>${mockData.profile.name} / New Orleans local feed</h3>
          <p>${fieldNarrative}</p>
          <div class="status-panel">
            <strong>${filteredFeed.length} items active in the current slice.</strong>
          </div>
          <div class="entity-chip-row entity-chip-row--wrap">
            <span>${liveCount} live right now</span>
            <span>${new Set(filteredFeed.map((item) => item.source)).size} publications</span>
            <span>${atlasSliceLabel()}</span>
            <span>Updated ${formatAtlasClock(atlasBuild.generatedAt)}</span>
          </div>
        </article>
        ${renderAtlasSummaryCard(
          "Culture bias",
          `${cultureShare}%`,
          "Signal Atlas is intentionally weighting neighborhood culture above national abstraction."
        )}
        ${renderAtlasSummaryCard(
          "Top pressure zone",
          topPlace ? topPlace.label : "No signal",
          topPlace ? `${topPlace.count} items are landing here.` : "Try widening category, timeline, or source filters."
        )}
        ${renderAtlasSummaryCard(
          "Lead publication",
          topSource ? topSource.label : "No source",
          topSource ? `${topSource.count} items in the current slice.` : "No source survives the current filter stack."
        )}
      </section>

      <section class="atlas-body">
        <article class="surface surface--map atlas-map-panel">
          <div class="graphic-frame">
            <div class="studio-micro">Map panel / Orleans Parish census faces</div>
            ${renderLocalFieldMap({ feed: filteredFeed })}
            <div class="atlas-map-caption">
              <span>Source geometry: <a href="${atlasBuild.mapSource}" target="_blank" rel="noreferrer">TIGER/Line Orleans Parish faces</a></span>
              <span>${atlasMap.paths.length} polygons / ${filteredFeed.length} visible inputs</span>
            </div>
          </div>
        </article>

        <article class="surface atlas-feed-panel">
          <div class="studio-micro">Feed controls / dynamic categories, timelines, and source families</div>
          <div class="atlas-toolbar">
            ${ATLAS_FILTER_GROUPS.map(renderAtlasFilterGroup).join("")}
          </div>
          <div class="atlas-feed-head">
            <div>
              <div class="studio-micro">Current slice</div>
              <h3>${atlasSliceLabel()}</h3>
            </div>
            <div class="atlas-summary-inline">
              <span>${filteredFeed.length} items</span>
              <span>${liveCount} live</span>
              <span>${new Set(filteredFeed.map((item) => item.sourceFamily)).size} families</span>
            </div>
          </div>
          <div class="atlas-feed">
            ${filteredFeed.length
              ? filteredFeed.map(renderAtlasFeedItem).join("")
              : `<div class="atlas-empty">No signals remain in this slice. Reset one filter group to repopulate the Atlas.</div>`}
          </div>
        </article>

        <aside class="atlas-side">
          <article class="surface atlas-side-panel">
            <div class="studio-micro">Source families</div>
            ${renderAtlasCountList(familyRows)}
          </article>
          <article class="surface atlas-side-panel">
            <div class="studio-micro">Publications</div>
            ${renderAtlasCountList(sourceRows)}
          </article>
          <article class="surface atlas-side-panel">
            <div class="studio-micro">Neighborhood pressure</div>
            ${renderAtlasCountList(placeRows)}
            <div class="studio-rule"></div>
            <div class="studio-micro">Timeline mix</div>
            ${renderAtlasCountList(timelineRows)}
          </article>
        </aside>
      </section>
    </div>
  `;
}

function renderLedger() {
  return `
    <div class="layout-ledger">
      <section class="ledger-mast">
        <article class="surface surface--paper">
          <div class="edition-line">
            <span>New Orleans personal edition</span>
            <span>03.28.2026 / Saturday</span>
          </div>
          <h3>${mockData.profile.name} / late local edition</h3>
          <p>${mockData.dayDelta[0]}</p>
          <div class="studio-rule"></div>
          <div class="ledger-stack">
            ${mockData.dayDelta
              .slice(1)
              .map(
                (item, index) => `
                  <div class="ledger-item">
                    <strong>${index === 0 ? "Corridor shift" : "Discourse shift"}</strong>
                    <p>${item}</p>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--paper">
          <div class="studio-micro">Declared vs inferred</div>
          <div class="dual-list">
            <div>
              <strong>Declared</strong>
              <ul class="plain-list">
                ${mockData.subjectProfile.declaredInterests.map((item) => `<li>${item}</li>`).join("")}
              </ul>
            </div>
            <div>
              <strong>Inferred</strong>
              <ul class="plain-list">
                ${mockData.subjectProfile.inferredInterests.map((item) => `<li>${item}</li>`).join("")}
              </ul>
            </div>
          </div>
        </article>
      </section>

      <section class="ledger-columns">
        <article class="surface surface--paper">
          <div class="studio-micro">Front page</div>
          <div class="ledger-stack">
            ${mockData.localEvents
              .map(
                (item, index) => `
                  <div class="ledger-item">
                    <strong>${item.title}</strong>
                    <p>${item.note}</p>
                    <div class="source-line">
                      <span>Why it made the edition</span>
                      <em>${mockData.dayDelta[index] || mockData.profile.status}</em>
                    </div>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--paper">
          <div class="studio-micro">Influence print</div>
          ${renderSourceConstellation()}
          <div class="studio-rule"></div>
          <div class="studio-micro">Daypart windows</div>
          <div class="timeline-tape">
            ${mockData.daypartWindows
              .map(
                (item) => `
                  <div>
                    <strong>${item.label}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
          <div class="studio-rule"></div>
          <div class="studio-micro">Actors shaping the edition</div>
          <div class="perspective-strip">
            ${mockData.communityActors
              .map(
                (item) => `
                  <div class="perspective-card">
                    <strong>${item.name}</strong>
                    <p>${item.note}</p>
                    <div class="source-line">
                      <span>${item.role}</span>
                      <em>${mockData.profile.city}</em>
                    </div>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
      </section>
    </div>
  `;
}

function renderMinistry() {
  return `
    <div class="layout-ministry">
      <section class="ministry-grid">
        <article class="surface surface--ghost">
          <div class="studio-micro">Current mode</div>
          <h3>${mockData.subjectProfile.currentMode}</h3>
          <ul class="plain-list">
            ${mockData.subjectProfile.declaredInterests.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
        <article class="surface surface--slab">
          <div class="studio-micro">Quiet briefing / ${mockData.profile.neighborhood}</div>
          <h3>Keep the day local and decisive.</h3>
          <p>${mockData.dayDelta[0]}</p>
          <ul class="plain-list">
            ${mockData.dayDelta.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
        <article class="surface surface--ghost">
          <div class="studio-micro">Decision board</div>
          ${mockData.decisionBoard
            .map(
              (item) => `
                <div class="quiet-link">
                  <strong>${item.title}</strong>
                  <span>${item.trigger}</span>
                  <div class="source-line">
                    <span>${item.confidence}/100</span>
                    <em>${item.consequence}</em>
                  </div>
                </div>
              `
            )
            .join("")}
        </article>
      </section>

      <section class="split-grid">
        <article class="surface surface--ghost">
          <div class="studio-micro">Social weather</div>
          ${mockData.socialWeather
            .map(
              (item) => `
                <div class="quiet-link">
                  <strong>${item.label}</strong>
                  <span>${item.note}</span>
                </div>
              `
            )
            .join("")}
          <div class="studio-rule"></div>
          <div class="studio-micro">Tonight if energy remains</div>
          <div class="perspective-strip">
            ${mockData.localEvents
              .map(
                (item) => `
                  <div class="perspective-card">
                    <strong>${item.title}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--ghost">
          <div class="studio-micro">Local systems status</div>
          <div class="region-strip region-strip--dense">
            ${mockData.localSignals
              .map(
                (item) => `
                  <div>
                    <strong>${item.label}</strong>
                    <span>${item.value}</span>
                    <em>live</em>
                  </div>
                `
              )
              .join("")}
          </div>
          <div class="studio-rule"></div>
          <div class="studio-micro">Operating windows</div>
          <div class="timeline-tape">
            ${mockData.daypartWindows
              .map(
                (item) => `
                  <div>
                    <strong>${item.label}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
          <div class="studio-rule"></div>
          <div class="studio-micro">Institutional background</div>
          <ul class="plain-list">
            ${mockData.institutions.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
      </section>
    </div>
  `;
}

function renderChamber() {
  return `
    <div class="layout-chamber">
      <section class="split-grid split-grid--chamber">
        <article class="surface surface--lab">
          <div class="studio-micro">Claim register</div>
          <div class="claim-grid">
            ${mockData.twinModel
              .map(
                (item) => `
                  <article class="claim-card">
                    <div class="claim-card__top">
                      <strong>${item.claim}</strong>
                      <span>${item.confidence}/100</span>
                    </div>
                    <p>${item.basis}</p>
                    <div class="source-line">
                      <span>Failure mode</span>
                      <em>${item.risk}</em>
                    </div>
                  </article>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--lab">
          <div class="studio-micro">Source family states</div>
          <div class="perspective-strip">
            ${mockData.sourceFamilies
              .map(
                (item) => `
                  <div class="perspective-card">
                    <strong>${item.family}</strong>
                    <p>${item.note}</p>
                    <div class="source-line">
                      <span>${item.confidence}</span>
                      <em>${item.state}</em>
                    </div>
                  </div>
                `
              )
              .join("")}
          </div>
          <div class="studio-rule"></div>
          <div class="studio-micro">Confidence vocabulary</div>
          <div class="entity-chip-row">
            ${mockData.confidenceStates.map((item) => `<span>${item}</span>`).join("")}
          </div>
        </article>
      </section>

      <section class="split-grid">
        <article class="surface surface--lab">
          <div class="studio-micro">Causal geometry</div>
          ${renderFlowMap()}
          <div class="studio-rule"></div>
          <div class="studio-micro">Event genealogy</div>
          ${renderGenealogy()}
        </article>
        <article class="surface surface--lab">
          <div class="studio-micro">Provenance chain</div>
          <ul class="plain-list">
            ${mockData.provenanceLog.map((item) => `<li>${item}</li>`).join("")}
          </ul>
          <div class="studio-rule"></div>
          <div class="studio-micro">Model drift</div>
          <ul class="plain-list">
            ${mockData.twinDrift.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
      </section>
    </div>
  `;
}

function renderArchive() {
  return `
    <div class="layout-archive">
      <section class="archive-grid">
        <article class="surface surface--paper">
          <div class="studio-micro">Catalog record</div>
          <div class="archive-record">
            ${mockData.archiveRecord
              .map(
                (item) => `
                  <div>
                    <strong>${item.label}</strong>
                    <span>${item.value}</span>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--paper">
          <div class="studio-micro">Chronology</div>
          <div class="archive-chronology">
            ${mockData.chronology
              .map(
                (item) => `
                  <div>
                    <strong>${item.date}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--paper">
          <div class="studio-micro">Source index</div>
          <ul class="plain-list">
            ${mockData.sourceIndex.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
      </section>

      <section class="split-grid">
        <article class="surface surface--paper archive-hero">
          <div class="archive-stamp">Dossier 042 / ${mockData.profile.name}</div>
          <h3>Long memory for one local life.</h3>
          <p>${mockData.profile.twinSummary}</p>
          <div class="studio-rule"></div>
          <div class="studio-micro">Memory threads</div>
          <div class="perspective-strip">
            ${mockData.memoryThreads
              .map(
                (item) => `
                  <div class="perspective-card">
                    <strong>${item.title}</strong>
                    <p>${item.note}</p>
                    <div class="source-line">
                      <span>${item.lastSeen}</span>
                      <em>memory</em>
                    </div>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface surface--paper">
          <div class="studio-micro">Recurring places</div>
          <div class="perspective-strip">
            ${mockData.recurringPlaces
              .map(
                (item) => `
                  <div class="perspective-card">
                    <strong>${item.name}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
          <div class="studio-rule"></div>
          <div class="studio-micro">Archive loops</div>
          <ul class="plain-list">
            ${mockData.archiveLoops.map((item) => `<li>${item}</li>`).join("")}
          </ul>
          <div class="studio-rule"></div>
          <div class="studio-micro">Provenance slips</div>
          <ul class="plain-list">
            ${mockData.provenanceSlips.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
      </section>
    </div>
  `;
}

function renderLocalFieldMap(options = {}) {
  const { compact = false, feed = atlasFeed } = options;
  const markerCounts = new Map();
  feed.forEach((item) => {
    markerCounts.set(item.placeKey, (markerCounts.get(item.placeKey) || 0) + 1);
  });

  const markerEntries = Object.entries(atlasMap.markers);
  const markerBounds = markerEntries.reduce(
    (bounds, entry) => {
      const marker = entry[1];
      return {
        minX: Math.min(bounds.minX, marker.x),
        maxX: Math.max(bounds.maxX, marker.x),
        minY: Math.min(bounds.minY, marker.y),
        maxY: Math.max(bounds.maxY, marker.y),
      };
    },
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
  );
  const mapPadding = compact ? 52 : 62;
  const mapViewBox = `${markerBounds.minX - mapPadding} ${markerBounds.minY - mapPadding} ${markerBounds.maxX - markerBounds.minX + mapPadding * 2} ${markerBounds.maxY - markerBounds.minY + mapPadding * 2}`;
  const gridId = nextAtlasSvgId("atlas-grid");
  const arcRows = compact
    ? []
    : [...markerCounts.entries()]
        .filter(([placeKey, count]) => placeKey !== "bywater" && count > 0 && atlasMap.markers[placeKey])
        .sort((left, right) => right[1] - left[1])
        .slice(0, 4);
  const routeMarkup = arcRows
    .map((entry, index) => {
      const placeKey = entry[0];
      const origin = atlasMap.markers.bywater;
      const target = atlasMap.markers[placeKey];
      const controlX = (origin.x + target.x) / 2 + 24 + index * 10;
      const controlY = Math.min(origin.y, target.y) - 60 - index * 12;
      return `<path d="M${origin.x} ${origin.y} Q${controlX} ${controlY} ${target.x} ${target.y}"></path>`;
    })
    .join("");
  const markerMarkup = markerEntries
    .map((entry) => {
      const key = entry[0];
      const marker = entry[1];
      const count = markerCounts.get(key) || 0;
      const ringRadius = compact ? 10 + count * 1.2 : 14 + count * 2.4;
      const markerClass = count ? "is-active" : "is-idle";
      const badgeMarkup = count
        ? `<circle class="atlas-map__marker-badge" cx="16" cy="-15" r="${compact ? 8 : 10}"></circle><text class="atlas-map__marker-count" x="16" y="-11">${count}</text>`
        : "";

      return `<g class="atlas-map__marker ${markerClass}" transform="translate(${marker.x} ${marker.y})"><circle class="atlas-map__marker-ring" r="${ringRadius}"></circle><circle class="atlas-map__marker-core" r="${compact ? 3.8 : 5}"></circle>${badgeMarkup}</g>`;
    })
    .join("");

  return `
    <svg
      class="graphic graphic--map graphic--atlas-parish ${compact ? "is-compact" : ""}"
      viewBox="${mapViewBox}"
      role="img"
      aria-label="New Orleans local field map"
    >
      <defs>
        <pattern id="${gridId}" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" stroke-width="0.45" opacity="0.18"></path>
        </pattern>
      </defs>
      <rect width="680" height="760" fill="url(#${gridId})"></rect>
      <g class="atlas-map__field">
        ${atlasMap.paths.map((path) => `<path d="${path}"></path>`).join("")}
      </g>
      <g class="atlas-map__routes">
        ${routeMarkup}
      </g>
      <g class="atlas-map__markers">
        ${markerMarkup}
      </g>
    </svg>
  `;
}

function renderFlowMap() {
  return `
    <svg class="graphic graphic--flow" viewBox="0 0 430 240" role="img" aria-label="Causal flow map">
      <defs>
        <marker id="arrow-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor"></path>
        </marker>
      </defs>
      ${mockData.flowLinks
        .map(
          (link) => `
            <path d="M${link.from[0]} ${link.from[1]} Q220 ${(link.from[1] + link.to[1]) / 2 - 20} ${link.to[0]} ${link.to[1]}" marker-end="url(#arrow-tip)"></path>
            <text x="${(link.from[0] + link.to[0]) / 2}" y="${(link.from[1] + link.to[1]) / 2 - 10}">${link.label}</text>
          `
        )
        .join("")}
      <circle cx="78" cy="58" r="16"></circle>
      <circle cx="218" cy="58" r="16"></circle>
      <circle cx="358" cy="98" r="16"></circle>
      <circle cx="78" cy="158" r="16"></circle>
      <circle cx="218" cy="158" r="16"></circle>
      <circle cx="358" cy="214" r="16"></circle>
    </svg>
  `;
}

function renderSourceConstellation() {
  return `
    <svg class="graphic graphic--constellation" viewBox="0 0 420 240" role="img" aria-label="Source constellation">
      ${mockData.constellation
        .map(
          (node) => `
            ${node.core ? "" : `<line x1="210" y1="122" x2="${node.x}" y2="${node.y}"></line>`}
          `
        )
        .join("")}
      ${mockData.constellation
        .map(
          (node) => `
            <circle cx="${node.x}" cy="${node.y}" r="${node.core ? 18 : 14}"></circle>
            <text x="${node.x - (node.core ? 16 : 24)}" y="${node.y + (node.core ? 4 : -18)}">${node.label}</text>
          `
        )
        .join("")}
    </svg>
  `;
}

function renderGenealogy() {
  return `
    <svg class="graphic graphic--genealogy" viewBox="0 0 430 210" role="img" aria-label="Event genealogy">
      <circle cx="70" cy="100" r="16"></circle>
      <text x="38" y="132">Transit lag</text>
      <line x1="86" y1="100" x2="190" y2="54"></line>
      <line x1="86" y1="100" x2="190" y2="100"></line>
      <line x1="86" y1="100" x2="190" y2="146"></line>
      <rect x="190" y="38" width="146" height="34"></rect>
      <rect x="190" y="84" width="146" height="34"></rect>
      <rect x="190" y="130" width="146" height="34"></rect>
      <text x="206" y="59">Early exit</text>
      <text x="206" y="105">Meeting relevance</text>
      <text x="206" y="151">Show detour</text>
    </svg>
  `;
}

function renderSwatches(concept) {
  const colors = [
    concept.palette.bg,
    concept.palette.panel,
    concept.palette.panelAlt,
    concept.palette.accent,
  ];
  return colors.map((color) => `<span class="swatch" style="background:${color};"></span>`).join("");
}

render();
