/* All site copy for Data Science Summit '27 lives here. */

export const SITE = {
  name: "Data Science Summit '27",
  short: "DSS'27",
  org: "Society for Data Science (SDS), BIT Mesra",
  title: "Data Science Summit '27 — SDS, BIT Mesra",
  description:
    "AI-Generated Possibilities — Jan 22–24, 2027 at BIT Mesra. Flagship 24-hour hackathon Hack & Forge, Coder's Cup, Render Replicas, Feature Selection Relay, and keynote talks by SDS, BIT Mesra.",
};

/* ---------- Nav ---------- */
export const NAV = {
  about: { label: "Home", href: "/" },
  events: { label: "Events", href: "/#events" },
  passes: { label: "Voices", href: "/#testimonials" },
  faqs: { label: "FAQs", href: "/#faqs" },
  register: { label: "Contact", href: "/contact" },
};

/* ---------- Loader + hero ---------- */
export const LOADER_LABEL = "LOADING DATASETS";

export const HERO = {
  kicker: "SDS · BIT Mesra presents",
  headline: "DATA SCIENCE SUMMIT 2027.",
  intro: "Three days of talks, workshops and competitions on data, machine learning and AI — hosted by SDS, BIT Mesra.",
  primary: { label: "Register Now", href: "#pricing" },
  secondary: { label: "View Events", href: "#events" },
};

/* First screen: the word is a window onto the live notebook below. */
export const REVEAL = {
  word: SITE.short,
  date: "Feb 12–14, 2027 · BIT Mesra, Ranchi", // PLACEHOLDER dates
  cue: "Scroll to enter",
};

/* The notebook inside the reveal's letters: two looping scenes. */
export const HERO_NOTEBOOK = {
  columns: ["DAY", "TRACK", "EVENT", "SEATS", "STAGE"],
  scenes: [
    { prompt: "df = load('dss27_bit_mesra.csv')", done: "3 DAYS · 1,000+ BUILDERS" },
    { prompt: "summit.fit(tracks=['GenAI', 'ML', 'Data'])", done: "READY · APR 2027" },
  ],
};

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

/* Partner strip — DSS'27 sponsorship tiers plus previous edition sponsors. */
export const PARTNERS = {
  label: "Partners",
  caption: "ORGANISATIONS BACKING DSS · PREVIOUS PARTNERS & DSS '27 SLOTS",
  previousLabel: "PREVIOUS SPONSORS",
  slots: [
    { tier: "TITLE SPONSOR", status: "REVEALED SOON", dot: "#e0492a" },
    { tier: "DIAMOND SPONSOR", status: "REVEALED SOON", dot: "#3b5bd9" },
    { tier: "GOLD SPONSOR", status: "REVEALED SOON", dot: "#f5c518" },
    { tier: "SILVER SPONSOR", status: "REVEALED SOON", dot: "#d8ff00" },
    { tier: "TECH PARTNER", status: "COMING SOON", dot: "#aeaea8" },
  ],
  previous: [
    { tier: "PAST TITLE", status: "ADROSONIC", dot: "#e0492a" },
    { tier: "PAST TITLE", status: "AIMERZ.ai", dot: "#3b5bd9", domain: "aimerz.ai" },
    { tier: "PAST PARTNER", status: "VMWARE", dot: "#f5c518", domain: "vmware.com" },
    { tier: "PAST PARTNER", status: "JETBRAINS", dot: "#d8ff00", domain: "jetbrains.com" },
    { tier: "CODING PARTNER", status: "GEEKSFORGEEKS", dot: "#f5c518", domain: "geeksforgeeks.org" },
    { tier: "PLATFORM", status: "UNSTOP", dot: "#3b5bd9", domain: "unstop.com" },
    { tier: "ED-TECH", status: "CODING NINJAS", dot: "#e0492a", domain: "codingninjas.com" },
    { tier: "PRODUCT", status: "BALSAMIQ", dot: "#aeaea8", domain: "balsamiq.com" },
    { tier: "PRODUCT", status: "TASKADE", dot: "#d8ff00", domain: "taskade.com" },
    { tier: "SPONSOR", status: "PHOENIX GLOBAL", dot: "#f5c518", domain: "phoenixglobal.in" },
    { tier: "SPONSOR", status: "FLOXUS", dot: "#3b5bd9", domain: "floxus.co" },
    { tier: "SPONSOR", status: "FOXMULA", dot: "#aeaea8", domain: "foxmula.com" },
    { tier: "CERT PARTNER", status: "GIVE MY CERTIFICATE", dot: "#d8ff00", domain: "givemycertificate.com" },
    { tier: "AI PARTNER", status: "TMLC", dot: "#e0492a" },
    { tier: "SPONSOR", status: "MINDYOURLOGIC", dot: "#f5c518", domain: "mindyourlogic.com" },
    { tier: "SPONSOR", status: "FOREIGNADMITS", dot: "#3b5bd9", domain: "foreignadmits.com" },
    { tier: "DATA PARTNER", status: "DPHI", dot: "#d8ff00", domain: "dphi.tech" },
    { tier: "SPONSOR", status: "CODE WARRIORS", dot: "#aeaea8", domain: "codewarriors.in" },
    { tier: "SPONSOR", status: "DEVS DUNGEON", dot: "#e0492a" },
    { tier: "SPONSOR", status: "INMOVIDU", dot: "#f5c518" },
    { tier: "MEDIA PARTNER", status: "NERD FOR TECH", dot: "#aeaea8" },
  ],
};

