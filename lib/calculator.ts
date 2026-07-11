/**
 * Calculation logic for AI Compliance Cost Lens.
 *
 * Pure functions only — no DOM, no fetch. The form component feeds an
 * `Inputs` object in; the function returns an `Estimate` object out.
 * Keeping this side-effect-free makes the model trivially testable
 * and trivially auditable (PRD §8: zero uncited numbers).
 *
 * SME/large-undertaking distinction (Art. 99(6)):
 *   - Large undertaking: fine = MAX(fixed cap, % of global turnover)
 *   - SME/micro:         fine = MIN(fixed cap, % of global turnover)
 *   This is the headline non-obvious detail in the PRD.
 *
 * SME/micro fee reduction (Holistic AI):
 *   - SMEs:        50% reduction on the otherwise-applicable administrative fine
 *   - Micro:       75% reduction on the otherwise-applicable administrative fine
 *   Applied AFTER the selection rule resolves the fine, so the MIN/MAX
 *   rule and the 50%/75% reduction don't compound the wrong way.
 */

import {
  COLORADO,
  MACRO_OVERHEAD_PCT,
  MACRO_OVERHEAD_SOURCE,
  MICRO_FEE_REDUCTION_PCT,
  MICRO_HEADCOUNT_CEILING,
  PENALTY_TIERS,
  PenaltyTier,
  SME_FEE_REDUCTION_PCT,
  SME_HEADCOUNT_CEILING,
  SME_TURNOVER_CEILING_EUR,
  USE_CASE_BANDS,
  UseCaseBand,
} from "@/data/figures";

export type CompanySize = "micro" | "sme" | "large";

export interface Inputs {
  /** Reported annual turnover in EUR. */
  annualTurnoverEUR: number;
  /** Reported headcount. */
  headcount: number;
  /** Use-case complexity band. */
  useCase: UseCaseBand;
  /** Whether the company has EU exposure at all. */
  hasEUExposure: boolean;
  /** Whether the company operates in / sells into Colorado. */
  hasColoradoExposure: boolean;
  /**
   * Penalty tier to model. The use-case band doesn't pick a tier; the user
   * picks the tier that matches the alleged non-compliance (Annex III high-
   * risk use cases map to Tier 2 if non-compliant, but a user may want to
   * model Tier 1 for a worst-case scenario).
   */
  penaltyTier: PenaltyTier;
}

export interface CompanySizeAssessment {
  size: CompanySize;
  /** True if the size materially changes the answer; used to nudge the UI. */
  controlsPenaltyRule: boolean;
  rationale: string;
}

export interface PenaltyEstimate {
  tier: PenaltyTier;
  tierLabel: string;
  /** Low / high range the fine could fall in, given size + turnover. */
  minEUR: number;
  maxEUR: number;
  /** Which of the two caps is the *binding* one, large-entity view. */
  bindingForLarge: "fixed" | "percentage";
  /** Which of the two caps is the *binding* one, SME view. */
  bindingForSme: "fixed" | "percentage";
  /** Selection rule actually applied (MAX for large, MIN for SME). */
  selectionRuleApplied: "MAX(cap, pct)" | "MIN(cap, pct)";
  /** Fine before the SME/micro fee reduction. Useful for showing the chain. */
  preReductionFineEUR: number;
  /** True if the SME/micro 50%/75% reduction was applied. */
  smeDiscountApplied: boolean;
  /** True if micro-enterprise 75% fee reduction was applied (instead of SME 50%). */
  microDiscountApplied: boolean;
  /** True if the LOWER rule for SMEs would actually RAISE the answer relative
   *  to the HIGHER rule for large undertakings. PRD's headline nuance. */
  smeLowerRuleRaisesAnswer: boolean;
}

export interface CostEstimate {
  band: UseCaseBand;
  bandLabel: string;
  oneTimeLowEUR: number;
  oneTimeHighEUR: number;
  annualMaintenanceLowEUR: number;
  annualMaintenanceHighEUR: number;
  /** Three-year total (one-time + 3 years of maintenance). */
  threeYearTotalLowEUR: number;
  threeYearTotalHighEUR: number;
}

export interface MacroEstimate {
  /** CEPS / EU-wide estimate of AI Act overhead on AI spending. */
  overheadPct: number;
  /** What that maps to in EUR given the user's stated turnover. */
  impliedAnnualOverheadLowEUR: number;
  impliedAnnualOverheadHighEUR: number;
}

export interface ColoradoNote {
  applies: boolean;
  enforcementModel: string;
  cureWindowDays: number;
  cureWindowExpiry: string;
  primaryStatute: string;
  attorneyGeneral: string;
  summary: string;
}

export interface Estimate {
  inputs: Inputs;
  size: CompanySizeAssessment;
  penalty: PenaltyEstimate | null;
  cost: CostEstimate;
  macro: MacroEstimate;
  colorado: ColoradoNote;
  /** The default tier recommended given the use case, for UI display. */
  recommendedTier: PenaltyTier;
  /** Human-readable caveat about the EU exposure gate. */
  euExposureNote: string;
}

