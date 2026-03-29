import {
  FILTER_GROUPS,
  HERO_LENSES,
  PLACE_CODES,
  REACTION_TYPES,
  SOURCE_NOTES,
} from "../schema/atlas-taxonomy.js";
import { reactionStateKey } from "./state.js";
import {
  cultureShare,
  currentSliceLabel,
  getFilterOptionCount,
  getFilteredFeed,
  groupByKey,
  labelForGroupValue,
  lensByKey,
  placeRows,
  rowsByField,
  selectedSignal,
  windowBucket,
} from "./filters.js";
import { focusPlaceLabel, linkedPlaceData, sectionData, signalTitle } from "./clusters.js";
import { renderMap } from "./map.js";

export function createRenderer({ root, state, atlasBuild, atlasFeed, atlasMap, applyMapTransform }) {
  const buildTime = new Date(atlasBuild.generatedAt);
  const relativeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const buildStampFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const longDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });

  function formatRelativeDate(dateString) {
    const target = new Date(dateString);
    const minutes = Math.round((target - buildTime) / 60000);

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
    return buildStampFormatter.format(buildTime);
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
      const eventBias =
        item.sourceFamily === "livewire" ||
        item.category === "music" ||
        item.category === "nightlife" ||
        item.category === "food"
          ? 4
          : 1;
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
            const count = getFilteredFeed({ feed: atlasFeed, state, overrides: { lens: lens.key } }).length;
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
          <p>${hasPinnedPlace ? `${focusPlaceLabel(focusPlaceKey, atlasMap)} is still pinned across the map and feed.` : `${focusPlaceLabel(focusPlaceKey, atlasMap)} is setting the pace right now. Narrow by time, topic, or source when you need a cleaner read.`}</p>
        </div>

        <div class="filters-grid">
          ${FILTER_GROUPS.map(
            (group) => `
              <section class="filter-group">
                <div class="micro-label">${group.label}</div>
                <div class="filter-group__options">
                  ${group.options
                    .map((option) => {
                      const count = getFilterOptionCount({ feed: atlasFeed, state, group, option });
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
          <span class="dock-pill">${currentSliceLabel(state)}</span>
          <span class="dock-pill">${nowCount} in Now</span>
          <span class="dock-pill">${laterCount} in Later</span>
          ${hasPinnedPlace ? `<button class="inline-action" data-clear-focus type="button">Clear ${focusPlaceLabel(focusPlaceKey, atlasMap)}</button>` : ""}
          <button class="inline-action" data-reset-filters type="button">Reset filters</button>
        </div>
      </section>
    `;
  }

  function renderLinkedPlace(items, focusPlaceKey) {
    const linked = linkedPlaceData({ items, focusPlaceKey, atlasMap });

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
    const feed = getFilteredFeed({ feed: atlasFeed, state });
    const selected = selectedSignal({ items: feed, state });
    const placePressureRows = placeRows({ items: feed, atlasMap });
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
    const sectionPanels = sectionData({ items: feed, lens: state.lens });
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
            ${renderMetricCard("Current view", currentSliceLabel(state), signalTitle({ items: feed, lens: state.lens, atlasMap }))}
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
                <p>${hasPinnedPlace ? `${focusPlaceLabel(focusPlaceKey, atlasMap)} is highlighted. Click another area or story to move the map.` : `${focusPlaceLabel(focusPlaceKey, atlasMap)} is leading this view. Click a story or a neighborhood to pin the map and feed together.`}</p>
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
                <div class="atlas-map-canvas">${renderMap({ items: feed, focusPlaceKey, atlasMap })}</div>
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

  return { render };
}
