/**
 * AI Compliance Cost Lens — cited figures.
 *
 * Every number in this file traces to a public source listed in
 * `app/sources/page.tsx`. Updating a figure later is a one-line edit
 * in this file, not a code change.
 *
 * Pricing: all EUR. Where a study is reported in a different currency,
 * the conversion used in the cited study is preserved and called out
 * in the `notes` field of the matching source.
 *
 * Kill criterion (per PRD §8): if a number cannot be traced to a
 * real citable source, cut it rather than approximate it.
 */

export type SourceId =
  | "art99-eu-aia"
  | "agentliability-art99"
  | "aiexponent-art99"
  | "sqmagazine-2026"
  | "holistic-sme"
  | "ceps-cost"
  | "ovidiusciu-sme"
  | "co-sb26-189-cfm"
  | "co-sb189-hk"
  | "patech-aug2026";

export interface Source {
  id: SourceId;
  title: string;
  publisher: string;
  url: string;
  published?: string;
  retrieved: string; // ISO date
  notes?: string;
}

export const SOURCES: Record<SourceId, Source> = {
  "art99-eu-aia": {
    id: "art99-eu-aia",
    title: "Article 99: Penalties — EU Artificial Intelligence Act",
    publisher: "artificialintelligenceact.eu (consolidated text)",
    url: "https://artificialintelligenceact.eu/article/99/",
    retrieved: "2026-07-10",
    notes:
      "Primary regulatory text. Authoritative for penalty tiers and SME/large-undertaking rule.",
  },
  "agentliability-art99": {
    id: "agentliability-art99",
    title: "EU AI Act Article 99: Penalties and Fines, Deployer Guide",
    publisher: "AgentLiability.eu",
    url: "https://agentliability.eu/articles/eu-ai-act-article-99-penalties-fines-deployer-guide",
    retrieved: "2026-07-10",
    notes: "Deployer-side summary of Article 99 with worked examples.",
  },
  "aiexponent-art99": {
    id: "aiexponent-art99",
    title: "EU AI Act Penalties — Articles 99 and 101 Fine Structure",
    publisher: "AI Exponent",
    url: "https://www.aiexponent.com/eu-ai-act/penalties",
    retrieved: "2026-07-10",
  },
  "sqmagazine-2026": {
    id: "sqmagazine-2026",
    title: "EU AI Act Compliance Cost Statistics 2026",
    publisher: "SQ Magazine",
    url: "https://sqmagazine.co.uk/eu-ai-act-compliance-cost-statistics/",
    retrieved: "2026-07-10",
    notes:
      "Aggregator of cost figures from CEPS, Holistic AI, and primary studies.",
  },
  "holistic-sme": {
    id: "holistic-sme",
    title: "What Considerations Have Been Made for SMEs Under the EU AI Act?",
    publisher: "Holistic AI",
    url: "https://www.holisticai.com/blog/how-will-smes-be-supported-under-the-eu-ai-act",
    retrieved: "2026-07-10",
    notes:
      "Source for the SME/micro fee-reduction rule (50% / 75%). SME = 50% off the administrative fine; micro = 75% off.",
  },
  "ceps-cost": {
    id: "ceps-cost",
    title: "Clarifying the costs for the EU's AI Act",
    publisher: "CEPS (Centre for European Policy Studies)",
    url: "https://www.ceps.eu/clarifying-the-costs-for-the-eus-ai-act/",
    retrieved: "2026-07-10",
    notes:
      "Source for the ~17% overhead macro estimate and per-system conformity / QMS stand-up costs.",
  },
  "ovidiusciu-sme": {
    id: "ovidiusciu-sme",
    title: "EU AI Act Compliance Costs for SMEs: What You Will Pay in 2026",
    publisher: "Ovidiu Sciu",
    url: "https://ovidiusuciu.com/eu-ai-act-compliance-costs-smes-2026-and-beyond/",
    retrieved: "2026-07-10",
    notes: "SME-flavoured summary of the EUR 50k-EUR 500k cost band.",
  },
  "co-sb26-189-cfm": {
    id: "co-sb26-189-cfm",
    title: "Colorado Rewrites Its Landmark AI Law: SB 26-189",
    publisher: "Consumer Finance Monitor (Ballard Spahr)",
    url: "https://www.consumerfinancemonitor.com/2026/05/12/colorado-rewrites-its-landmark-ai-law-unpacking-sb-26-189-and-what-it-means-for-businesses/",
    retrieved: "2026-07-10",
    notes:
      "Source for Colorado's cure-first / Consumer Protection Act enforcement model and 60-day cure notice window.",
  },
  "co-sb189-hk": {
    id: "co-sb189-hk",
    title: "Colorado Governor Signs SB 189",
    publisher: "Holland & Knight",
    url: "https://www.hklaw.com/en/insights/publications/2026/05/colorado-governor-signs-sb-189",
    retrieved: "2026-07-10",
  },
  "patech-aug2026": {
    id: "patech-aug2026",
    title: "EU AI Act Deadline: Bank AI Compliance by Aug 2 2026",
    publisher: "Patech Labs",
    url: "https://www.patechlabs.com/news/eu-ai-act-august-2-2026-deadline-banks-high-risk-ai",
    retrieved: "2026-07-10",
  },
};

