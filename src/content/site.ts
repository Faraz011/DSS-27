/* All site copy for Data Science Summit '27 lives here.
   Lines marked PLACEHOLDER are guesses — replace them with the real details. */

export const SITE = {
  name: "Data Science Summit '27",
  short: "DSS'27",
  org: "Society for Data Science (SDS), BIT Mesra",
  title: "Data Science Summit '27 — SDS, BIT Mesra",
  description:
    "Three days of talks, workshops and competitions on data, machine learning and AI, hosted by the Society for Data Science, BIT Mesra.",
};

/* ---------- Nav ---------- */
export const NAV = {
  about: { label: "About", href: "#about" },
  events: { label: "Events", sub: [{ label: "Datathon", href: "#events" }, { label: "Workshops", href: "#events" }] },
  passes: { label: "Passes", href: "#pricing" },
  faqs: { label: "FAQs", href: "#faqs" },
  register: { label: "Register", href: "#pricing" },
};

/* ---------- Loader + hero ---------- */
export const LOADER_LABEL = "LOADING DATASETS";

export const HERO = {
  kicker: "SDS · BIT Mesra presents",
  headline: "DATA SCIENCE SUMMIT 2027.",
  intro: "Three days of talks, workshops and competitions on data, machine learning and AI — hosted by SDS, BIT Mesra.",
  primary: { label: "Register Now", href: "#pricing" },
  secondary: { label: "View Events", href: "#events" },
  // PLACEHOLDER numbers
  stats: [
    ["03", "Days"],
    ["10+", "Events"],
    ["₹1L+", "Prize pool"],
  ] as [string, string][],
  // PLACEHOLDER: summit start (local time). The countdown counts down to this.
  startsAt: "2027-02-12T09:00:00+05:30",
  countdownLabel: "Summit starts in",
  countdownDone: "Summit is live",
};

/* The right-hand panel in the hero: three looping notebook scenes. */
export const HERO_NOTEBOOK = {
  columns: ["ID", "FEATURE_A", "FEATURE_B", "SCORE", "CLASS"],
  scenes: [
    { prompt: "df = load('dss27.csv')", done: "1,024 ROWS × 5 COLS" },
    { prompt: "model.fit(X, y)", done: "MODEL READY" },
    { prompt: "kmeans(X, k=3).plot()", done: "3 CLUSTERS FOUND" },
  ],
};

/* The numbered log under the hero (keep it at 10 rows). */
export const BOOT_STEPS = [
  "Load datasets",
  "Clean the data",
  "Explore patterns",
  "Engineer features",
  "Train models",
  "Tune parameters",
  "Validate results",
  "Visualise insights",
  "Present findings",
  "Ready",
];

export const INFO_ROWS: [string, string][] = [
  ["Dates", "Feb 12–14, 2027"], // PLACEHOLDER
  ["Venue", "BIT Mesra, Ranchi"],
  ["Events", "Datathon, workshops +"],
  ["Status", "Registrations open"],
];

/* ---------- Statement ("One Summit, Infinite Insight.") ---------- */
export const STATEMENT = {
  one: "One ",
  word: "Summit,",
  infinite: "Infinite",
  last: "Insight",
  about:
    "Organised by the Society for Data Science, BIT Mesra. Students, researchers and industry experts come together to learn, compete and build with data.",
  aboutStrong: "See you in 2027.",
};

/* Partner strip. PLACEHOLDER: these are the template's demo logos, swap in real sponsors. */
export const PARTNERS = {
  label: "Partners",
  caption: "ORGANISATIONS BACKING DATA SCIENCE SUMMIT '27.",
};