/* ---------- What's on (feature grid) ---------- */
export const WHATS_ON_TITLE = "WHAT'S ON";
export const WHATS_ON = [
  { n: "01", tag: "HACK", title: "Hack & Forge", body: "A 24-hour flagship hackathon built around open-ended problems, rapid experimentation, and working open-source prototypes." },
  { n: "02", tag: "COMPETE", title: "Coder's Cup", body: "Competitive programming contest advancing the top two coders from four groups of ten into intense one-on-one coding duels." },
  { n: "03", tag: "LISTEN", title: "Speaker's Session", body: "Renowned leaders in tech and data science share industry trends and engage directly with 500+ attendees in live Q&A." },
  { n: "04", tag: "PROMPT", title: "Render Replicas", body: "Recreate an original target image in one hour using precision AI prompt engineering — solo or in teams of up to two." },
  { n: "05", tag: "STRATEGY", title: "Feature Selection Relay", body: "Two-round physical strategy challenge for squads of 3–5 combining a high-speed dash for high-impact features with objective matching." },
  { n: "06", tag: "EXPLORE", title: "Summit Tracks & Legacy", body: "Uniting 1,000+ registrations and 3,000+ students across BIT Mesra — alongside Tech Quiz, Power Plot, Treasure Trail, and Data Hunt." },
];

/* ---------- Events (the pinned, scrolling cases) ---------- */
export const EVENTS_SECTION = {
  title: "EVENTS",
  introTitle: "Compete, code and build.",
  introBody: "From the 24-hour Hack & Forge hackathon to Coder's Cup duels, Render Replicas, Feature Selection Relay, and Speaker's Sessions.",
};

export const EVENTS = {
  datathon: {
    title: "Hack & Forge",
    body: "The soul of the Data Science Summit. Take on an open-ended problem statement, build with open-source stacks, and ship under 24-hour pressure.",
    panel: "HACK & FORGE · 24H",
    status: "OPEN SOURCE",
    metrics: [["DURATION", "24 HRS"], ["INIT ROUND", "50 Qs"], ["PRIZE POOL", "₹50K"]] as [string, string][],
    flow: ["IDEATE", "BUILD", "SHIP"],
  },
  workshops: {
    title: "Speaker's Session",
    body: "A leading figure in tech and data science joins BIT Mesra for insights on industry trends and a direct audience Q&A.",
    panel: "KEYNOTE · Q&A",
    status: "500+ EXPECTED",
    rows: [
      ["Guest", "Industry & AI pioneers"],
      ["Format", "Keynote + live audience Q&A"],
      ["Audience", "500+ expected attendees"],
    ] as [string, string][],
  },
  viz: {
    title: "Coder's Cup",
    body: "Four groups of ten battle in speed and accuracy before the top two from each group advance into elite one-on-one coding duels.",
    panel: "CP CONTEST · BRACKET",
    status: "ELITE DUELS",
    metrics: [["GROUPS", "4 × 10"], ["ELITE", "TOP 8"], ["FINALS", "1v1"]] as [string, string][],
  },
  more: {
    title: "Render Replicas & Relay",
    body: "One-hour AI prompt replication in Render Replicas, plus Feature Selection Relay — alongside Tech Quiz, Power Plot, and Treasure Trail.",
    button: "View All Events",
    note: "+ 1,000+ expected regs",
  },
};

