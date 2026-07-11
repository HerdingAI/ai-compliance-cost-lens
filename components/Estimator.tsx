"use client";

/**
 * The interactive calculator. Client-side only — no fetch, no API route.
 * All calculation lives in `lib/calculator.ts`; all source data lives in
 * `data/figures.ts`. The component is a pure consumer of both.
 */

import { useMemo, useState } from "react";
import {
  MACRO_OVERHEAD_PCT,
  MACRO_OVERHEAD_SOURCE,
  MICRO_FEE_REDUCTION_PCT,
  PENALTY_TIERS,
  PenaltyTier,
  USE_CASE_BANDS,
  UseCaseBand,
  COLORADO,
} from "@/data/figures";
import {
  calculate,
  formatEUR,
  formatPct,
  Inputs,
} from "@/lib/calculator";
import { SourceLinks } from "./SourceLink";

type UseCaseChoice = UseCaseBand;
type TierChoice = PenaltyTier;

const TIER_DESCRIPTIONS: Record<TierChoice, string> = {
  tier1: "Reserved for Article 5 prohibited practices. Most legitimate fintech/insurtech use cases will not be in scope here.",
  tier2: "Provider/deployer obligations, including high-risk Annex III use cases (credit scoring, insurance risk-pricing).",
  tier3: "Misleading information to notified bodies or competent authorities.",
};

const DEFAULTS = {
  annualTurnoverEUR: 10_000_000,
  headcount: 40,
  useCase: "annex3-high-risk" as UseCaseChoice,
  hasEUExposure: true,
  hasColoradoExposure: false,
  penaltyTier: "tier2" as TierChoice,
};