/* ---------- What's on (feature grid) ---------- */
export const WHATS_ON_TITLE = "WHAT'S ON";
export const WHATS_ON = [
  { n: "01", tag: "COMPETE", title: "Datathon", body: "Get a real-world dataset, build the best model you can, and climb a live leaderboard." },
  { n: "02", tag: "LEARN", title: "Hands-on Workshops", body: "Bring a laptop. Instructors walk you through ML, deep learning and data tooling, one notebook at a time." },
  { n: "03", tag: "LISTEN", title: "Keynotes & Talks", body: "Researchers and practitioners from industry and academia share what they are building and learning." },
  { n: "04", tag: "DEBATE", title: "Panel Discussions", body: "Open conversations on careers, ethics and where AI is heading." },
  { n: "05", tag: "SOLVE", title: "Quiz & Case Study", body: "Fast rounds on statistics, ML and business problems." },
  { n: "06", tag: "CONNECT", title: "Networking & Careers", body: "Meet recruiters, alumni and fellow students — and leave with contacts, internships and ideas for your next project." },
];

/* ---------- Events (the pinned, scrolling cases) ---------- */
export const EVENTS_SECTION = {
  title: "EVENTS",
  introTitle: "Compete, learn and build.",
  introBody: "From a full-scale datathon to beginner workshops, every event is hands-on — with real data and a visible leaderboard.",
};

export const EVENTS = {
  datathon: {
    title: "Datathon",
    body: "A 24-hour modelling challenge on a real dataset. Teams submit predictions and the leaderboard updates live.",
    panel: "LEADERBOARD · LIVE",
    status: "RUNNING",
    metrics: [["TEAMS", "128"], ["SUBMISSIONS", "1,904"], ["TOP SCORE", "0.947"]] as [string, string][],
    flow: ["DATA", "MODEL", "SCORE"],
  },
  workshops: {
    title: "ML Workshops",
    body: "Instructor-led sessions that take you from a blank notebook to a working model — or a working pipeline — in one sitting.",
    panel: "WORKSHOP #03",
    status: "IN SESSION",
    rows: [
      ["Topic", "Deep learning with PyTorch"],
      ["Level", "Beginner → Intermediate"],
      ["Bring", "Laptop · Python 3"],
    ] as [string, string][],
  },
  viz: {
    title: "Data Viz Challenge",
    body: "Turn a messy public dataset into a story. Judges score clarity, accuracy and design — no Friday-night scramble needed.",
    panel: "VIZ ENTRY",
    status: "UNDER REVIEW",
    metrics: [["CHARTS", "12"], ["ROWS", "48k"], ["SCORE", "92/100"]] as [string, string][],
  },
  more: {
    title: "More Events",
    body: "Quizzes, case studies and more, announced soon.",
    button: "View All Events",
    note: "+ Suggest an event",
  },
};

/* ---------- How to take part ---------- */
export const STEPS_TITLE = "HOW TO TAKE PART";
export const STEPS = [
  { title: "Register", body: "Sign up on your own or as a team of up to four." },
  { title: "Pick Your Events", body: "Choose the competitions and workshops you want to join." },
  { title: "Compete & Learn", body: "Show up at BIT Mesra, compete, learn from experts and win." },
];

/* ---------- Tools network ---------- */
export const TOOLS = {
  line1: ["BUILT ON THE ", "TOOLS", ""],
  line2: ["YOU ", "KNOW", "."],
  sub: "Workshops and challenges built around Python, Jupyter, PyTorch, TensorFlow, Kaggle, and the rest of the modern data stack.",
};

/* ---------- Passes (pricing) ---------- */
export const PASSES = {
  title: "Pick the pass that fits you.",
  sub: "Talks are free for everyone. Competitions and workshops need a pass.",
  toggleOff: "Regular",
  toggleOn: "Early bird −20%",
  badge: "POPULAR",
  kicker: "PASS",
  // PLACEHOLDER prices
  plans: [
    {
      name: "Explorer",
      price: "₹0",
      period: "",
      description: "For anyone curious about data science.",
      features: ["Keynotes & talks", "Panel discussions", "Networking sessions"],
      button: "Register Free",
    },
    {
      name: "Full Pass",
      price: "₹499",
      earlyPrice: "₹399",
      period: "/person",
      description: "For students who want to do it all.",
      features: ["All competitions", "All workshops", "Certificate", "Summit swag kit"],
      button: "Get Full Pass",
    },
    {
      name: "Team",
      price: "₹1,599",
      period: "/team",
      description: "For teams of up to four entering together.",
      features: ["Up to 4 members", "All competitions", "All workshops", "Team certificates"],
      button: "Register Team",
    },
  ],
};

