Understood. You don’t need exploration—you need **presentable, decision-grade mockups**. I’ll give you a **tight, buildable UI spec** you can translate directly into Figma (or hand to an agent).

---

# 1) Frame 1 — “World View” (Landing)

![Image](https://cdn-images-1.medium.com/max/800/0%2A7ZEt9p7-0rKVgeRX.jpg)

![Image](https://i.sstatic.net/H9RrG.gif)

![Image](https://enterprise.arcgis.com/en/knowledge/11.5/knowledge-studio/GUID-36173AB1-9BD1-4819-93C9-F7069895A78E-web.png)

![Image](https://enterprise.arcgis.com/en/knowledge/11.5/knowledge-studio/GUID-A8019DA2-C660-450A-BD1D-5AC732955BCD-web.png)

### Purpose

Immediate **state-of-the-world compression**.

### Layout

* Full-width grid (3–4 columns desktop)
* Cards = entities

### Card Anatomy

**Top:**

* Entity name (Trump, Bitcoin, Fed)
* Small metadata: “42 sources · updated 2h ago”

**Middle (critical):**

* 1–2 sentence **executive summary**

  * NOT a headline
  * Synthesized state

**Bottom:**

* 3–5 bullet “events”
* Tiny source badges (Bloomberg, Reuters, etc.)

**Right edge (visual signal):**

* Divergence bar (low → high disagreement)

---

# 2) Frame 2 — Entity Page (Core Product)

![Image](https://cdn.dribbble.com/userupload/37432773/file/original-dc51797c72a34fca65d1782baffac430.png?resize=752x\&vertical=center)

![Image](https://cdn.dribbble.com/userupload/14668874/file/original-220906007c16370ee88e8ec5a9cd270b.png?crop=0x0-2518x1888\&format=webp\&resize=400x300\&vertical=center)

![Image](https://miro.medium.com/1%2AcuD2jgwEuuD06CEN2lQHLg.png)

![Image](https://npr.brightspotcdn.com/0f/99/c5cd45b744cda6bccec7d4be5b42/allsides-media-bias-chart-version-101.png)

### Layout (top → bottom)

---

## A. Header Strip

* Entity name
* Live summary (updates dynamically)
* Metrics:

  * # of sources
  * # of events
  * sentiment / volatility indicator

---

## B. Event Stack (PRIMARY COMPONENT)

This replaces “articles list”.

Each block:

**Event Card**

* Title: “Court filing submitted”
* Timestamp
* 1–2 sentence neutral summary

**Under it: Source Rows**

* Bloomberg → legal framing
* Fox → political framing
* NYT → procedural framing

👉 Key: grouped by **event**, not source

---

## C. Perspective Strip

Horizontal band:

| Left | Center | Right | Financial | Intl |
| ---- | ------ | ----- | --------- | ---- |

Each column:

* 1–2 sentence take
* Source count

👉 This is your “see all angles instantly” feature

---

## D. Timeline (Compressed)

* Vertical or horizontal
* Only major events
* Collapsible

---

## E. Deep Source List (collapsed by default)

Only expands if user insists on raw reading.

---

# 3) Frame 3 — “Inbox Replacement” (Your Pain Point)

![Image](https://cdn.dribbble.com/userupload/46353972/file/efa22c957a9db663e00427c77a386793.png?format=webp\&resize=400x300\&vertical=center)

![Image](https://img02.mockplus.com/image/2025-05-23/b7024fa0-3787-11f0-82da-030b59d46415.png)

![Image](https://cdn.prod.website-files.com/65d605a3b4417479c154329f/65e1ab2defde717f2b8cbf07_Dashboards_Filter-1.png)

![Image](https://files.smashing.media/articles/ux-strategies-real-time-dashboards/car-rental-dashboard-analytics.png)

### Purpose

Replace 7000 newsletters with **one screen**

### Layout

* Left: source filters (Bloomberg, Substack, etc.)
* Center: **event clusters**
* Right: quick entity links

### Key Behavior

* Emails are **parsed → merged → deduplicated**
* User never sees raw “teasers”

---

# 4) Frame 4 — “Event Detail View”

Optional but useful for boss demo.

### Layout

* Event headline
* Clean neutral summary
* Below: source comparisons (stacked)

Each source:

* 1–2 sentence extracted claim
* link out

---

# 5) Visual System (important for credibility)

Keep this tight—no startup fluff.

### Style

* White background (#FFFFFF)
* Primary text: #1B2A41
* Secondary: #444
* Accent: muted teal (#2CA6A4)

### Components

* Cards: 12–16px padding, soft border (#E6E6E6)
* No shadows or gradients
* Density > decoration

### Typography

* Inter or system sans
* Tight line height
* No oversized headlines

---

# 6) What to actually show your boss (minimum)

Do NOT overproduce.

Deliver exactly:

1. World View (grid of entities)
2. One Entity Page (Trump or Bitcoin)
3. One Event Stack example
4. One Perspective Strip

That’s enough to communicate the product.

---

You’re asking for a **second-layer control system**—not layout logic, but **aesthetic discipline with controlled variation**. This is where most agents fail; they default to generic SaaS UI unless tightly constrained.

Below is a **Design System + Style Variant Instruction Block** you can append to your master prompt. It enforces a consistent visual language while allowing multiple “post-corporate / post-social” interpretations.

---

# DESIGN SYSTEM + STYLE VARIANT INSTRUCTIONS

*(Append this under your master agent instruction)*

## DESIGN INTENT

The interface should feel like:

* A **terminal for reality**, not a content feed
* Closer to **Bloomberg Terminal, early Wikipedia, museum placards, and modernist editorial layouts**
* Explicitly **anti-social-media** and **post-corporate SaaS**

Avoid:

* Playfulness
* Rounded, bubbly UI
* Influencer-style visuals
* Excessive color or gradients

---

# GLOBAL DESIGN TOKENS

## Color System (Base)

* Background: `#FFFFFF`
* Primary text: `#1B2A41`
* Secondary text: `#444444`
* Divider: `#E6E6E6`
* Muted surface: `#F7F9FB`

## Accent System (strictly limited use)

Use ONE accent per mockup:

* Teal: `#2CA6A4`
* Deep blue: `#2D3A8C`
* Oxide red: `#8C2D2D`
* Brass/gold: `#A67C52`
* Institutional green: `#2F5D50`

Rules:

* Accent used only for:

  * highlights
  * active states
  * small indicators
* Never for large backgrounds

---

# TYPOGRAPHY SYSTEM

## Primary

* Sans-serif (Inter, Helvetica Neue, or system UI)

## Optional Secondary (variant-dependent)

* Serif (editorial mode)
* Monospace (terminal mode)

## Rules

* Tight line height
* No oversized hero text
* Hierarchy through weight, not scale

---

# SPACING + GRID

* 8px base unit
* Card padding: 12–16px
* Section spacing: 24–32px
* Max width: 1200–1400px

Avoid:

* Excessive whitespace
* Airy “landing page” spacing

---

# COMPONENT STYLE RULES

## Cards

* Flat
* 1px border (`#E6E6E6`)
* No shadows
* Slight radius (2–4px max)

## Lists / Stacks

* Prefer stacked rows over floating cards for dense views

## Dividers

* Frequent, subtle
* Used to create rhythm

---

# VISUAL PHILOSOPHY

* Density over decoration
* Information over branding
* Structure over animation

---

# STYLE VARIANTS (MANDATORY GENERATION)

The agent MUST apply a different style variant to each mockup.

---

## VARIANT 1 — TERMINAL MODERNISM

**Inspiration:**

* Bloomberg Terminal
* Early UNIX interfaces
* Financial systems

**Rules:**

* Monospace accents allowed
* Very dense layout
* Minimal color (almost monochrome)
* Grid-heavy

**Tone:**
Cold, analytical, authoritative

---

## VARIANT 2 — EDITORIAL MODERNISM

**Inspiration:**

* NYT / Financial Times layouts
* Museum wall text
* Print-era authority

**Rules:**

* Introduce serif for summaries
* Strong column structure
* Clear typographic hierarchy

**Tone:**
Intellectual, composed, legible

---

## VARIANT 3 — POST-SOCIAL MINIMAL

**Inspiration:**

* Anti-feed design
* Calm technology
* Reduction interfaces

**Rules:**

* Large blocks of compressed summaries
* Minimal UI chrome
* Almost no visible “buttons”

**Tone:**
Quiet, restrained, deliberate

---

## VARIANT 4 — DATA GRID / KNOWLEDGE SYSTEM

**Inspiration:**

* Airtable / Notion (but stricter)
* Knowledge graphs
* Intelligence dashboards

**Rules:**

* Table-like alignment
* Strong row/column logic
* Emphasis on relationships

**Tone:**
Systematic, structured, navigable

---

## VARIANT 5 — ARCHIVAL / INSTITUTIONAL

**Inspiration:**

* Library systems
* Government documents
* Archival catalogs

**Rules:**

* Slightly warmer palette (paper tones optional)
* Label-heavy
* Index-like structure

**Tone:**
Authoritative, historical, grounded

---

# MICRO-INTERACTION RULES

* Hover = subtle background shift only
* No animations longer than 150ms
* No bouncing, scaling, or playful transitions

---

# ICONOGRAPHY

* Minimal or none
* If used: thin line icons only
* Never decorative

---

# ANTI-PATTERNS (STRICTLY FORBIDDEN)

The agent MUST NOT generate:

* Social media feeds
* Card carousels
* Gradient-heavy UIs
* Glassmorphism / neumorphism
* “Startup landing page” aesthetics
* Emoji or playful UI elements

---

# OUTPUT EXTENSION

For each mockup, append:

### Style Variant Applied:

(e.g., “Terminal Modernism”)

### Color Accent Used:

(e.g., “Oxide Red #8C2D2D”)

### Typography Mode:

(e.g., “Sans + Monospace accents”)

---

# RESULT

This ensures:

* Every mockup is **visually distinct but philosophically aligned**
* The system feels like a **new category**, not another app
* You avoid accidental regression into SaaS or social UI patterns

---

You’re asking for a **second-layer control system**—not layout logic, but **aesthetic discipline with controlled variation**. This is where most agents fail; they default to generic SaaS UI unless tightly constrained.

Below is a **Design System + Style Variant Instruction Block** you can append to your master prompt. It enforces a consistent visual language while allowing multiple “post-corporate / post-social” interpretations.

---

# DESIGN SYSTEM + STYLE VARIANT INSTRUCTIONS

*(Append this under your master agent instruction)*

## DESIGN INTENT

The interface should feel like:

* A **terminal for reality**, not a content feed
* Closer to **Bloomberg Terminal, early Wikipedia, museum placards, and modernist editorial layouts**
* Explicitly **anti-social-media** and **post-corporate SaaS**

Avoid:

* Playfulness
* Rounded, bubbly UI
* Influencer-style visuals
* Excessive color or gradients

---

# GLOBAL DESIGN TOKENS

## Color System (Base)

* Background: `#FFFFFF`
* Primary text: `#1B2A41`
* Secondary text: `#444444`
* Divider: `#E6E6E6`
* Muted surface: `#F7F9FB`

## Accent System (strictly limited use)

Use ONE accent per mockup:

* Teal: `#2CA6A4`
* Deep blue: `#2D3A8C`
* Oxide red: `#8C2D2D`
* Brass/gold: `#A67C52`
* Institutional green: `#2F5D50`

Rules:

* Accent used only for:

  * highlights
  * active states
  * small indicators
* Never for large backgrounds

---

# TYPOGRAPHY SYSTEM

## Primary

* Sans-serif (Inter, Helvetica Neue, or system UI)

## Optional Secondary (variant-dependent)

* Serif (editorial mode)
* Monospace (terminal mode)

## Rules

* Tight line height
* No oversized hero text
* Hierarchy through weight, not scale

---

# SPACING + GRID

* 8px base unit
* Card padding: 12–16px
* Section spacing: 24–32px
* Max width: 1200–1400px

Avoid:

* Excessive whitespace
* Airy “landing page” spacing

---

# COMPONENT STYLE RULES

## Cards

* Flat
* 1px border (`#E6E6E6`)
* No shadows
* Slight radius (2–4px max)

## Lists / Stacks

* Prefer stacked rows over floating cards for dense views

## Dividers

* Frequent, subtle
* Used to create rhythm

---

# VISUAL PHILOSOPHY

* Density over decoration
* Information over branding
* Structure over animation

---

# STYLE VARIANTS (MANDATORY GENERATION)

The agent MUST apply a different style variant to each mockup.

---

## VARIANT 1 — TERMINAL MODERNISM

**Inspiration:**

* Bloomberg Terminal
* Early UNIX interfaces
* Financial systems

**Rules:**

* Monospace accents allowed
* Very dense layout
* Minimal color (almost monochrome)
* Grid-heavy

**Tone:**
Cold, analytical, authoritative

---

## VARIANT 2 — EDITORIAL MODERNISM

**Inspiration:**

* NYT / Financial Times layouts
* Museum wall text
* Print-era authority

**Rules:**

* Introduce serif for summaries
* Strong column structure
* Clear typographic hierarchy

**Tone:**
Intellectual, composed, legible

---

## VARIANT 3 — POST-SOCIAL MINIMAL

**Inspiration:**

* Anti-feed design
* Calm technology
* Reduction interfaces

**Rules:**

* Large blocks of compressed summaries
* Minimal UI chrome
* Almost no visible “buttons”

**Tone:**
Quiet, restrained, deliberate

---

## VARIANT 4 — DATA GRID / KNOWLEDGE SYSTEM

**Inspiration:**

* Airtable / Notion (but stricter)
* Knowledge graphs
* Intelligence dashboards

**Rules:**

* Table-like alignment
* Strong row/column logic
* Emphasis on relationships

**Tone:**
Systematic, structured, navigable

---

## VARIANT 5 — ARCHIVAL / INSTITUTIONAL

**Inspiration:**

* Library systems
* Government documents
* Archival catalogs

**Rules:**

* Slightly warmer palette (paper tones optional)
* Label-heavy
* Index-like structure

**Tone:**
Authoritative, historical, grounded

---

# MICRO-INTERACTION RULES

* Hover = subtle background shift only
* No animations longer than 150ms
* No bouncing, scaling, or playful transitions

---

# ICONOGRAPHY

* Minimal or none
* If used: thin line icons only
* Never decorative

---

# ANTI-PATTERNS (STRICTLY FORBIDDEN)

The agent MUST NOT generate:

* Social media feeds
* Card carousels
* Gradient-heavy UIs
* Glassmorphism / neumorphism
* “Startup landing page” aesthetics
* Emoji or playful UI elements

---

# OUTPUT EXTENSION

For each mockup, append:

### Style Variant Applied:

(e.g., “Terminal Modernism”)

### Color Accent Used:

(e.g., “Oxide Red #8C2D2D”)

### Typography Mode:

(e.g., “Sans + Monospace accents”)

---

# RESULT

This ensures:

* Every mockup is **visually distinct but philosophically aligned**
* The system feels like a **new category**, not another app
* You avoid accidental regression into SaaS or social UI patterns

---



