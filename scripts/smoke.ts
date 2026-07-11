/**
 * Unit tests for the calculator. Run with:
 *   npx tsx scripts/smoke.ts
 *
 * Asserts the math, the SME/large-undertaking selection rule, the
 * micro/SME fee reduction, citation chain integrity, and formatter
 * behavior. Every assertion is pinned to a value in data/figures.ts
 * or a value that derives from one — so if a figure changes, this
 * suite points at exactly the line that needs to be reviewed.
 */

import { calculate, assessSize, formatEUR, formatPct } from "../lib/calculator";
import {
  MACRO_OVERHEAD_PCT,
  PENALTY_TIERS,
  USE_CASE_BANDS,
  SOURCES,
  MICRO_FEE_REDUCTION_PCT,
  SME_FEE_REDUCTION_PCT,
  SME_TURNOVER_CEILING_EUR,
  SME_HEADCOUNT_CEILING,
  MICRO_HEADCOUNT_CEILING,
} from "../data/figures";
import type { Inputs } from "../lib/calculator";

let passed = 0;
let failed = 0;
const failures: string[] = [];

function check(name: string, cond: boolean, detail?: string) {
  if (cond) { passed++; }
  else { failed++; failures.push(name + (detail ? ` - ${detail}` : "")); }
}
function near(a: number, b: number, eps = 0.5) { return Math.abs(a - b) <= eps; }

const mk = (over: Partial<Inputs>): Inputs => ({
  annualTurnoverEUR: 40_000_000,
  headcount: 120,
  useCase: "annex3-high-risk",
  hasEUExposure: true,
  hasColoradoExposure: false,
  penaltyTier: "tier2",
  ...over,
});

// ---- 1. assessSize ----
check("assessSize: 0 staff is micro (< 10)", assessSize(0, 1_000_000).size === "micro");
check("assessSize: both missing defaults to large", assessSize(0, 0).size === "large");
check("assessSize: 9 staff is micro (< 10)", assessSize(9, 1_000_000).size === "micro");
check("assessSize: 10 staff is SME (not micro)", assessSize(10, 1_000_000).size === "sme");
check("assessSize: 250 staff + 50M turnover is SME", assessSize(250, SME_TURNOVER_CEILING_EUR).size === "sme");
check("assessSize: 251 staff is large", assessSize(251, SME_TURNOVER_CEILING_EUR).size === "large");
check("assessSize: 50M+1 turnover is large", assessSize(100, SME_TURNOVER_CEILING_EUR + 1).size === "large");

