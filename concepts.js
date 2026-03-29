export const concepts = [
  {
    id: "signal-atlas",
    name: "Signal Atlas",
    mode: "Atlas",
    tagline: "Blue fields, route logic, and live pressure around one life.",
    description:
      "A geo-personal command surface mapping the world, the neighborhood, and the commute corridor around one person.",
    rationale:
      "This uses Swiss grid clarity and unified-system logic to show where global forces cross a person's actual radius, recurring routes, and local event field.",
    typography: "Geist + Geist Mono",
    themeClass: "theme-atlas",
    palette: {
      bg: "#06132a",
      panel: "#0d2550",
      panelAlt: "#173769",
      text: "#e6efff",
      muted: "#8ea5d2",
      line: "#31528a",
      accent: "#f0ff37",
      accentSoft: "rgba(240, 255, 55, 0.14)",
    },
  },
  {
    id: "brass-ledger",
    name: "Brass Ledger",
    mode: "Ledger",
    tagline: "Editorial calm applied to one person's daily twin and influences.",
    description:
      "A publication-grade personal edition where the person is the lead entity and civic, social, and media forces become today's front page.",
    rationale:
      "This leans into constructive typography and editorial modernism: fewer panels, sharper rules, and more confidence in a person-centered daily edition.",
    typography: "Newsreader + Geist",
    themeClass: "theme-ledger",
    palette: {
      bg: "#faf5ec",
      panel: "#fffdf8",
      panelAlt: "#f1e7d7",
      text: "#202735",
      muted: "#6d675f",
      line: "#d7cab6",
      accent: "#a57b50",
      accentSoft: "rgba(165, 123, 80, 0.15)",
    },
  },
  {
    id: "quiet-ministry",
    name: "Quiet Ministry",
    mode: "Ministry",
    tagline: "Mineral white, institutional green, and a private daily synthesis.",
    description:
      "A deliberately quiet personal briefing where local change, social weather, and immediate actions are compressed into one calm operating page.",
    rationale:
      "This is the anti-feed version: minimal controls, large summary slabs, and no performance of friendliness anywhere.",
    typography: "Instrument Serif + Geist",
    themeClass: "theme-ministry",
    palette: {
      bg: "#f7faf8",
      panel: "#ffffff",
      panelAlt: "#edf4ef",
      text: "#1f2926",
      muted: "#6a7570",
      line: "#d8e2dc",
      accent: "#2b8a79",
      accentSoft: "rgba(43, 138, 121, 0.13)",
    },
  },
  {
    id: "vector-chamber",
    name: "Vector Chamber",
    mode: "Chamber",
    tagline: "Graphite, lab-white, and evidence geometry for the digital twin.",
    description:
      "A forensic chamber where source families, confidence states, and contradictions explain why the system believes something about a person or place.",
    rationale:
      "This is the strictest system of the five: closer to identity resolution and provenance review than to conventional product chrome.",
    typography: "Geist Mono + Geist",
    themeClass: "theme-chamber",
    palette: {
      bg: "#edf2f4",
      panel: "#ffffff",
      panelAlt: "#dce5ea",
      text: "#11161c",
      muted: "#5d6b75",
      line: "#c8d2d9",
      accent: "#05b8c6",
      accentSoft: "rgba(5, 184, 198, 0.14)",
    },
  },
  {
    id: "oxide-archive",
    name: "Oxide Archive",
    mode: "Archive",
    tagline: "Paper stock, oxide markings, and long-memory dossier logic.",
    description:
      "A provenance-first archive where the person becomes a long-lived file of recurring places, actors, loops, and archived local relevance.",
    rationale:
      "This takes the system out of dashboard territory and into institutional memory, with warmth coming from paper, provenance, and repeated local patterns.",
    typography: "Newsreader + Geist Mono",
    themeClass: "theme-archive",
    palette: {
      bg: "#f3ece1",
      panel: "#fbf5eb",
      panelAlt: "#eee1cd",
      text: "#2d251d",
      muted: "#726658",
      line: "#d4c3aa",
      accent: "#8a332f",
      accentSoft: "rgba(138, 51, 47, 0.12)",
    },
  },
];