/* ---------- How to take part ---------- */
export const STEPS_TITLE = "HOW TO TAKE PART";
export const STEPS = [
  { title: "Register", body: "Sign up for DSS'27 (Jan 22–24) on your own or with a team matching each competition." },
  { title: "Pick Your Events", body: "Enter Hack & Forge, Coder's Cup, Render Replicas (1–2), Feature Selection Relay (3–5), and keynotes." },
  { title: "Compete at BIT Mesra", body: "Show up at BIT Mesra's 750-acre campus, collaborate with mentors, solve real challenges, and win." },
];

/* ---------- Tools network ---------- */
export const TOOLS = {
  line1: ["BUILT ON THE ", "TOOLS", ""],
  line2: ["YOU ", "KNOW", "."],
  sub: "Challenges and open-source builds spanning Linear Algebra, Probability, ML, Deep Learning, AI prompting, and competitive programming.",
};

/* ---------- Past Competitions (uses the Passes card layout & design language) ---------- */
export const PASSES = {
  title: "Past competitions that set the bar.",
  sub: "From 24-hour Hackathons and 12-hour Power Plot sprints to Data Hunt, Data Charades, Tech Quiz, and Coder's Cup.",
  toggleOff: "DSS '24",
  toggleOn: "DSS '23",
  badge: "FLAGSHIP",
  kicker: "PAST EDITION",
  plans: [
    {
      name: "Data Hunt & Charades",
      price: "200+",
      period: "/players",
      description: "Campus hunt & data charades (DSS '23).",
      features: [
        "Data Hunt · teams 1–3 (₹4K)",
        "Data Charades · CAT Hall (₹5K)",
        "200+ players across campus",
      ],
      button: "Explore Events",
      href: "#events",
      kicker: "PAST · DSS '23",
    },
    {
      name: "Hack & Forge",
      earlyName: "Power Plot",
      price: "₹50K",
      earlyPrice: "₹10K",
      period: "/prizes",
      description: "24-hour open-source hackathon.",
      earlyDescription: "12-hour dataset storytelling sprint.",
      features: [
        "50-Q ML, DL & Math qualifier",
        "2-day open-source final build",
        "Open-ended real-world track",
        "Hybrid · Powered by AIMERZ.ai",
      ],
      earlyFeatures: [
        "Real dataset visual insights",
        "12-hour intensive analysis",
        "Teams 2–3 · Venue 233/237",
        "Judged on clarity & slides",
      ],
      button: "Explore Events",
      href: "#events",
    },
    {
      name: "Quiz, Trail & Coder's Cup",
      price: "4×10",
      period: "/brackets",
      description: "DS quiz, campus trail & 1v1 duels.",
      features: [
        "Tech Quiz · logic & ML basics",
        "Treasure Trail · Mehak Canteen",
        "Coder's Cup · top 2 per group",
        "Final 1-on-1 coding duels",
      ],
      button: "Explore Events",
      href: "#events",
      kicker: "PAST · DSS '24",
    },
  ],
};