// ---- 2. Penalty math: SME vs large ----
{
  const r = calculate(mk({ annualTurnoverEUR: 800_000_000, headcount: 1_500, penaltyTier: "tier2" }));
  // Large, 800M, Tier 2: 3% = 24M > 15M. Apply MAX => 24M. No reduction.
  check("Tier2 large MAX(15M, 3%*800M)=24M", near(r.penalty!.maxEUR, 24_000_000), `got ${r.penalty!.maxEUR}`);
  check("Tier2 large: selectionRuleApplied=MAX", r.penalty!.selectionRuleApplied === "MAX(cap, pct)");
  check("Tier2 large: bindingForLarge=percentage", r.penalty!.bindingForLarge === "percentage");
  check("Tier2 large: smeDiscountApplied=false", r.penalty!.smeDiscountApplied === false);
}
{
  const r = calculate(mk({ annualTurnoverEUR: 40_000_000, headcount: 120, penaltyTier: "tier2" }));
  // SME, 40M, Tier 2: 3% = 1.2M < 15M. Apply MIN => 1.2M. 50% reduction => 600k.
  check("Tier2 SME pre-reduction MIN(15M, 1.2M)=1.2M", near(r.penalty!.preReductionFineEUR, 1_200_000), `got ${r.penalty!.preReductionFineEUR}`);
  check("Tier2 SME after 50% reduction = 600k", near(r.penalty!.maxEUR, 600_000), `got ${r.penalty!.maxEUR}`);
  check("Tier2 SME: selectionRuleApplied=MIN", r.penalty!.selectionRuleApplied === "MIN(cap, pct)");
  check("Tier2 SME: smeDiscountApplied=true", r.penalty!.smeDiscountApplied === true);
  check("Tier2 SME: microDiscountApplied=false", r.penalty!.microDiscountApplied === false);
  check("Tier2 SME: smeLowerRuleRaisesAnswer=false (large also binds percentage here)",
    r.penalty!.smeLowerRuleRaisesAnswer === false);
}
{
  const r = calculate(mk({ annualTurnoverEUR: 2_000_000, headcount: 8, penaltyTier: "tier2" }));
  // Micro, 2M, Tier 2: MIN(15M, 60k) = 60k. 75% reduction => 15k.
  check("Tier2 micro pre-reduction = 60k", near(r.penalty!.preReductionFineEUR, 60_000), `got ${r.penalty!.preReductionFineEUR}`);
  check("Tier2 micro after 75% reduction = 15k", near(r.penalty!.maxEUR, 15_000), `got ${r.penalty!.maxEUR}`);
  check("Tier2 micro: microDiscountApplied=true", r.penalty!.microDiscountApplied === true);
}
{
  const r = calculate(mk({ annualTurnoverEUR: 800_000_000, headcount: 1_500, useCase: "low", penaltyTier: "tier1" }));
  check("Tier1 large MAX(35M, 7%*800M)=56M", near(r.penalty!.maxEUR, 56_000_000), `got ${r.penalty!.maxEUR}`);
}
{
  const r = calculate(mk({ annualTurnoverEUR: 1_000_000_000, headcount: 2_000, useCase: "low", penaltyTier: "tier3" }));
  check("Tier3 large MAX(7.5M, 1%*1B)=10M", near(r.penalty!.maxEUR, 10_000_000), `got ${r.penalty!.maxEUR}`);
}
{
  // SME-shaped company where the LOWER rule gives a result that is
  // SMALLER than what the LARGE rule would give. Concretely: an SME
  // with 100 staff, 30M turnover, Tier 2.
  //   Large view: MAX(15M, 900k) = 15M (binds fixed).
  //   SME view:   MIN(15M, 900k) = 900k (binds percentage).
  // Selection rule correctly LOWERED the answer for the SME.
  const r = calculate(mk({ annualTurnoverEUR: 30_000_000, headcount: 100, penaltyTier: "tier2" }));
  check("SME under-cap: pre-reduction MIN(15M, 900k)=900k",
    near(r.penalty!.preReductionFineEUR, 900_000),
    `got ${r.penalty!.preReductionFineEUR}`);
  check("SME under-cap: after 50% = 450k",
    near(r.penalty!.maxEUR, 450_000),
    `got ${r.penalty!.maxEUR}`);
  check("SME under-cap: large binds fixed", r.penalty!.bindingForLarge === "fixed");
  check("SME under-cap: SME binds percentage", r.penalty!.bindingForSme === "percentage");
  check("SME under-cap: smeLowerRuleRaisesAnswer=false (MIN result is the smaller number)",
    r.penalty!.smeLowerRuleRaisesAnswer === false);
}
{
  // "SME raises the answer" scenario: an SME whose percentage is so
  // large that for a large undertaking the percentage would bind,
  // but for the SME the MIN rule takes the (larger) fixed cap.
  //
  // To construct this, we need a case where both views are in scope
  // and the binding cap flips. The flip happens when the percentage
  // is between the two caps. The only company in scope to be an SME
  // is one with <= 50M turnover and <= 250 staff. For the percentage
  // of 50M to be HIGHER than the Tier 2 fixed cap (15M), the
  // percentage would need to be > 30%, which the cap isn't.
  //
  // So: this scenario CANNOT occur for a real SME under the actual
  // rules. The "headline nuance" the PRD talks about is the OPPOSITE
  // — a large undertaking with a percentage that is so small that
  // the fixed cap binds, while the SME would see the same fixed
  // cap and get MIN(15M, small_pct) = small_pct, LOWER than the
  // large's 15M. The MIN rule always LOWERS the answer for any
  // real-world SME; it cannot RAISE it, because the SME is bounded
  // by both the headcount AND the turnover ceiling, and 50M *
  // 3% (the highest tier) is already < 15M.
  //
  // We assert this property explicitly: the MIN rule can never
  // RAISE the answer for a real SME, so smeLowerRuleRaisesAnswer
  // is always false when size.size === "sme".
  const r = calculate(mk({ annualTurnoverEUR: 49_000_000, headcount: 100, penaltyTier: "tier2" }));
  check("SME never raises: 49M/100/Tier2 -> smeLowerRuleRaisesAnswer=false",
    r.penalty!.smeLowerRuleRaisesAnswer === false,
    `got ${r.penalty!.smeLowerRuleRaisesAnswer}`);
  // And we verify the corresponding "if it WERE an SME" hypothetical
  // by checking a large company with the same shape.
  const r2 = calculate(mk({ annualTurnoverEUR: 200_000_000, headcount: 100, penaltyTier: "tier2" }));
  check("Large 200M/100/Tier2 -> smeLowerRuleRaisesAnswer=false (not in SME scope)",
    r2.penalty!.smeLowerRuleRaisesAnswer === false,
    `got ${r2.penalty!.smeLowerRuleRaisesAnswer}`);
}

// ---- 3. EU exposure gating ----
check("No EU exposure => penalty is null",
  calculate(mk({ hasEUExposure: false })).penalty === null);
check("With EU exposure => penalty present", calculate(mk({ hasEUExposure: true })).penalty !== null);

// ---- Input sanitization ----
check("Negative turnover is clamped to 0", calculate(mk({ annualTurnoverEUR: -1_000_000 })).penalty!.maxEUR === 0);
check("Negative headcount is clamped to 0 (treated as micro)", calculate(mk({ headcount: -5 })).size.size === "micro");
check("Decimal headcount is truncated", calculate(mk({ headcount: 9.9 })).size.size === "micro");
check("NaN turnover is clamped to 0", calculate(mk({ annualTurnoverEUR: NaN })).penalty!.maxEUR === 0);