/* ---------- Testimonials (PLACEHOLDER: replace with real quotes, names and photos) ---------- */
export const TESTIMONIALS_TITLE = "VOICES";
export const TESTIMONIALS = [
  { name: "Participant Name", role: "Datathon finalist", quote: "“The datathon felt closer to a real job than any class.”" },
  { name: "Participant Name", role: "Workshop attendee", quote: "“I walked in with no PyTorch and left with a working model.”" },
  { name: "Speaker Name", role: "Keynote speaker", quote: "“Sharp questions and a crowd that stayed late.”" },
];

/* ---------- Closing call to action ---------- */
export const CTA = {
  headline: "Your data story starts here",
  body: "Register for Data Science Summit '27 and spend three days competing, learning and building with the data science community at BIT Mesra.",
  primary: { label: "Register Now", href: "#pricing" },
  secondary: { label: "Contact Us", href: "#contact" },
};

/* ---------- FAQ ---------- */
export const FAQ_TITLE = "Got questions? We’ve got answers.";
export const FAQS: [string, string][] = [
  ["Who can take part?", "Any student from any college can register. Some talks are also open to the public."],
  ["Do I need prior experience?", "No. Workshops start from the basics, and the Explorer pass is free for anyone curious."],
  ["Can I take part as a team?", "Yes. Most competitions allow teams of up to four. Register together with the Team pass."],
  ["Will I get a certificate?", "Every pass holder who attends gets a participation certificate. Winners get merit certificates."],
  ["Is accommodation provided?", "Limited accommodation on campus may be available for outstation participants. Details will follow registration."],
  ["Is there a registration deadline?", "Yes. Early-bird pricing ends first, then registrations close a few days before the summit."],
];

/* ---------- Footer ---------- */
export const FOOTER = {
  wordmark: "DSS'27",
  tagline: "Where data meets discovery. Data Science Summit '27, by SDS BIT Mesra.",
  email: "sds@bitmesra.ac.in", // PLACEHOLDER: confirm the official address
  address: "BIT Mesra, Ranchi — Jharkhand, India",
  pages: [
    { label: "About", href: "#about" },
    { label: "Passes", href: "#pricing" },
    { label: "FAQs", href: "#faqs" },
  ],
  resources: [
    { label: "Events", href: "#events" },
    { label: "Schedule", href: "#" },
  ],
  contact: { label: "Contact", href: "mailto:sds@bitmesra.ac.in" },
  copyright: "© 2027 SDS, BIT Mesra — ALL RIGHTS RESERVED",
};

/* ---------- Live panels that replace the template videos ---------- */

/* Portrait code panel in the "About" (partners) block. One run per prompt, looping. */
export const DEBUG_TERMINAL = {
  runs: [
    { prompt: "fix the data leak in train.py", found: "LEAK: TARGET IN FEATURES", done: "TESTS PASS · AUC 0.94" },
    { prompt: "speed up the feature pipeline", found: "SLOW: ROW-BY-ROW APPLY", done: "VECTORISED · 12× FASTER" },
    { prompt: "raise the datathon baseline", found: "UNTUNED: DEFAULT PARAMS", done: "TUNED · SCORE 0.947" },
  ],
};

/* Planning-agent scene in the "What's on" grid. Plan item N is carried out with tool N. */
export const AGENT_PLAN = {
  steps: ["ASK", "PLAN", "RUN", "ITERATE"],
  tools: ["DATASET", "NOTEBOOK", "MODEL", "DASHBOARD"],
  runs: [
    {
      prompt: "Predict which teams reach the datathon finals.",
      plan: ["Load past leaderboards", "Engineer team features", "Train and validate a model", "Publish the predictions"],
    },
    {
      prompt: "Find what drives workshop attendance.",
      plan: ["Pull registration data", "Explore attendance patterns", "Fit a regression model", "Share the insight report"],
    },
  ],
};
