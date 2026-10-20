export type ProjectImage = {
  src: string; alt: string; label: string;
  kind?: "screenshot" | "recording" | "illustration";
  width?: number; height?: number;
  crop?: { x: number; y: number; width: number; height: number };
};
export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  placement?: string;
  summary: string;
  description: string;
  contribution: string;
  stack: string[];
  highlights: string[];
  images: ProjectImage[];
  preview?: ProjectImage;
  codeUrl?: string;
  recordingUrl?: string;
  liveUrl?: string;
  devpostUrl?: string;
  youtubeId?: string;
  technicalSections?: { title: string; body: string }[];
  benchmark?: {
    context: string;
    rows: { metric: string; before: string; after: string }[];
    note: string;
  };
};

export const projects: Project[] = [
  {
    slug: "headroom", title: "Headroom", subtitle: "Cash-flow planning & AI benchmarking",
    category: "LA AI Hacks",
    summary: "Helps small businesses take on new jobs by forecasting cash shortfalls and finding payment-term changes that keep payroll and bills covered.",
    description: "Headroom helps small businesses answer a practical question: can we take on this job and still cover payroll, suppliers and other bills? It brings together company books, reviewed contract terms and supporting evidence to model when money comes in and goes out. When a job creates a cash shortfall, it shows why and finds the smallest supported payment-timing change within the allowed options, such as moving part of the final payment into an upfront deposit without changing the contract total. AI helps interpret evidence; a deterministic engine calculates the cash scenarios, and proposed terms remain subject to owner review. The demo uses synthetic books and constructed scenarios.",
    contribution: "I worked on the benchmarking for Headroom.",
    stack: ["Next.js", "React", "TypeScript"],
    highlights: [
      "Trace cash shortfalls to dated commitments and payment terms across collection scenarios.",
      "Explore deposit and installment adjustments while preserving the total contract value.",
      "Flag missing or conflicting evidence instead of treating unknown information as cash in the bank.",
      "Benchmark evidence-checking changes against a fixed evaluator, comparing correctness, model requests, tokens and request time.",
    ],
    technicalSections: [
      { title: "Contract extraction and evidence", body: "The team fine-tuned Qwen through Veri to propose structured payment rules, including amount references, AND/OR conditions and invoice timing. Schema, reference and business-rule checks precede owner review. TypeSafe's Jev evaluates whether supporting evidence satisfies a prerequisite, leaves it unknown or conflicts with it." },
      { title: "Deterministic cash-flow engine", body: "A TypeScript engine models dated obligations using integer cents, conservative ordering for same-day events and bounded joint scenarios. Invoice eligibility, invoice issuance, payment due dates and bank settlement are separate events. Proposed timing adjustments preserve the contract total and are checked against every declared scenario." },
      { title: "Benchmarking approach", body: "The MetaHarness uses Claude to propose bounded changes to evidence selection, batching and dependency-aware caching. A separate fixed evaluator checks correctness and useful coverage before accepting a candidate. Candidates cannot change the expected answers, financial rules or pass criteria. Recorded experiments compare model requests, token usage and request time alongside answer quality." },
      { title: "Quality gates and limitations", body: "The extraction evaluation compares models on the same untouched synthetic clauses, prompts, schema and decoding settings. The V5 candidate improved some measures but failed the fixed promotion gate, so the cash demo retains reviewed inputs. The public app replays recorded provider experiments; visitors do not launch training jobs or spend model credits." },
    ],
    benchmark: {
      context: "The recorded Jev 1.14 component test covered seven simulated updates and 21 scored evidence checks.",
      rows: [
        { metric: "Evidence checks scored correct", before: "20 / 21", after: "20 / 21" },
        { metric: "Model requests", before: "18", after: "6" },
        { metric: "Input tokens", before: "12,666", after: "3,998" },
        { metric: "Summed model-request time", before: "2,771 ms", after: "832 ms" },
      ],
      note: "One error remained in each run. These are recorded component results, not end-to-end app latency, customer savings or general model accuracy.",
    },
    images: [
      { src: "/projects/headroom-benchmark.png", alt: "Headroom benchmark slide comparing correctness, model requests, tokens and request time in a recorded Jev component test", label: "Recorded benchmark results", kind: "screenshot", width: 1800, height: 1200 },
    ],
    devpostUrl: "https://devpost.com/software/headroom-dcu618",
    youtubeId: "e6aDBxKzKCQ",
    codeUrl: "https://github.com/ManagementMO/headroom",
    liveUrl: "https://headroom-lahacks.vercel.app",
  },
  {
    slug: "aipm", title: "Quantitative Portfolio Engine", subtitle: "Portfolio analytics",
    category: "Personal project", summary: "Risk decomposition, factor screening and institutional flow analysis for an equity book I trade with my own capital.",
    description: "Risk decomposition, factor screening and institutional flow analysis for an equity book I trade with my own capital.",
    contribution: "I built the Next.js frontend and Python/FastAPI backend. Portfolio calculations run through the API; scheduled jobs handle screening and research, with results stored in Postgres.",
    stack: ["Next.js", "FastAPI", "PostgreSQL"],
    highlights: ["Compare capital weights with each position’s contribution to portfolio risk.", "Screen stocks and review results in a dedicated dashboard.", "Turn institutional research into structured information for review."],
    images: [
      { src: "/projects/aipm-portfolio.png", alt: "AIPM portfolio overview and risk contribution dashboard", label: "Portfolio" },
      { src: "/projects/aipm-screener.png", alt: "AIPM stock screener dashboard", label: "Screener" },
      { src: "/projects/aipm-research.png", alt: "AIPM institutional research pipeline settings", label: "Research" },
    ],
    preview: { src: "/projects/aipm-portfolio.png", alt: "Portfolio risk metrics and position-level weights", label: "Portfolio risk", width: 1913, height: 874, crop: { x: 808, y: 170, width: 1075, height: 470 } },
  },
  {
    slug: "bs-liquidity", title: "Index CFD Position Calculator", subtitle: "Position sizing & market dashboard",
    category: "Personal project",
    summary: "A position-sizing calculator I use for index CFD trades, with risk, stop-loss and take-profit inputs, a daily stock heatmap and market news.",
    description: "I use this calculator to size my index CFD trades around my account balance, risk limit, entry price and stop-loss, with a take-profit input for planning the trade. The dashboard brings together a daily stock heatmap, an S&P overview and market news.",
    contribution: "I built the position-sizing calculator and market dashboard for my own trading workflow.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    highlights: ["Calculate position size from account balance, risk percentage, entry and stop-loss.", "Plan trades with stop-loss and take-profit inputs.", "Review daily stock moves, the S&P overview and market news in one dashboard."],
    images: [
      { src: "/projects/bs-liquidity-calculator.png", alt: "Index CFD position calculator with illustrative inputs and a calculated position size", label: "Calculator · example inputs", kind: "screenshot", width: 1440, height: 1000, crop: { x: 0, y: 64, width: 1425, height: 872 } },
      { src: "/projects/bs-liquidity-markets.png", alt: "Market dashboard with an S&P chart, daily stock heatmap and news", label: "Market dashboard", kind: "screenshot", width: 1440, height: 1000 },
    ],
    preview: { src: "/projects/bs-liquidity-markets.png", alt: "S&P chart and daily stock-market heatmap", label: "Market dashboard", width: 1440, height: 1000, crop: { x: 30, y: 108, width: 1365, height: 650 } },
    liveUrl: "https://bs-liquidity.com/",
  },
  {
    slug: "rewards-engine", title: "Credit Card Rewards Simulator", subtitle: "Canadian credit-card rewards",
    category: "Personal project", summary: "A concurrent Monte Carlo simulator evaluating credit-card rewards across 50,000 synthetic households and 286 wallet combinations.",
    description: "A concurrent Monte Carlo simulator evaluating credit-card rewards across 50,000 synthetic households and 286 wallet combinations.",
    contribution: "I built the rewards evaluation engine and its card-rule definitions in Go. The project explores wallet comparisons and household simulations.",
    stack: ["Go", "Docker"],
    highlights: ["Evaluate category rewards while accounting for spending caps and annual fees.", "Keep card definitions separate from the evaluation logic.", "Compare rewards across different spending profiles."],
    images: [{ src: "/projects/rewards-flow.svg", alt: "Illustrated simulation workflow: household spending, card rules, and wallet comparisons", label: "Simulation workflow", kind: "illustration", width: 1200, height: 720 }], codeUrl: "https://github.com/edwin-lin777/credit-card",
  },
  {
    slug: "steel-imports", title: "Steel Imports", subtitle: "Emissions vs. Shipping Cost Optimizer",
    category: "MIT Energy and Climate Hacks", summary: "Shipping cost meets carbon cost.",
    placement: "Semi-finalists",
    description: "A full-stack app for Array Technologies that compares the CO₂ emissions and shipping costs of HRC steel imports. Built with Team Diluted at the MIT Energy and Climate Hack.",
    contribution: "I built the Next.js frontend and interactive dashboards, and connected them to our Python backend through FastAPI.",
    stack: ["Next.js", "Python", "FastAPI"],
    highlights: ["Compare import options by shipping cost and emissions.", "Explore route and supplier information through interactive dashboards.", "Make the tradeoff between monetary cost and carbon emissions easier to understand."],
    images: [
      { src: "/projects/steel-imports-map.png", alt: "Steel import optimizer showing cost and emissions inputs beside a world map", label: "Route map · recording still", kind: "recording", width: 2448, height: 1440, crop: { x: 315, y: 390, width: 2100, height: 890 } },
      { src: "/projects/steel-imports-analysis.png", alt: "Steel import recommendation with shipping cost and carbon emissions breakdowns", label: "Cost comparison · recording still", kind: "recording", width: 2448, height: 1440, crop: { x: 315, y: 200, width: 2100, height: 1180 } },
    ],
    recordingUrl: "https://www.dropbox.com/scl/fi/a2fa1pcopr646x02hvsaj/MIT-Energy-Climate-Hacks.mp4?rlkey=wjh1e5pb6db744yscz2sco3o9&dl=0",
  },
  {
    slug: "navis", title: "Navi$", subtitle: "Energy subsidy matching",
    category: "Hack the Globe", summary: "Energy support, easier to find.",
    placement: "3rd place",
    description: "A platform that matches households with energy subsidies through rules-based eligibility and a dashboard that makes next steps clear. Our team placed third out of 50 teams at Hack the Globe.",
    contribution: "The project combines an eligibility questionnaire with a dashboard of relevant programs, estimated savings, and application steps.",
    stack: ["Next.js"],
    highlights: ["Match household information with energy-program eligibility rules.", "Bring eligible programs and next steps into one dashboard.", "Help users track application progress and required documents."],
    images: [
      { src: "/projects/navis-benefits.png", alt: "Navi$ demo dashboard showing eligible energy programs and potential savings", label: "Energy benefits · recording still", kind: "recording", width: 1920, height: 1080, crop: { x: 263, y: 280, width: 1378, height: 690 } },
      { src: "/projects/navis-admin.png", alt: "Navi$ demo administration dashboard with enrollment charts", label: "Program dashboard · recording still", kind: "recording", width: 1920, height: 1080, crop: { x: 43, y: 153, width: 1820, height: 927 } },
    ],
    recordingUrl: "https://www.dropbox.com/scl/fi/iiivp9inf0mgq8yc6tnpf/Demo.mp4?rlkey=er9d330avb4355cqd366grap0&dl=0",
  },
];

// Upcoming placeholders stay separate from completed work and have no detail routes.
export const upcomingProjects = [
  { name: "Cal Hacks", note: "Project to come after the hackathon." },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
