export const PLACE_CODES = {
  bywater: "BYW",
  frenchmen: "FRN",
  "st-claude": "STC",
  marigny: "MRG",
  cbd: "CBD",
  warehouse: "WHS",
  riverfront: "RVR",
  citywide: "CTY",
};

export const CATEGORY_TAXONOMY = {
  music: { label: "Music", culture: true },
  nightlife: { label: "Nightlife", culture: true },
  neighborhood: { label: "Neighborhood", culture: true },
  civic: { label: "Civic", culture: false },
  food: { label: "Food", culture: true },
};

export const SOURCE_FAMILY_TAXONOMY = {
  livewire: { label: "WWOZ" },
  substack: { label: "Substack" },
  newsroom: { label: "Newsroom" },
  magazine: { label: "Magazine" },
};

export const WINDOW_TAXONOMY = {
  all: { label: "All" },
  now: { label: "Now" },
  later: { label: "Later" },
};

export const RUNTIME_WINDOW_BUCKETS = {
  live: "now",
  "72h": "now",
  week: "later",
  archive: "later",
};

export const HERO_LENSES = [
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

export const REACTION_TYPES = [
  { key: "track", label: "Track" },
  { key: "go", label: "Go" },
  { key: "alert", label: "Heads-up" },
  { key: "useful", label: "Useful" },
  { key: "verify", label: "Verify" },
];

export const SOURCE_NOTES = {
  livewire: "WWOZ is the fastest read on what's live tonight.",
  substack: "Independent local writers add neighborhood texture and scene memory.",
  newsroom: "Local reporting keeps civic pressure grounded in place.",
  magazine: "Food and culture coverage shows where the city drifts after work.",
};

export const MAP_CONFIG = {
  baseScale: 0.84,
  minScale: 0.45,
  maxScale: 3.2,
  buttonStep: 1.1,
  wheelStep: 0.045,
  doubleClickStep: 1.12,
};

export const ENTITY_TYPES = ["person", "venue", "organization", "topic"];
export const PLACE_KEYS = Object.keys(PLACE_CODES);
export const CULTURE_CATEGORIES = new Set(
  Object.entries(CATEGORY_TAXONOMY)
    .filter(([, value]) => value.culture)
    .map(([key]) => key)
);

export const FILTER_GROUPS = [
  {
    key: "window",
    field: "window",
    label: "When",
    options: Object.keys(WINDOW_TAXONOMY),
    labels: Object.fromEntries(Object.entries(WINDOW_TAXONOMY).map(([key, value]) => [key, value.label])),
  },
  {
    key: "category",
    field: "category",
    label: "Topic",
    options: ["all", ...Object.keys(CATEGORY_TAXONOMY)],
    labels: {
      all: "All",
      ...Object.fromEntries(Object.entries(CATEGORY_TAXONOMY).map(([key, value]) => [key, value.label])),
    },
  },
  {
    key: "family",
    field: "sourceFamily",
    label: "Source",
    options: ["all", ...Object.keys(SOURCE_FAMILY_TAXONOMY)],
    labels: {
      all: "All",
      ...Object.fromEntries(Object.entries(SOURCE_FAMILY_TAXONOMY).map(([key, value]) => [key, value.label])),
    },
  },
];