/* ---------- Past Speakers ("VOICES" section) ---------- */
export const TESTIMONIALS_TITLE = "VOICES";
export const TESTIMONIALS_META = {
  kicker: "PAST SPEAKERS · INDUSTRY & AI PIONEERS",
  archiveTag: "DSS ARCHIVE",
};
export const TESTIMONIALS = [
  {
    name: "Viral Shah",
    role: "Co-founder & CEO, JuliaHub · Past Speaker",
    quote: "Co-founder and CEO of JuliaHub, bringing open-source scientific computing and numerical AI to the DSS stage.",
    photo: "/images/speakers/viral-shah.jpg",
    alt: "Portrait of Viral Shah, Co-founder and CEO of JuliaHub",
  },
  {
    name: "Danny Ma",
    role: "Principal AI Engineer, LUMOS · Author · Past Speaker",
    quote: "Principal AI Engineer at LUMOS, mentor, and author guiding students from fundamentals to real-world machine learning.",
    photo: "/images/speakers/danny-ma.jpg",
    alt: "Portrait of Danny Ma, Principal AI Engineer at LUMOS",
  },
  {
    name: "Vijay Pravin",
    role: "Founder & CEO, Bitscrunch · Past Speaker",
    quote: "Founder and CEO of Bitscrunch, sharing practical lessons from scaling AI-driven data and blockchain analytics.",
    photo: "/images/speakers/vijay-pravin.jpg",
    alt: "Portrait of Vijay Pravin, Founder and CEO of Bitscrunch",
  },
  {
    name: "Joshua Starmer",
    role: "Founder & CEO, StatQuest · Past Speaker",
    quote: "Founder and CEO of StatQuest, breaking down statistics and machine learning intuition into clear, visual foundations.",
    photo: "/images/speakers/joshua-starmer.jpg",
    alt: "Portrait of Joshua Starmer, Founder and CEO of StatQuest",
  },
  {
    name: "Krish Naik",
    role: "Co-founder, iNeuron · Educator · Past Speaker",
    quote: "Co-founder of iNeuron and renowned AI mentor, helping thousands bridge deep learning theory with production engineering.",
    photo: "/images/speakers/krish-naik.jpg",
    alt: "Portrait of Krish Naik, Co-founder of iNeuron and AI educator",
  },
  {
    name: "Usha Rengaraju",
    role: "Chief Data Scientist & Founder, NeuroAI · Past Speaker",
    quote: "Chief Data Scientist, Kaggle Grandmaster, and NeuroAI founder inspiring applied research across neuro-inspired AI.",
    photo: "/images/speakers/usha-rengaraju.jpg",
    alt: "Portrait of Usha Rengaraju, Chief Data Scientist and Founder of NeuroAI",
  },
  {
    name: "Dipanjan Sarkar",
    role: "ML Expert & Lead Data Scientist, SIT Academy · Past Speaker",
    quote: "Machine learning practitioner, author, and Lead Data Scientist sharing end-to-end applied NLP and enterprise AI patterns.",
    photo: "/images/speakers/dipanjan-sarkar.jpg",
    alt: "Portrait of Dipanjan Sarkar, ML Expert and Lead Data Scientist",
  },
  {
    name: "Shikhar Goel",
    role: "CTO, GeeksforGeeks · Past Speaker",
    quote: "CTO at GeeksforGeeks, offering engineering perspective on scalable platforms, problem-solving culture, and tech careers.",
    photo: "/images/speakers/shikhar-goel.jpg",
    alt: "Portrait of Shikhar Goel, CTO at GeeksforGeeks",
  },
  {
    name: "Vishwa Mohan",
    role: "Co-founder, AIMERZ.ai · Ex-LinkedIn · Past Speaker",
    quote: "Co-founder of AIMERZ.ai and former engineering leader at LinkedIn, Walmart, and PayPal on modern AI career readiness.",
    photo: "/images/speakers/vishwa-mohan.jpg",
    alt: "Portrait of Vishwa Mohan, Co-founder of AIMERZ.ai",
  },
  {
    name: "Neeraj Kumar",
    role: "Director – Solutions Engineering, Adrosonic · Past Speaker",
    quote: "Director of Solutions Engineering at Adrosonic, connecting campus innovators with enterprise analytics and consulting leadership.",
    photo: "/images/speakers/neeraj-kumar.jpg",
    alt: "Portrait of Neeraj Kumar, Director of Solutions Engineering at Adrosonic",
  },
  {
    name: "Shridhar Mankar",
    role: "Founder & Educator, 5 Minutes Engineering · Past Speaker",
    quote: "Founder of 5 Minutes Engineering, distilling computer science and machine learning concepts for fast-learning engineers.",
    photo: "/images/speakers/shridhar-mankar.jpg",
    alt: "Portrait of Shridhar Mankar, Founder of 5 Minutes Engineering",
  },
  {
    name: "Siddhartha Samant",
    role: "AI Lead, Deloitte · Past Speaker",
    quote: "AI Lead at Deloitte, unpacking how large-scale applied intelligence moves from experimental notebooks into real workflows.",
    photo: "/images/speakers/siddhartha-samant.jpg",
    alt: "Portrait of Siddhartha Samant, AI Lead at Deloitte",
  },
  {
    name: "Saurabh Shahane",
    role: "Kaggle Grandmaster · Founder & CEO, TMLC · Past Speaker",
    quote: "Kaggle Grandmaster and TMLC Founder & CEO sharing competitive ML workflows, feature discipline, and experimentation.",
    photo: "/images/speakers/saurabh-shahane.jpg",
    alt: "Portrait of Saurabh Shahane, Kaggle Grandmaster and Founder of TMLC",
  },
  {
    name: "Nikhil Saini",
    role: "Founder & CEO, Iris Aerial Innovations · Past Speaker",
    quote: "Founder and CEO of Iris Aerial Innovations and Bixtop.com, exploring autonomous systems and deep-tech entrepreneurship.",
    photo: "/images/speakers/nikhil-saini.jpg",
    alt: "Portrait of Nikhil Saini, Founder and CEO of Iris Aerial Innovations",
  },
];