// ---- 4. Cost side ----
{
  const r = calculate(mk({ useCase: "annex3-high-risk" }));
  const band = USE_CASE_BANDS["annex3-high-risk"];
  check("Cost: matches band values", r.cost.oneTimeLowEUR === band.oneTimeLowEUR && r.cost.oneTimeHighEUR === band.oneTimeHighEUR);
  check("Cost: 3yr = oneTime + 3*annual", r.cost.threeYearTotalLowEUR === band.oneTimeLowEUR + band.annualMaintenanceLowEUR * 3);
  check("Cost: Annex III oneTimeLow = 193,000 (CEPS)", band.oneTimeLowEUR === 193_000);
  check("Cost: Annex III annualLow = 71,400 (CEPS)", band.annualMaintenanceLowEUR === 71_400);
  for (const b of Object.values(USE_CASE_BANDS)) {
    check(`Cost band ${b.id}: oneTimeLow < oneTimeHigh`, b.oneTimeLowEUR < b.oneTimeHighEUR);
    check(`Cost band ${b.id}: annualLow < annualHigh`, b.annualMaintenanceLowEUR < b.annualMaintenanceHighEUR);
  }
}

// ---- 5. Macro ----
{
  const r = calculate(mk({ annualTurnoverEUR: 100_000_000 }));
  check("Macro low = 17% of 1% of turnover", near(r.macro.impliedAnnualOverheadLowEUR, 100_000_000 * 0.01 * MACRO_OVERHEAD_PCT));
  check("Macro high = 17% of 5% of turnover", near(r.macro.impliedAnnualOverheadHighEUR, 100_000_000 * 0.05 * MACRO_OVERHEAD_PCT));
  check("Macro rate = 17% (CEPS)", near(r.macro.overheadPct, 0.17));
}

// ---- 6. Colorado ----
{
  const r = calculate(mk({ hasColoradoExposure: true }));
  check("CO on: applies", r.colorado.applies === true);
  check("CO: 60-day cure", r.colorado.cureWindowDays === 60);
  check("CO: expiry January 1, 2030", r.colorado.cureWindowExpiry === "January 1, 2030");
}
{
  const r = calculate(mk({ hasColoradoExposure: false }));
  check("CO off: applies=false", r.colorado.applies === false);
}

// ---- 7. Citation chain integrity ----
{
  const referenced = new Set<string>();
  for (const t of Object.values(PENALTY_TIERS)) for (const s of t.sources) referenced.add(s);
  for (const b of Object.values(USE_CASE_BANDS)) for (const s of b.sources) referenced.add(s);
  for (const id of referenced) {
    check(`citation: source '${id}' exists`, !!SOURCES[id as keyof typeof SOURCES]);
  }
  for (const [id, s] of Object.entries(SOURCES)) {
    check(`SOURCES[${id}].url is http(s)`, !!s.url && /^https?:\/\//.test(s.url));
    check(`SOURCES[${id}].title non-empty`, !!s.title && s.title.length > 5);
    check(`SOURCES[${id}].retrieved is ISO date`, /^\d{4}-\d{2}-\d{2}$/.test(s.retrieved));
  }
}

// ---- 8. Tier values match cited caps ----
check("Tier1 cap=35M", PENALTY_TIERS.tier1.capLargeEUR === 35_000_000);
check("Tier1 pct=7%", near(PENALTY_TIERS.tier1.pctLarge, 0.07));
check("Tier2 cap=15M", PENALTY_TIERS.tier2.capLargeEUR === 15_000_000);
check("Tier2 pct=3%", near(PENALTY_TIERS.tier2.pctLarge, 0.03));
check("Tier3 cap=7.5M", PENALTY_TIERS.tier3.capLargeEUR === 7_500_000);
check("Tier3 pct=1%", near(PENALTY_TIERS.tier3.pctLarge, 0.01));

// ---- 9. Formatter sanity ----
check("formatEUR: 1,234,567.89", formatEUR(1_234_567.89).includes("1,234,568"));
check("formatEUR: 0", formatEUR(0).includes("0"));
check("formatEUR: negative", formatEUR(-1).includes("-"));
check("formatEUR: NaN -> em-dash", formatEUR(NaN) === "—");
check("formatEUR: Infinity -> em-dash", formatEUR(Infinity) === "—");
check("formatPct: 0.5 -> 50%", formatPct(0.5) === "50%");
check("formatPct: NaN -> em-dash", formatPct(NaN) === "—");

// ---- 10. Reduction constants ----
check("SME reduction = 50%", SME_FEE_REDUCTION_PCT === 0.5);
check("Micro reduction = 75%", MICRO_FEE_REDUCTION_PCT === 0.75);
check("SME turnover ceiling = 50M", SME_TURNOVER_CEILING_EUR === 50_000_000);
check("SME headcount ceiling = 250", SME_HEADCOUNT_CEILING === 250);
check("Micro headcount ceiling = 10", MICRO_HEADCOUNT_CEILING === 10);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log("\nFAILURES:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