/**
 * Map a (headcount, turnover) pair to a size class per the EU SME
 * definition (Recommendation 2003/361/EC), which Article 99(6) keys off.
 *
 * - Micro: < 10 employees (headcount alone; turnover cap is in the
 *   Commission Recommendation but the fine reduction is the same regardless).
 * - SME:   <= 250 employees AND <= EUR 50M turnover.
 * - Large: anything outside the SME test.
 */
export function assessSize(
  headcount: number,
  turnoverEUR: number,
): CompanySizeAssessment {
  if (headcount <= 0 && turnoverEUR <= 0) {
    return {
      size: "large",
      controlsPenaltyRule: true,
      rationale:
        "Both headcount and turnover missing — defaulting to the large-entity rule. Provide both to see the SME selection rule.",
    };
  }
  if (headcount < MICRO_HEADCOUNT_CEILING) {
    return {
      size: "micro",
      controlsPenaltyRule: true,
      rationale: `Under ${MICRO_HEADCOUNT_CEILING} employees — qualifies as a micro-enterprise; eligible for the 75% fee reduction.`,
    };
  }
  const smeByHeadcount = headcount <= SME_HEADCOUNT_CEILING;
  const smeByTurnover = turnoverEUR <= SME_TURNOVER_CEILING_EUR;
  if (smeByHeadcount && smeByTurnover) {
    return {
      size: "sme",
      controlsPenaltyRule: true,
      rationale: `At or under ${SME_HEADCOUNT_CEILING} employees AND at or under EUR ${SME_TURNOVER_CEILING_EUR.toLocaleString("en-GB")} turnover — qualifies as an SME; the LOWER-of-cap-or-percentage rule applies.`,
    };
  }
  return {
    size: "large",
    controlsPenaltyRule: false,
    rationale: smeByHeadcount
      ? `Headcount is within the SME band but turnover exceeds EUR ${SME_TURNOVER_CEILING_EUR.toLocaleString("en-GB")} — does not qualify as an SME; the HIGHER-of-cap-or-percentage rule applies.`
      : smeByTurnover
      ? `Turnover is within the SME band but headcount exceeds ${SME_HEADCOUNT_CEILING} — does not qualify as an SME; the HIGHER-of-cap-or-percentage rule applies.`
      : `Exceeds both SME thresholds — treated as a large undertaking; the HIGHER-of-cap-or-percentage rule applies.`,
  };
}

interface PenaltyComputation {
  value: number;
  binding: "fixed" | "percentage";
  capEUR: number;
  pctEUR: number;
}

function computePenaltyEUR(
  tier: PenaltyTier,
  turnoverEUR: number,
  selection: "max" | "min",
): PenaltyComputation {
  const spec = PENALTY_TIERS[tier];
  const capEUR = spec.capLargeEUR;
  const pctEUR = turnoverEUR * spec.pctLarge;
  const value = selection === "max" ? Math.max(capEUR, pctEUR) : Math.min(capEUR, pctEUR);
  return {
    value,
    binding: value === capEUR ? "fixed" : "percentage",
    capEUR,
    pctEUR,
  };
}

/**
 * The default tier recommended given a use case, per the EU AI Act
 * penalty framework. The user can override in the UI — this is just
 * the no-override starting point.
 */
export function recommendTier(_useCase: UseCaseBand): PenaltyTier {
  // We don't have a "prohibited practice" use case in the calculator
  // (the use-case bands are about legitimate uses); legitimate uses
  // that fall under Annex III are Tier 2 violations if non-compliant.
  return "tier2";
}

