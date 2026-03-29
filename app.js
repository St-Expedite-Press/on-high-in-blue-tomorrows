import { concepts, mockData } from "./concepts.js";

const params = new URLSearchParams(window.location.search);

const state = {
  activeId: params.get("concept") || concepts[0].id,
  compare: params.get("compare") === "1",
};

const root = document.getElementById("app");

root.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-concept]");
  if (!trigger) {
    return;
  }
  state.activeId = trigger.dataset.concept;
  state.compare = false;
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
  const nextUrl = `${window.location.pathname}?${next.toString()}`;
  window.history.replaceState({}, "", nextUrl);
}

function activeConcept() {
  return concepts.find((concept) => concept.id === state.activeId) ?? concepts[0];
}

function themeVars(palette) {
  return Object.entries(palette)
    .map(([key, value]) => `--${key}:${value}`)
    .join(";");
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
            ${mockData.stats.map(renderStat).join("")}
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
          <div class="mini-map">${renderLocalFieldMap()}</div>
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
  return `
    <div class="layout-atlas">
      <section class="hero-grid">
        <article class="surface surface--hero">
          <div class="studio-micro">Home field / ${mockData.profile.city}</div>
          <h3>${mockData.profile.name} in ${mockData.profile.neighborhood}</h3>
          <p>${mockData.profile.twinSummary}</p>
          <div class="status-panel">
            <strong>${mockData.profile.status}</strong>
          </div>
          <div class="entity-chip-row entity-chip-row--wrap">
            ${mockData.subjectProfile.inferredInterests.map((item) => `<span>${item}</span>`).join("")}
          </div>
        </article>
        <article class="surface surface--map">
          <div class="graphic-frame">
            <div class="studio-micro">Home field map / Bywater to CBD</div>
            ${renderLocalFieldMap()}
          </div>
        </article>
      </section>

      <section class="split-grid">
        <article class="surface">
          <div class="studio-micro">Local pressure radius</div>
          <div class="signal-panel-grid">
            ${mockData.localRadius
              .map(
                (item) => `
                  <div class="signal-panel">
                    <strong>${item.title}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
        <article class="surface">
          <div class="studio-micro">Route and live conditions</div>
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
          <ul class="plain-list">
            ${mockData.routeIntelligence.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </article>
      </section>

      <section class="split-grid">
        <article class="surface">
          <div class="studio-micro">Tonight in range</div>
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
        <article class="surface">
          <div class="studio-micro">Social weather</div>
          <div class="perspective-strip">
            ${mockData.socialWeather
              .map(
                (item) => `
                  <div class="perspective-card">
                    <strong>${item.label}</strong>
                    <p>${item.note}</p>
                  </div>
                `
              )
              .join("")}
          </div>
          <div class="studio-rule"></div>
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
        </article>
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
                      <em>${mockData.dayDelta[index] ?? mockData.profile.status}</em>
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

function renderLocalFieldMap() {
  return `
    <svg class="graphic graphic--map" viewBox="0 0 640 320" role="img" aria-label="New Orleans local field map">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" stroke-width="0.35" opacity="0.2"></path>
        </pattern>
      </defs>
      <rect width="640" height="320" fill="url(#grid)"></rect>
      <g class="graphic__zone">
        <rect x="42" y="194" width="122" height="78"></rect>
        <rect x="156" y="94" width="112" height="64"></rect>
        <rect x="188" y="154" width="114" height="62"></rect>
        <rect x="360" y="82" width="130" height="74"></rect>
        <rect x="446" y="168" width="118" height="74"></rect>
      </g>
      <g class="graphic__arc">
        <path d="M84 222 C150 214 160 198 216 184"></path>
        <path d="M216 184 C280 158 338 126 418 116"></path>
        <path d="M216 184 C254 160 258 146 262 134"></path>
        <path d="M262 134 C328 146 412 168 500 196"></path>
        <path d="M178 120 C204 118 226 122 262 134"></path>
      </g>
      <g class="graphic__point">
        ${mockData.placeNodes
          .map(
            (node) => `
              <g transform="translate(${node.x} ${node.y})">
                <circle r="4"></circle>
                <circle r="${node.kind === "anchor" ? 22 : 16}"></circle>
                <text x="9" y="-8">${node.label}</text>
                <text x="9" y="10">${node.note}</text>
              </g>
            `
          )
          .join("")}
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