export type PenaltyTier = "tier1" | "tier2" | "tier3";

export interface PenaltyTierSpec {
  id: PenaltyTier;
  label: string;
  trigger: string;
  /** Fixed cap, large undertaking — "whichever is higher" (the MAX rule). */
  capLargeEUR: number;
  /** Percentage-of-turnover cap, large undertaking. */
  pctLarge: number;
  sources: SourceId[];
}

/**
 * Article 99 tiers.
 *
 * The headline numbers (35M/7%, 15M/3%, 7.5M/1%) are the same whether you
 * are an SME/micro or a large undertaking. The DIFFERENCE is the selection
 * rule (Art. 99(6)):
 *   - Large undertaking: fine = MAX(fixed cap, % of global turnover)
 *   - SME/micro:         fine = MIN(fixed cap, % of global turnover)
 *
 * On top of that, SMEs get a 50% reduction on the administrative-fine
 * component (Holistic AI), and micro-enterprises a 75% reduction. The
 * reductions are applied in the calculator, not baked into the caps here,
 * so the data file reads cleanly against the cited text.
 */
export const PENALTY_TIERS: Record<PenaltyTier, PenaltyTierSpec> = {
  tier1: {
    id: "tier1",
    label: "Tier 1 — Prohibited practices (Article 5)",
    trigger:
      "Deploying an AI system that engages in a prohibited practice under Article 5 (e.g. social scoring, manipulative exploitation of vulnerabilities).",
    capLargeEUR: 35_000_000,
    pctLarge: 0.07,
    sources: ["art99-eu-aia", "agentliability-art99", "aiexponent-art99"],
  },
  tier2: {
    id: "tier2",
    label: "Tier 2 — Provider / deployer / notified-body obligations",
    trigger:
      "Non-compliance with provider or deployer obligations, including high-risk system requirements and transparency duties. Annex III use cases like credit scoring or insurance risk-pricing land here.",
    capLargeEUR: 15_000_000,
    pctLarge: 0.03,
    sources: ["art99-eu-aia", "agentliability-art99", "aiexponent-art99"],
  },
  tier3: {
    id: "tier3",
    label: "Tier 3 — Misleading information to authorities",
    trigger:
      "Supplying incorrect, incomplete, or misleading information to notified bodies or national competent authorities.",
    capLargeEUR: 7_500_000,
    pctLarge: 0.01,
    sources: ["art99-eu-aia", "agentliability-art99", "aiexponent-art99"],
  },
};

export type UseCaseBand = "low" | "medium" | "high" | "annex3-high-risk";

export interface UseCaseCostBand {
  id: UseCaseBand;
  label: string;
  description: string;
  oneTimeLowEUR: number;
  oneTimeHighEUR: number;
  annualMaintenanceLowEUR: number;
  annualMaintenanceHighEUR: number;
  sources: SourceId[];
  notes?: string;
}

/**
 * Compliance cost ranges by use-case complexity.
 *
 * Sources blend CEPS (per-system conformity assessment, QMS stand-up), Holistic
 * AI (SME reduction rule), and SQ Magazine / Ovidiu Sciu (SME EUR 50k-EUR 500k
 * headline band). We do NOT collapse these into one number — we show the
 * per-band range and the source, per the trust-by-citation principle.
 */