/* ---------- Closing call to action ---------- */
export const CTA = {
  headline: "Your data story starts here",
  body: "Join Data Science Summit '27 from Jan 22–24 at BIT Mesra — three days of Hack & Forge, Coder's Cup, Render Replicas, and keynote talks.",
  primary: { label: "Explore Events", href: "#events" },
  secondary: { label: "Contact Us", href: "#contact" },
};

/* ---------- FAQ ---------- */
export const FAQ_TITLE = "Got questions? We’ve got answers.";
export const FAQS: [string, string][] = [
  ["When and where is DSS'27 hosted?", "Data Science Summit '27 takes place January 22–24, 2027 at Birla Institute of Technology, Mesra, Ranchi."],
  ["What is Hack & Forge?", "Our 24-hour flagship hackathon featuring an initial 50-question round across Linear Algebra, Probability, ML, and Deep Learning, followed by an open-source prototype build."],
  ["What are the team sizes?", "Render Replicas is open solo or in teams of 2, Feature Selection Relay is built for squads of 3–5, and Coder's Cup runs individual brackets into 1v1 duels."],
  ["Will I get a certificate?", "Participants across summit events and competitions receive verified certificates, with merit awards for finalists and winners."],
  ["Who organizes Data Science Summit '27?", "Society for Data Science (SDS), BIT Mesra — founded in 2019 as BIT Mesra's hub for data science, machine learning, and AI."],
  ["Who can I contact for queries or sponsorships?", "Email sds@bitmesra.ac.in or reach Vedant Pasari (7488775047), Aditi Kumari (9835274907), or Vatsalya Brahmatmaj (8235168840)."],
];

/* ---------- Footer ---------- */
export const FOOTER = {
  wordmark: "DSS'27",
  tagline: "Data Science Summit '27, by SDS BIT Mesra.",
  email: "sds@bitmesra.ac.in",
  address: "BIT Mesra, Ranchi — Jharkhand, India",
  pages: [
    { label: "About", href: "#about" },
    { label: "Contests", href: "#past-competitions" },
    { label: "FAQs", href: "#faqs" },
  ],
  resources: [
    { label: "Events", href: "#events" },
    { label: "Voices", href: "#testimonials" },
  ],
  socials: [
    { label: "Instagram @sds.bitm", href: "https://www.instagram.com/sds.bitm/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/society-for-data-science-bit-mesra" },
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
      prompt: "Shortlist finalists for Hack & Forge.",
      plan: ["Score initial 50-Q round", "Audit open-source builds", "Evaluate prototype impact", "Publish finalist teams"],
    },
    {
      prompt: "Seed brackets for Coder's Cup.",
      plan: ["Split 4 groups of 10 coders", "Advance top 2 per group", "Match elite 1v1 duels", "Share bracket insights"],
    },
  ],
};
