/* ============================================================================
   CONTENT - single source of truth. Real data, wired from personal details.
   Edit here; nothing else needs to change.
   ============================================================================ */

export const site = {
  name: "Parth Pawar",
  firstName: "Parth",
  lastName: "Pawar",
  role: "AI/ML engineering student",
  eyebrow: "Engineer · Builder · Entrepreneur",
  tagline:
    "I build intelligent products and turn ideas into impact. Exploring machine learning, building practical products, and experimenting with technology that solves real problems.",
  location: "Pune",
  email: "parthpawarsnap11@gmail.com",
  // Opens a Gmail compose window — works even when the visitor has no
  // desktop mail app set up (plain mailto: links silently do nothing there).
  emailHref:
    "https://mail.google.com/mail/?view=cm&fs=1&to=parthpawarsnap11@gmail.com",
  resume: "/ParthPawar-Resume.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/parthpawarsnap11-create" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/parth-pawar-221a2b335/" },
    { label: "Instagram", href: "https://www.instagram.com/parth__pawar_1/" },
    { label: "Resume", href: "/ParthPawar-Resume.pdf" },
    {
      label: "Email",
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=parthpawarsnap11@gmail.com",
    },
  ],
};

export const nav = [
  { label: "About", href: "/#about" },
  { label: "Work", href: "/#work" },
  { label: "Stack", href: "/#stack" },
  { label: "Contact", href: "/#contact" },
];

/* --- ABOUT / PHILOSOPHY --------------------------------------------------- */
export const about = {
  paragraphs: [
    "I build intelligent products and turn ideas into impact. An AI/ML engineering student exploring machine learning, building practical products, and experimenting with technology that solves real problems.",
    "A few different roles, one common thread: understanding what needs to work, then helping make it work. I co-founded FundNexus, run operations for a campus D2C venture, and invented AdvanceMask, which represented India at Jigyasa 2022.",
  ],
};

/* --- EXPERIENCE (every place, shown) -------------------------------------- */
export type ExperienceItem = { role: string; org: string; note: string; when: string; link?: string };
export const experience: ExperienceItem[] = [
  {
    role: "Co-Founder & CMO",
    org: "FundNexus Pvt. Ltd.",
    note: "Marketing for a startup–investor platform: 13-member team, 60+ startups, 30+ investors.",
    when: "2025 - now",
  },
  {
    role: "Head of Operations",
    org: "D2C Operations",
    note: "Campus D2C venture: 100+ monthly orders, 100% fulfilment.",
    when: "2025 - now",
  },
  {
    role: "Inventor & Innovation Lead",
    org: "AdvanceMask",
    note: "Protective mask, patent filed. 2nd internationally at Jigyasa 2022.",
    when: "2020 - now",
  },
  {
    role: "B.Tech, AI & Machine Learning",
    org: "Vijaybhoomi University",
    note: "Bachelor's in Artificial Intelligence & Machine Learning.",
    when: "Current",
  },
];

/* --- FRAMEWORK: "how I build" --------------------------------------------- */
export type Stage = { index: string; name: string; line: string; detail: string };
export const framework: { heading: string; intro: string; stages: Stage[] } = {
  heading: "Good work starts with good questions.",
  intro:
    "I like understanding the problem before reaching for a tool. Then I build, test, learn from what breaks, and keep improving.",
  stages: [
    {
      index: "01",
      name: "Understand the problem",
      line: "Research the real need before choosing a solution.",
      detail:
        "Start with the people and the context. A clear problem makes the technical decisions that follow more useful.",
    },
    {
      index: "02",
      name: "Build and experiment",
      line: "Turn ideas into prototypes and test assumptions.",
      detail:
        "Make the idea tangible, try it in code, and learn from what happens when it meets real constraints.",
    },
    {
      index: "03",
      name: "Learn and iterate",
      line: "Evaluate the result, then make the next version better.",
      detail:
        "Look closely at what worked and what did not. Use those lessons to improve the product and the process.",
    },
  ],
};

/* --- PROJECTS ------------------------------------------------------------- */
export type Project = {
  slug: string;
  name: string;
  kind: string;
  year: string;
  role: string;
  stack: string[];
  repo?: string;
  site?: string;
  blurb: string;
  caseStudy: {
    problem: string;
    process: string[];
    outcome: string;
    highlights: string[];
    metrics: { value: string; label: string }[];
  };
};

export const githubProfile = "https://github.com/parthpawarsnap11-create";