export function calculate(inputs: Inputs): Estimate {
  // Guard against nonsensical or negative inputs at the model boundary.
  const annualTurnoverEUR = Math.max(0, Number(inputs.annualTurnoverEUR) || 0);
  const headcount = Math.max(0, Math.trunc(Number(inputs.headcount) || 0));
  const sanitized = { ...inputs, annualTurnoverEUR, headcount };

  const size = assessSize(sanitized.headcount, sanitized.annualTurnoverEUR);

  // ---- Penalty side (only meaningful with EU exposure) ----
  let penalty: PenaltyEstimate | null = null;
  if (inputs.hasEUExposure) {
    const spec = PENALTY_TIERS[inputs.penaltyTier];

    // Large undertaking = MAX(cap, pct). SME = MIN(cap, pct). This is
    // THE Article 99(6) detail — the PRD's "non-obvious" point.
    const large = computePenaltyEUR(sanitized.penaltyTier, sanitized.annualTurnoverEUR, "max");
    const sme = computePenaltyEUR(sanitized.penaltyTier, sanitized.annualTurnoverEUR, "min");

    // The selection rule pins the fine to a single value (MAX or MIN).
    // We then layer the SME/micro 50%/75% reduction ON TOP of that.
    let preReductionFineEUR: number;
    let selectionRuleApplied: PenaltyEstimate["selectionRuleApplied"];
    if (size.size === "large") {
      preReductionFineEUR = large.value;
      selectionRuleApplied = "MAX(cap, pct)";
    } else {
      // SME and micro both apply MIN.
      preReductionFineEUR = sme.value;
      selectionRuleApplied = "MIN(cap, pct)";
    }

    // The SME/micro reduction: SME = 50%, micro = 75% (Holistic AI).
    // Micro is a subset of SME, so the micro reduction subsumes the SME
    // reduction — we apply one or the other, not both.
    const reduction =
      size.size === "micro" ? MICRO_FEE_REDUCTION_PCT :
      size.size === "sme"   ? SME_FEE_REDUCTION_PCT :
      0;
    const finalFineEUR = preReductionFineEUR * (1 - reduction);

    // The PRD's headline nuance: the LOWER rule for SMEs can RAISE the
    // answer relative to the HIGHER rule for large undertakings. That
    // happens precisely when percentage binds for large and fixed binds
    // for SME (the MIN rule then takes the larger of the two numbers).
    const smeLowerRuleRaisesAnswer =
      size.size !== "large" &&
      large.binding === "percentage" &&
      sme.binding === "fixed";

    penalty = {
      tier: inputs.penaltyTier,
      tierLabel: spec.label,
      minEUR: finalFineEUR,
      maxEUR: finalFineEUR,
      bindingForLarge: large.binding,
      bindingForSme: sme.binding,
      selectionRuleApplied,
      preReductionFineEUR,
      smeDiscountApplied: size.size !== "large",
      microDiscountApplied: size.size === "micro",
      smeLowerRuleRaisesAnswer,
    };
  }

  // ---- Cost side ----
  const band = USE_CASE_BANDS[inputs.useCase];
  const cost: CostEstimate = {
    band: inputs.useCase,
    bandLabel: band.label,
    oneTimeLowEUR: band.oneTimeLowEUR,
    oneTimeHighEUR: band.oneTimeHighEUR,
    annualMaintenanceLowEUR: band.annualMaintenanceLowEUR,
    annualMaintenanceHighEUR: band.annualMaintenanceHighEUR,
    threeYearTotalLowEUR: band.oneTimeLowEUR + band.annualMaintenanceLowEUR * 3,
    threeYearTotalHighEUR: band.oneTimeHighEUR + band.annualMaintenanceHighEUR * 3,
  };

  // ---- Macro side (sanity check) ----
  // 17% overhead on AI spending — we don't know the user's AI spend,
  // so we show the rate and imply a range assuming AI spend tracks
  // 1-5% of turnover (a common but not-cited planning heuristic, so we
  // call it out as a planning reference, not a calculation).
  const macro: MacroEstimate = {
    overheadPct: MACRO_OVERHEAD_PCT,
    impliedAnnualOverheadLowEUR: sanitized.annualTurnoverEUR * 0.01 * MACRO_OVERHEAD_PCT,
    impliedAnnualOverheadHighEUR: sanitized.annualTurnoverEUR * 0.05 * MACRO_OVERHEAD_PCT,
  };

  // ---- Colorado side ----
  const colorado: ColoradoNote = inputs.hasColoradoExposure
    ? {
        applies: true,
        enforcementModel: COLORADO.enforcementModel,
        cureWindowDays: COLORADO.cureWindowDays,
        cureWindowExpiry: COLORADO.cureWindowExpiry,
        primaryStatute: COLORADO.primaryStatute,
        attorneyGeneral: COLORADO.attorneyGeneral,
        summary: `Colorado does not use a fixed fine schedule. Under SB 26-189, the Attorney General enforces via the Colorado Consumer Protection Act as a deceptive-trade-practice claim. You generally have a ${COLORADO.cureWindowDays}-day cure window to remediate before action (this cure window is currently scheduled to expire on ${COLORADO.cureWindowExpiry}). Penalties follow the CCPA's general civil-penalty framework, not a published AI-specific fine ladder.`,
      }
    : {
        applies: false,
        enforcementModel: COLORADO.enforcementModel,
        cureWindowDays: COLORADO.cureWindowDays,
        cureWindowExpiry: COLORADO.cureWindowExpiry,
        primaryStatute: COLORADO.primaryStatute,
        attorneyGeneral: COLORADO.attorneyGeneral,
        summary: "Toggle on Colorado exposure to see the enforcement-model note.",
      };

  const euExposureNote = inputs.hasEUExposure
    ? "EU AI Act exposure: on. Penalty tier modeled below."
    : "EU AI Act exposure: off. The penalty tier is hidden because the EU AI Act does not apply to your situation. Turn it on if you sell into the EU, process EU data subjects, or place a system on the EU market.";

  return {
    inputs,
    size,
    penalty,
    cost,
    macro,
    colorado,
    recommendedTier: recommendTier(inputs.useCase),
    euExposureNote,
  };
}

/** Avoid using the SSR/client boundary to break this — small formatter. */
export function formatEUR(value: number, opts: { compact?: boolean } = {}): string {
  if (!Number.isFinite(value)) return "—";
  const formatter = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    notation: opts.compact ? "compact" : "standard",
  });
  return formatter.format(value);
}

export function formatPct(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return "—";
  return `${(value * 100).toFixed(fractionDigits)}%`;
}