export const mockData = {
  researchDNA: [
    "Grid methodology",
    "Unified-system navigation",
    "Typographic hierarchy",
    "Controlled strangeness",
  ],
  overview:
    "Research basis: Swiss grid systems, constructive typography, Bloomberg's fast-and-unified information logic, and a person-centered intelligence model that fuses New Orleans local context, digital twin signals, social traces, and ambient civic systems.",
  stats: [
    { label: "Local signals", value: "31" },
    { label: "Merged traces", value: "184" },
    { label: "Active venues", value: "12" },
    { label: "Twin certainty", value: "74 / 100" },
  ],
  profile: {
    name: "Naomi R.",
    city: "New Orleans",
    neighborhood: "Bywater",
    status:
      "Home radius active, Marigny to CBD corridor noisy, Frenchmen event field dense, social graph unusually local.",
    twinSummary:
      "The system is modeling one person through place habits, media diet, recurring routes, group chats, venue activity, and local institutional signals across New Orleans.",
  },
  subjectProfile: {
    declaredInterests: ["music", "local politics", "bookstores", "late dinners"],
    inferredInterests: ["tenant issues", "transit reliability", "small venue culture", "riverfront development"],
    currentMode: "workday with high evening-local probability",
  },
  dayDelta: [
    "Three close friends are talking about RTA reliability, parade traffic, and a neighborhood meeting tonight.",
    "Two recurring venues shifted set times inside Naomi's usual evening radius between Bywater and Frenchmen.",
    "Local news and neighborhood accounts converged on a riverfront development fight near her work corridor.",
  ],
  localRadius: [
    {
      title: "Near me now",
      note: "Transit disruption, venue crowding, and neighborhood chatter are clustering within 1.8 miles of home in Bywater.",
    },
    {
      title: "Crossing my route",
      note: "A march, one road closure, and an RTA service lag all intersect the St. Claude to CBD return path.",
    },
    {
      title: "Tonight within 3 miles",
      note: "One show on Frenchmen, one tenant meeting, and one neighborhood market are over-indexing in the twin's venue history.",
    },
    {
      title: "Friends nearby",
      note: "Two strong ties and one weak tie are active around recurring coffee, bookstore, and late-night music locations.",
    },
  ],
  localSignals: [
    { label: "Transit", value: "RTA route lag / 18 min" },
    { label: "Weather", value: "Storm band after 19:00" },
    { label: "Civic", value: "Neighborhood land-use meeting" },
    { label: "Venue field", value: "4 recurring places active" },
  ],
  placeNodes: [
    { label: "Bywater home block", x: 84, y: 222, kind: "anchor", note: "nightly return anchor" },
    { label: "St. Claude corridor", x: 216, y: 184, kind: "route", note: "highest friction band" },
    { label: "Frenchmen cluster", x: 262, y: 134, kind: "venue", note: "late-set density" },
    { label: "Bookstore stop", x: 178, y: 120, kind: "social", note: "low-friction detour node" },
    { label: "CBD work corridor", x: 418, y: 116, kind: "work", note: "weekday stability" },
    { label: "Riverfront edge", x: 500, y: 196, kind: "civic", note: "development fight and market spillover" },
  ],
  routeIntelligence: [
    "St. Claude corridor is noisier than normal between 17:30 and 19:00.",
    "Canal transfer remains possible but carries a higher delay risk than Naomi usually tolerates.",
    "If she leaves after 18:20, the event field becomes denser than the commute field.",
  ],
  daypartWindows: [
    {
      label: "Morning / 07:00-09:00",
      note: "Home block stable, signal intake high, and route choice still flexible before the corridor thickens.",
    },
    {
      label: "Exit window / 17:30-18:10",
      note: "Best probability of a clean move from CBD to Bywater before weather and event density converge.",
    },
    {
      label: "Evening / 19:00-22:30",
      note: "Highest chance of social drift toward Frenchmen, the riverfront, or one low-friction civic stop.",
    },
  ],
  localEvents: [
    {
      title: "Frenchmen late set",
      note: "Fits prior Thursday attendance patterns and overlaps with two active ties.",
    },
    {
      title: "Neighborhood land-use meeting",
      note: "Low glamour, high relevance to the exact discourse appearing in local threads.",
    },
    {
      title: "Night market on the riverfront",
      note: "Weakly social but strongly place-aligned with Naomi's recent weekend movement.",
    },
  ],
  socialWeather: [
    { label: "Close friends", note: "Talking about transit, one landlord issue, and a show tonight." },
    { label: "Neighborhood accounts", note: "Focused on riverfront development, street closures, and festival spillover." },
    { label: "Group chats", note: "Local logistics have overtaken national discourse for the first time this week." },
  ],
  institutions: [
    "RTA service alerts",
    "Bywater Neighborhood Association",
    "NOLA Ready advisories",
    "WWOZ and venue calendars",
    "Verite and local reporting threads",
  ],
  recurringPlaces: [
    { name: "Bywater home block", note: "Highest confidence anchor / nightly return" },
    { name: "CBD work corridor", note: "Weekday stability with rising disruption sensitivity" },
    { name: "St. Claude bookstore stop", note: "Social overlap node / two close ties" },
    { name: "Frenchmen venue cluster", note: "Event-driven night activity / Thursday-Saturday bias" },
  ],
  shapingActors: [
    "Local reporter thread",
    "Neighborhood newsletter",
    "Two close-friend group chats",
    "Frenchmen venue accounts",
    "Recurring creator / culture feeds",
  ],
  communityActors: [
    {
      name: "Bywater organizer",
      role: "Civic",
      note: "Connects the land-use meeting to the exact thread Naomi's close ties keep forwarding.",
    },
    {
      name: "St. Claude transit watcher",
      role: "Utility",
      note: "Usually predicts route frustration faster than formal RTA notices.",
    },
    {
      name: "Frenchmen booker",
      role: "Culture",
      note: "Explains why one set-time change can pull Naomi east instead of straight home.",
    },
    {
      name: "Riverfront reporter",
      role: "Media",
      note: "Frames the riverfront dispute that now appears in local news, chats, and neighborhood accounts.",
    },
  ],
  sourceFamilies: [
    {
      family: "Social posts",
      confidence: "High",
      state: "Corroborated",
      note: "Multiple close ties, venue accounts, and neighborhood posts align on tonight's event density.",
    },
    {
      family: "Local news",
      confidence: "Medium-high",
      state: "Corroborated",
      note: "Coverage confirms the zoning and transit issues now bleeding into the commute corridor.",
    },
    {
      family: "Event listings",
      confidence: "High",
      state: "Fresh",
      note: "Three listings overlap with the twin's venue history and tonight's free-time window.",
    },
    {
      family: "Public records",
      confidence: "Medium",
      state: "Stale",
      note: "Useful for institutional context but lagging the live neighborhood picture.",
    },
    {
      family: "Location traces",
      confidence: "High",
      state: "Corroborated",
      note: "Recurring place patterns support the event and transit interpretations.",
    },
  ],
  twinModel: [
    {
      claim: "Naomi is likely to leave work early rather than accept a noisy commute corridor.",
      confidence: "81",
      basis: "Route history, live transit lag, weather overlap",
      risk: "Only breaks if a close tie anchors her in the CBD.",
    },
    {
      claim: "Tonight's strongest pull is cultural-social, not purely civic.",
      confidence: "78",
      basis: "Venue listings, Thursday memory thread, active close ties",
      risk: "Storm conditions could suppress the late set and flatten movement.",
    },
    {
      claim: "The riverfront development dispute matters because it crosses her place graph, not because it is nationally important.",
      confidence: "73",
      basis: "Neighborhood accounts, local news, recurring route adjacency",
      risk: "The model may over-read one unusually dense local news cycle.",
    },
    {
      claim: "Naomi follows civic issues through trusted people first, institutions second.",
      confidence: "67",
      basis: "Chat behavior, link-sharing patterns, weak direct institutional engagement",
      risk: "Institutional feeds may be undercounted in the current model.",
    },
  ],
  confidenceStates: [
    "Corroborated",
    "Weakly inferred",
    "Contradicted",
    "Stale",
  ],
  attentionAgenda: [
    {
      title: "Leave work before 18:10 if transit certainty matters",
      why: "Transit, weather, and event traffic all worsen in the same 35-minute window.",
    },
    {
      title: "Read the riverfront development thread before tonight's neighborhood meeting",
      why: "It is the clearest explanation for why multiple local signals suddenly align.",
    },
    {
      title: "Ignore national politics unless it crosses the local field again",
      why: "Your graph is overwhelmingly local today and national noise is not steering decisions.",
    },
  ],
  decisionBoard: [
    {
      title: "Leave now",
      trigger: "If route certainty matters more than optionality.",
      confidence: "82",
      consequence: "Cleanest trip home and lowest chance of weather drag.",
    },
    {
      title: "Delay 30 minutes",
      trigger: "If the civic meeting matters more than commute comfort.",
      confidence: "63",
      consequence: "Higher overlap with storm band and neighborhood density.",
    },
    {
      title: "Go to the land-use meeting",
      trigger: "If riverfront development is today's real priority.",
      confidence: "58",
      consequence: "Highest civic relevance, weakest social upside.",
    },
    {
      title: "Let Frenchmen decide the night",
      trigger: "Only if one close tie confirms before 18:15.",
      confidence: "71",
      consequence: "Highest social payoff with the most route uncertainty.",
    },
  ],
  provenanceLog: [
    "Local news + neighborhood accounts -> development conflict",
    "Venue listings + close-tie posts -> tonight's event relevance",
    "Route history + transit alerts -> commute risk",
    "Behavioral inference + repeated Thursday patterns -> likely evening decision window",
  ],
  twinDrift: [
    "The model may be over-weighting music-venue attendance because the last two Thursdays were unusually social.",
    "The system is less certain about whether Naomi prefers civic meetings or only follows them through friends.",
    "Late-night movement confidence drops sharply in heavy weather conditions.",
  ],
  archiveLoops: [
    "Recurring Thursday night Frenchmen cluster",
    "Transit stress leading to social-plan drift",
    "Neighborhood politics bleeding into group-chat mood",
    "Local creator posts preceding attendance shifts",
  ],
  memoryThreads: [
    {
      title: "Thursday music gravity",
      lastSeen: "Observed 7 of last 9 Thursdays",
      note: "Even weak plans often bend toward Frenchmen once one or two close ties go active.",
    },
    {
      title: "Transit stress reroutes the evening",
      lastSeen: "Observed 5 of last 8 workdays",
      note: "A noisy corridor tends to push Naomi toward a nearby stop, bookstore, or dinner before going home.",
    },
    {
      title: "Neighborhood politics enters through people, not feeds",
      lastSeen: "Observed all month",
      note: "Civic relevance usually arrives via chats and local reporters before any institutional source becomes salient.",
    },
  ],
  provenanceSlips: [
    "Social media trace / high confidence",
    "Local press / medium-high confidence",
    "Venue listing / high confidence",
    "Maps and route history / high confidence",
    "Behavioral inference / medium confidence",
  ],
  archiveRecord: [
    { label: "Accession", value: "NOR-042-NAOMI" },
    { label: "Status", value: "Open file / live local monitoring" },
    { label: "Classification", value: "Personal-local twin under dense neighborhood signal" },
    { label: "Revision", value: "03.28.2026 / 17:45 CT" },
  ],
  chronology: [
    { date: "03.06", note: "Frenchmen attendance spike reinforced the standing Thursday-night pattern." },
    { date: "03.12", note: "Neighborhood association updates began appearing regularly in Naomi's local reading graph." },
    { date: "03.21", note: "Transit delay pushed a normal commute into a bookstore-and-dinner detour." },
    { date: "03.28", note: "Riverfront dispute, route noise, and venue density converged into one unusually local day." },
  ],
  sourceIndex: [
    "NOLA.com and WWNO for local chronology and development coverage.",
    "Neighborhood association and civic newsletters for meeting context.",
    "Venue calendars and ticketing feeds for cultural timing.",
    "Close-tie chats and neighborhood accounts for live local mood.",
    "Route history and map traces for movement confidence.",
  ],
  flowLinks: [
    { from: [78, 58], to: [218, 58], label: "storm band -> commute" },
    { from: [218, 58], to: [358, 98], label: "commute -> early exit" },
    { from: [78, 158], to: [218, 158], label: "venue shifts -> event field" },
    { from: [218, 158], to: [358, 214], label: "event field -> social drift" },
  ],
  constellation: [
    { label: "Naomi", x: 210, y: 122, core: true },
    { label: "Close ties", x: 86, y: 66 },
    { label: "NOLA.com", x: 326, y: 62 },
    { label: "Venue graph", x: 122, y: 190 },
    { label: "Transit alerts", x: 316, y: 184 },
  ],
};