export const projects: Project[] = [
  {
    slug: "eeg-analysis",
    name: "EEG Data Analysis",
    kind: "Machine learning · Research",
    year: "2025–26",
    role: "Research & implementation",
    stack: ["Python", "NumPy", "Clustering", "Decision trees"],
    blurb:
      "Agglomerative hierarchical clustering, implemented from scratch on the Bangalore EEG Epilepsy Dataset, with a decision-tree surrogate that explains every cluster.",
    caseStudy: {
      problem:
        "Clustering EEG recordings can surface structure in the signal, but a cluster label on its own explains nothing. On the Bangalore EEG Epilepsy Dataset the useful question is not only which recordings group together, but why.",
      process: [
        "Worked with the Bangalore EEG Epilepsy Dataset, preparing the recordings for unsupervised analysis in Python and NumPy.",
        "Implemented agglomerative hierarchical clustering from scratch rather than calling a library, so every merge step is visible and understood.",
        "Built the cluster hierarchy bottom-up and assigned cluster labels from it.",
        "Trained a decision-tree surrogate on those labels to explain the cluster assignments as readable rules.",
        "Measured how closely the surrogate agrees with the clustering, and reported it honestly as label agreement, not diagnosis.",
      ],
      outcome:
        "A from-scratch clustering pipeline with an interpretable layer on top. The surrogate reports 96–97% accuracy: agreement with the project's own cluster labels, not clinical diagnostic accuracy.",
      highlights: [
        "Agglomerative hierarchical clustering, from scratch",
        "Bangalore EEG Epilepsy Dataset",
        "Decision-tree surrogate for explainability",
        "Python + NumPy",
        "96–97% surrogate agreement with cluster labels",
        "Not a clinical diagnostic claim",
      ],
      metrics: [
        { value: "96–97%", label: "surrogate agreement" },
        { value: "1", label: "EEG dataset, end to end" },
        { value: "2", label: "models: clusterer + surrogate" },
      ],
    },
  },
  {
    slug: "campusfix",
    name: "CampusFix",
    kind: "HCI · UX research",
    year: "2025–26",
    role: "HCI research & IA",
    stack: ["HCI research", "Information architecture", "UX"],
    repo: "https://github.com/parthpawarsnap11-create/CampusFix",
    blurb:
      "Hostel complaints, understood from the student's side first, then shaped into an information architecture that makes reporting a problem simple.",
    caseStudy: {
      problem:
        "Hostel complaints are a daily frustration for students, and the way they are raised is rarely designed around the people who raise them. Before designing anything, the problem itself had to be understood.",
      process: [
        "Started with the student problem: how hostel complaints are raised today and where the process breaks.",
        "Gathered research on the complaint experience from the students who live it.",
        "Made sense of the research, turning scattered observations into clear patterns and needs.",
        "Mapped the complaint journey end to end, from noticing an issue to seeing it resolved.",
        "Designed the information architecture so the structure follows how students think.",
      ],
      outcome:
        "A research-backed information architecture for hostel complaints: a structure built from the students' real problem rather than assumptions.",
      highlights: [
        "HCI research",
        "Student complaint journey",
        "Research synthesis",
        "Information architecture",
        "UX design",
        "Open repository",
      ],
      metrics: [
        { value: "HCI", label: "research-led" },
        { value: "IA", label: "information architecture" },
        { value: "1", label: "complaint journey mapped" },
      ],
    },
  },
  {
    slug: "totp-authenticator",
    name: "TOTP Authenticator",
    kind: "Security · Python",
    year: "2025–26",
    role: "Design & build",
    stack: ["Python", "TOTP", "RFC 6238"],
    blurb:
      "A command-line project exploring time-based one-time password generation with RFC 6238, inspired by familiar 2FA apps.",
    caseStudy: {
      problem:
        "Two-factor apps are everywhere, but the mechanism behind them is usually a black box. Understanding it means building it: a shared secret, the current time, and a standard that turns both into a short-lived code.",
      process: [
        "Studied RFC 6238, the standard that defines time-based one-time passwords.",
        "Built the generator as a Python command-line tool.",
        "Derived each code from a shared secret and the current time step, so codes expire on their own.",
        "Modelled the flow on familiar 2FA apps, so the output matches what people already use.",
        "Kept it small and readable: a project for understanding the protocol, not hiding it.",
      ],
      outcome:
        "A working command-line TOTP generator that follows RFC 6238, and a clear understanding of how everyday two-factor codes actually work.",
      highlights: [
        "RFC 6238 time-based one-time passwords",
        "Python command-line interface",
        "Shared secret + time step",
        "Inspired by familiar 2FA apps",
      ],
      metrics: [
        { value: "RFC 6238", label: "standard followed" },
        { value: "CLI", label: "command-line tool" },
        { value: "2FA", label: "inspired by" },
      ],
    },
  },
  {
    slug: "libraiq",
    name: "LibraIQ",
    kind: "Machine learning · Streamlit",
    year: "2025–26",
    role: "ML & dashboard",
    stack: ["Scikit-learn", "Pandas", "Streamlit"],
    repo: "https://github.com/parthpawarsnap11-create/library-book-demand-prediction",
    blurb:
      "A demand classifier for university library books. Compares models and presents High, Medium, or Low predictions in an interactive dashboard.",
    caseStudy: {
      problem:
        "A university library has to decide which books need more copies and which sit on the shelf. Without a prediction, those decisions are guesswork.",
      process: [
        "Prepared the library data with Pandas for a classification task.",
        "Framed demand as three classes: High, Medium, and Low.",
        "Trained and compared several Scikit-learn models instead of committing to one.",
        "Chose the model from that comparison.",
        "Wrapped the predictions in an interactive Streamlit dashboard.",
      ],
      outcome:
        "An interactive dashboard where a book's demand comes back as High, Medium, or Low, backed by a model chosen through comparison rather than assumption.",
      highlights: [
        "Book demand classification",
        "Model comparison with Scikit-learn",
        "High / Medium / Low predictions",
        "Pandas data preparation",
        "Interactive Streamlit dashboard",
        "Open repository",
      ],
      metrics: [
        { value: "3", label: "demand classes" },
        { value: "multi", label: "models compared" },
        { value: "live", label: "Streamlit dashboard" },
      ],
    },
  },
  {
    slug: "advancemask",
    name: "AdvanceMask",
    kind: "Engineering · Innovation",
    year: "2020",
    role: "Inventor & innovation lead",
    stack: ["Product design", "Engineering", "Brushless motor", "Filtration"],
    blurb:
      "An advanced protective mask with a brushless motor, filtration system, and ergonomic design, taken through product design and engineering to a patent filing.",
    caseStudy: {
      problem:
        "During COVID-19, respiratory protection was a front-line problem. Ordinary masks left real gaps in protection, airflow, and comfort.",
      process: [
        "Conceptualised a protective mask built around active airflow rather than passive fabric.",
        "Engineered it with a brushless motor driving air through a filtration system.",
        "Shaped an ergonomic design meant to be worn for long periods.",
        "Facilitated deployment in hospital settings during the pandemic.",
        "Filed a patent on the design.",
      ],
      outcome:
        "Reported evaluation results indicated 76.42% protection. AdvanceMask took first place at Taluka, District, Divisional, State, and National levels, then represented India at Jigyasa 2022, placing second internationally.",
      highlights: [
        "Brushless motor + filtration system",
        "Ergonomic design",
        "Deployed in hospital settings",
        "Patent filed",
        "1st at Taluka, District, Divisional, State & National levels",
        "2nd internationally at Jigyasa 2022",
      ],
      metrics: [
        { value: "76.42%", label: "reported protection" },
        { value: "5", label: "first-place levels" },
        { value: "2nd", label: "internationally, Jigyasa 2022" },
      ],
    },
  },
];

/* Secondary work - listed, not full case studies. */
export const alsoBuilt: { name: string; blurb: string; repo?: string }[] = [
  { name: "FundNexus", blurb: "Startup–investor platform: a network of 60+ startups and 30+ investors." },
  { name: "Campus D2C", blurb: "Direct-to-room delivery of everyday essentials: 100+ orders a month, 100% fulfilment." },
];

/* --- TECH STACK (rendered as literal layers of the stack) ----------------- */
export const stack: { group: string; note: string; items: string[] }[] = [
  { group: "Programming & data", note: "Working with information.", items: ["Python", "Pandas", "NumPy", "Data analysis"] },
  {
    group: "Machine learning",
    note: "Modeling and evaluation.",
    items: ["Scikit-learn", "Classification", "Clustering", "Model evaluation", "Predictive analytics"],
  },
  { group: "Development", note: "Building and sharing.", items: ["Streamlit", "Git", "GitHub", "Jupyter Notebook"] },
  {
    group: "Product & UX",
    note: "Learning from people.",
    items: ["User research", "Information architecture", "Usability testing", "Product research"],
  },
];