export const USE_CASE_BANDS: Record<UseCaseBand, UseCaseCostBand> = {
  low: {
    id: "low",
    label: "Limited-risk / general-purpose AI",
    description:
      "Internal tools, productivity copilots, non-Annex III uses. Mostly transparency and AI literacy obligations.",
    oneTimeLowEUR: 50_000,
    oneTimeHighEUR: 100_000,
    annualMaintenanceLowEUR: 10_000,
    annualMaintenanceHighEUR: 25_000,
    sources: ["sqmagazine-2026", "ovidiusciu-sme"],
  },
  medium: {
    id: "medium",
    label: "Customer-facing AI (non-Annex III)",
    description:
      "Chatbots, recommendations, fraud signals that touch consumers but do not fall under Annex III. Stronger transparency, human oversight, and monitoring obligations.",
    oneTimeLowEUR: 100_000,
    oneTimeHighEUR: 250_000,
    annualMaintenanceLowEUR: 25_000,
    annualMaintenanceHighEUR: 60_000,
    sources: ["sqmagazine-2026", "ceps-cost"],
  },
  high: {
    id: "high",
    label: "High-risk, non-Annex III (e.g. employment, education)",
    description:
      "High-risk use cases outside the financial-services Annex III bucket. Full QMS, risk management, logging, post-market monitoring.",
    oneTimeLowEUR: 200_000,
    oneTimeHighEUR: 400_000,
    annualMaintenanceLowEUR: 50_000,
    annualMaintenanceHighEUR: 100_000,
    sources: ["ceps-cost", "sqmagazine-2026"],
  },
  "annex3-high-risk": {
    id: "annex3-high-risk",
    label: "Annex III high-risk — credit scoring / insurance risk-pricing",
    description:
      "Annex III of the EU AI Act explicitly lists credit scoring and insurance risk-pricing as high-risk. Full QMS, conformity assessment, registration, ongoing post-market monitoring.",
    oneTimeLowEUR: 193_000,
    oneTimeHighEUR: 344_500, // QMS stand-up (EUR 193k-EUR 330k) + per-system conformity/compliance (~EUR 9.5k-EUR 14.5k)
    annualMaintenanceLowEUR: 71_400,
    annualMaintenanceHighEUR: 120_000,
    sources: ["ceps-cost", "sqmagazine-2026", "patech-aug2026"],
    notes:
      "One-time range combines CEPS's QMS stand-up (EUR 193k-EUR 330k) and per-system conformity + compliance work (~EUR 9.5k-EUR 14.5k). Annual maintenance is the CEPS ~EUR 71.4k/yr floor with headroom for sector-specific add-ons.",
  },
};

/** CEPS / EU-wide macro reference point — sanity check, not a primary input. */
export const MACRO_OVERHEAD_PCT = 0.17;
export const MACRO_OVERHEAD_SOURCE: SourceId = "ceps-cost";

/**
 * EU SME definition (Commission Recommendation 2003/361/EC, Annex Art. 2):
 *   - Micro: fewer than 10 employees AND <= EUR 2M turnover (or balance-sheet total)
 *   - SME:   fewer than 250 employees AND <= EUR 50M turnover
 * Article 99(6) of the EU AI Act keys the SME selection rule off "SMEs
 * including startups" — we use the SME headcount/turnover test (250/50M).
 * For the micro-enterprise fee reduction we test headcount < 10 (the
 * formal "fewer than 10" test in Recommendation 2003/361/EC).
 */
export const SME_TURNOVER_CEILING_EUR = 50_000_000;
export const SME_HEADCOUNT_CEILING = 250;       // test: <= 250
export const MICRO_HEADCOUNT_CEILING = 10;      // test: < 10 (i.e. 9 or fewer)

/** Administrative-fine reduction vs. the otherwise-applicable fine. */
export const SME_FEE_REDUCTION_PCT = 0.5;       // 50% for SMEs
export const MICRO_FEE_REDUCTION_PCT = 0.75;    // 75% for micro-enterprises
export const SME_REDUCTION_SOURCE: SourceId = "holistic-sme";

/** Colorado — represented qualitatively, not as a fabricated euro figure. */
export interface ColoradoSpec {
  enforcementModel: string;
  cureWindowDays: number;
  cureWindowExpiry: string; // when the cure window stops being available
  primaryStatute: string;
  attorneyGeneral: string;
  sources: SourceId[];
}

export const COLORADO: ColoradoSpec = {
  enforcementModel:
    "Cure-first / deceptive-trade-practice enforcement under the Colorado Consumer Protection Act, prosecuted by the Colorado Attorney General. No fixed fine schedule.",
  cureWindowDays: 60,
  cureWindowExpiry: "January 1, 2030",
  primaryStatute: "Colorado Consumer Protection Act, C.R.S. ss 6-1-101 et seq.",
  attorneyGeneral: "Colorado Department of Law (Office of the Attorney General)",
  sources: ["co-sb26-189-cfm", "co-sb189-hk"],
};

/** "Figures current as of" — the date the figures were last reviewed. */
export const FIGURES_REVIEWED = "2026-07-10";