export function Estimator() {
  const [annualTurnoverEUR, setAnnualTurnoverEUR] = useState<number>(DEFAULTS.annualTurnoverEUR);
  const [headcount, setHeadcount] = useState<number>(DEFAULTS.headcount);
  const [useCase, setUseCase] = useState<UseCaseChoice>(DEFAULTS.useCase);
  const [hasEUExposure, setHasEUExposure] = useState<boolean>(DEFAULTS.hasEUExposure);
  const [hasColoradoExposure, setHasColoradoExposure] = useState<boolean>(DEFAULTS.hasColoradoExposure);
  const [penaltyTier, setPenaltyTier] = useState<TierChoice>(DEFAULTS.penaltyTier);

  const updateTurnover = (value: string) =>
    setAnnualTurnoverEUR(Math.max(0, Number(value) || 0));

  const updateHeadcount = (value: string) =>
    setHeadcount(Math.max(0, Number.parseInt(value, 10) || 0));

  const reset = () => {
    setAnnualTurnoverEUR(DEFAULTS.annualTurnoverEUR);
    setHeadcount(DEFAULTS.headcount);
    setUseCase(DEFAULTS.useCase);
    setHasEUExposure(DEFAULTS.hasEUExposure);
    setHasColoradoExposure(DEFAULTS.hasColoradoExposure);
    setPenaltyTier(DEFAULTS.penaltyTier);
  };

  const inputs: Inputs = useMemo(
    () => ({
      annualTurnoverEUR,
      headcount,
      useCase,
      hasEUExposure,
      hasColoradoExposure,
      penaltyTier,
    }),
    [annualTurnoverEUR, headcount, useCase, hasEUExposure, hasColoradoExposure, penaltyTier],
  );

  const result = useMemo(() => calculate(inputs), [inputs]);

  // Tier-specific citation set for the cost card. The use-case band
  // selects which set; the cost card surfaces them inline.
  const costSourceIds = result.cost.band
    ? USE_CASE_BANDS[useCase].sources
    : [];

  return (
    <div className="estimator">
      <section className="card form-card" aria-labelledby="form-heading">
        <h2 id="form-heading">Inputs</h2>
        <p className="muted">
          These are the only knobs. Defaults below roughly approximate a 40-person
          Series-A/B fintech with an EU presence.
        </p>

        <div className="form-grid">
          <label className="field">
            <span>Annual turnover (EUR)</span>
            <input
              type="number"
              min={0}
              step={100_000}
              value={annualTurnoverEUR}
              onChange={(e) => updateTurnover(e.target.value)}
              inputMode="numeric"
            />
            <small className="muted">
              Used to size the percentage-of-turnover penalty cap.
            </small>
          </label>

          <label className="field">
            <span>Headcount</span>
            <input
              type="number"
              min={0}
              step={1}
              value={headcount}
              onChange={(e) => updateHeadcount(e.target.value)}
              inputMode="numeric"
            />
            <small className="muted">
              Drives the SME / micro-enterprise classification (≤250 / &lt;10).
            </small>
          </label>

          <label className="field">
            <span>Use case</span>
            <select
              value={useCase}
              onChange={(e) => setUseCase(e.target.value as UseCaseChoice)}
            >
              {Object.values(USE_CASE_BANDS).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
            <small className="muted">
              {USE_CASE_BANDS[useCase].description}
            </small>
          </label>

          <label className="field">
            <span>Penalty tier to model</span>
            <select
              value={penaltyTier}
              onChange={(e) => setPenaltyTier(e.target.value as TierChoice)}
            >
              {Object.values(PENALTY_TIERS).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <small className="muted">{TIER_DESCRIPTIONS[penaltyTier]}</small>
          </label>

          <label className="checkbox">
            <input
              type="checkbox"
              checked={hasEUExposure}
              onChange={(e) => setHasEUExposure(e.target.checked)}
            />
            <span>
              <strong>EU exposure.</strong> We place the system on the EU market, sell to
              EU customers, or process EU data subjects.
            </span>
          </label>

          <label className="checkbox">
            <input
              type="checkbox"
              checked={hasColoradoExposure}
              onChange={(e) => setHasColoradoExposure(e.target.checked)}
            />
            <span>
              <strong>Colorado exposure.</strong> We sell to consumers in Colorado or
              subject them to algorithmic decisions covered by SB 26-189.
            </span>
          </label>
        </div>

        <div className="form-actions">
          <button type="button" className="btn" onClick={reset}>
            Reset to defaults
          </button>
        </div>
      </section>

      <div
        className="output-grid"
        aria-live="polite"
        aria-atomic="false"
        aria-label="Calculation results"
      >
        <section className="card size-card" aria-labelledby="size-heading">
          <h2 id="size-heading">Size assessment</h2>
          <p>
            <span className={`size-badge size-${result.size.size}`}>
              {result.size.size === "micro"
                ? "Micro-enterprise"
                : result.size.size === "sme"
                ? "SME"
                : "Large undertaking"}
            </span>{" "}
            <span className="muted">{result.size.rationale}</span>
          </p>
          {result.size.size !== "large" && (
            <p className="muted small">
              Under Article 99(6), the fine for SMEs is the{" "}
              <strong>lower</strong> of the fixed cap and the percentage — the
              opposite of the rule for large undertakings.{" "}
              <SourceLinks ids={["art99-eu-aia", "agentliability-art99"]} />
            </p>
          )}
          {result.size.size === "micro" && (
            <p className="muted small">
              Micro-enterprises also receive a{" "}
              <strong>{formatPct(MICRO_FEE_REDUCTION_PCT, 0)}</strong> fee
              reduction on the otherwise-applicable administrative fine.{" "}
              <SourceLinks ids={["holistic-sme"]} />
            </p>
          )}
          {result.size.size === "sme" && (
            <p className="muted small">
              SMEs also receive a <strong>50%</strong> fee reduction on the
              otherwise-applicable administrative fine.{" "}
              <SourceLinks ids={["holistic-sme"]} />
            </p>
          )}
        </section>

        <section className="card cost-card" aria-labelledby="cost-heading">
          <h2 id="cost-heading">Estimated compliance cost</h2>
          <p className="muted">
            Range from published third-party research — not a quote.{" "}
            <SourceLinks ids={costSourceIds} />
          </p>
          <dl className="metric-grid">
            <div>
              <dt>One-time setup</dt>
              <dd>
                <strong>{formatEUR(result.cost.oneTimeLowEUR)}</strong>
                {" – "}
                <strong>{formatEUR(result.cost.oneTimeHighEUR)}</strong>
              </dd>
            </div>
            <div>
              <dt>Annual maintenance</dt>
              <dd>
                <strong>{formatEUR(result.cost.annualMaintenanceLowEUR)}</strong>
                {" – "}
                <strong>{formatEUR(result.cost.annualMaintenanceHighEUR)}</strong>
              </dd>
            </div>
            <div>
              <dt>3-year total</dt>
              <dd>
                <strong>{formatEUR(result.cost.threeYearTotalLowEUR)}</strong>
                {" – "}
                <strong>{formatEUR(result.cost.threeYearTotalHighEUR)}</strong>
              </dd>
            </div>
          </dl>
          {USE_CASE_BANDS[useCase].notes && (
            <p className="muted small">{USE_CASE_BANDS[useCase].notes}</p>
          )}
        </section>

        <section className="card penalty-card" aria-labelledby="penalty-heading">
          <h2 id="penalty-heading">Penalty exposure</h2>
          {!hasEUExposure ? (
            <p className="muted">{result.euExposureNote}</p>
          ) : (
            <>
              <p className="muted">
                {result.euExposureNote} Tiers are from Article 99 of the EU AI Act.{" "}
                <SourceLinks ids={["art99-eu-aia", "agentliability-art99", "aiexponent-art99"]} />
              </p>
              {result.penalty && (
                <dl className="metric-grid">
                  <div>
                    <dt>Tier</dt>
                    <dd className="small">
                      <strong>{result.penalty.tierLabel}</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Trigger</dt>
                    <dd className="small">{PENALTY_TIERS[result.penalty.tier].trigger}</dd>
                  </div>
                  <div>
                    <dt>Final fine (your situation)</dt>
                    <dd>
                      <strong>{formatEUR(result.penalty.maxEUR)}</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Fine before SME/micro reduction</dt>
                    <dd>
                      <strong>{formatEUR(result.penalty.preReductionFineEUR)}</strong>{" "}
                      <span className="muted small">
                        ({result.penalty.selectionRuleApplied})
                      </span>
                    </dd>
                  </div>
                  {result.penalty.smeDiscountApplied && (
                    <div>
                      <dt>
                        {result.penalty.microDiscountApplied ? "Micro" : "SME"} fee reduction
                      </dt>
                      <dd>
                        −
                        <strong>
                          {formatPct(
                            result.penalty.microDiscountApplied
                              ? MICRO_FEE_REDUCTION_PCT
                              : 0.5,
                            0,
                          )}
                        </strong>{" "}
                        applied. <SourceLinks ids={["holistic-sme"]} />
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Fixed cap (Article 99)</dt>
                    <dd>
                      <strong>
                        {formatEUR(PENALTY_TIERS[result.penalty.tier].capLargeEUR)}
                      </strong>{" "}
                      <span className="muted small">
                        ({formatPct(PENALTY_TIERS[result.penalty.tier].pctLarge)} of turnover)
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>Percentage-of-turnover cap</dt>
                    <dd>
                      <strong>
                        {formatEUR(
                          annualTurnoverEUR * PENALTY_TIERS[result.penalty.tier].pctLarge,
                        )}
                      </strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Binding cap (large-entity MAX rule)</dt>
                    <dd>
                      <strong>
                        {result.penalty.bindingForLarge === "fixed"
                          ? formatEUR(PENALTY_TIERS[result.penalty.tier].capLargeEUR)
                          : formatEUR(annualTurnoverEUR * PENALTY_TIERS[result.penalty.tier].pctLarge)}
                      </strong>{" "}
                      <span className="muted small">({result.penalty.bindingForLarge})</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Binding cap (SME MIN rule)</dt>
                    <dd>
                      <strong>
                        {result.penalty.bindingForSme === "fixed"
                          ? formatEUR(PENALTY_TIERS[result.penalty.tier].capLargeEUR)
                          : formatEUR(annualTurnoverEUR * PENALTY_TIERS[result.penalty.tier].pctLarge)}
                      </strong>{" "}
                      <span className="muted small">({result.penalty.bindingForSme})</span>
                    </dd>
                  </div>
                </dl>
              )}
              {result.penalty?.smeLowerRuleRaisesAnswer && (
                <p className="callout">
                  <strong>Heads up.</strong> In this specific case the LOWER rule
                  for SMEs (MIN of the two caps) actually <em>raises</em> the
                  fine relative to the HIGHER rule that would apply to a large
                  undertaking, because the percentage-of-turnover number binds
                  for the large-entity view but the fixed cap binds for the SME
                  view. This is the genuinely non-obvious detail in Article
                  99(6) and is why the calculator shows both binding candidates.
                </p>
              )}
            </>
          )}
        </section>

        <section className="card macro-card" aria-labelledby="macro-heading">
          <h2 id="macro-heading">Sanity check — EU-wide overhead</h2>
          <p className="muted">
            CEPS estimates that the EU AI Act adds roughly{" "}
            <strong>{formatPct(MACRO_OVERHEAD_PCT, 0)}</strong> overhead to AI
            spending at the EU-wide level. As a rough planning reference, that
            implies an annual overhead of{" "}
            <strong>{formatEUR(result.macro.impliedAnnualOverheadLowEUR)}</strong>
            {" "}to{" "}
            <strong>{formatEUR(result.macro.impliedAnnualOverheadHighEUR)}</strong>
            {" "}on your turnover, assuming AI spend is 1–5% of turnover. This is a
            sanity check, not a primary input.{" "}
            <SourceLinks ids={[MACRO_OVERHEAD_SOURCE]} />
          </p>
        </section>

        <section className="card colorado-card" aria-labelledby="co-heading">
          <h2 id="co-heading">Colorado — different enforcement model</h2>
          {!hasColoradoExposure ? (
            <p className="muted">{result.colorado.summary}</p>
          ) : (
            <>
              <p>
                <span className="badge">Different model</span>{" "}
                Colorado&apos;s SB 26-189 does not publish a fixed AI fine schedule.
                Enforcement runs through the Colorado Consumer Protection Act as a
                deceptive-trade-practice claim, prosecuted by the Attorney General.
              </p>
              <dl className="metric-grid">
                <div>
                  <dt>Enforcement model</dt>
                  <dd className="small">{COLORADO.enforcementModel}</dd>
                </div>
                <div>
                  <dt>Primary statute</dt>
                  <dd><strong>{COLORADO.primaryStatute}</strong></dd>
                </div>
                <div>
                  <dt>Cure window</dt>
                  <dd>
                    <strong>{COLORADO.cureWindowDays} days</strong>{" "}
                    <span className="muted small">
                      (expires {COLORADO.cureWindowExpiry})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Prosecutor</dt>
                  <dd className="small">{COLORADO.attorneyGeneral}</dd>
                </div>
              </dl>
              <p className="muted small">
                We intentionally do not invent a euro figure for Colorado exposure —
                there is no published AI-specific fine schedule, and representing
                one as if it existed would violate the tool&apos;s sourcing rule.{" "}
                <SourceLinks ids={["co-sb26-189-cfm", "co-sb189-hk"]} />
              </p>
            </>
          )}
        </section>
      </div>

      <section className="card scenarios-card" aria-labelledby="scenarios-heading">
        <h2 id="scenarios-heading">Three canned scenarios</h2>
        <p className="muted">
          If you don&apos;t have specific inputs in mind, these three quick presets
          cover the most common cases people ask about.
        </p>
        <ul className="scenarios">
          <li>
            <button
              type="button"
              onClick={() => {
                setAnnualTurnoverEUR(2_000_000);
                setHeadcount(8);
                setUseCase("annex3-high-risk");
                setPenaltyTier("tier2");
                setHasEUExposure(true);
                setHasColoradoExposure(false);
              }}
            >
              <strong>Series-A credit-scoring startup, EU-only</strong>
              <span className="muted small">
                {" "}— €2M turnover, 8 staff, micro-enterprise, Annex III.
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                setAnnualTurnoverEUR(40_000_000);
                setHeadcount(120);
                setUseCase("annex3-high-risk");
                setPenaltyTier("tier2");
                setHasEUExposure(true);
                setHasColoradoExposure(true);
              }}
            >
              <strong>Growth-stage insurtech, EU + Colorado</strong>
              <span className="muted small">
                {" "}— €40M turnover, 120 staff, SME, Annex III risk-pricing.
              </span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                setAnnualTurnoverEUR(800_000_000);
                setHeadcount(1_500);
                setUseCase("annex3-high-risk");
                setPenaltyTier("tier2");
                setHasEUExposure(true);
                setHasColoradoExposure(true);
              }}
            >
              <strong>Large incumbent bank, EU + Colorado</strong>
              <span className="muted small">
                {" "}— €800M turnover, 1,500 staff, large undertaking.
              </span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  );
}
