"use client";

import { useState, useMemo } from "react";
import type { ScenarioInput } from "@/lib/domain/types";
import { runScenario, validateScenarioInput, formatMoney, LEASE_DAYS } from "@/lib/domain/scenario";
import { saveScenario } from "@/lib/storage";
import styles from "./Workspace.module.css";

interface Props {
  initialScenario: ScenarioInput;
  onScenarioChange: (input: ScenarioInput) => void;
}

function parseIntInput(val: string): number {
  const n = parseInt(val, 10);
  return isNaN(n) ? NaN : n;
}

function parseMoneyInput(val: string): number {
  const n = parseFloat(val.replace(/[,$]/g, ""));
  return isNaN(n) ? NaN : n;
}

export function ScenarioPanel({ initialScenario, onScenarioChange }: Props) {
  const [raw, setRaw] = useState({
    baselineRent: String(initialScenario.baselineRent),
    candidateRent: String(initialScenario.candidateRent),
    baselineVacancy: String(initialScenario.baselineVacancy),
    candidateVacancy: String(initialScenario.candidateVacancy),
    concessions: String(initialScenario.concessions),
  });
  const [saveFeedback, setSaveFeedback] = useState<"saved" | "error" | null>(null);

  const input: ScenarioInput = useMemo(() => ({
    baselineRent: parseMoneyInput(raw.baselineRent),
    candidateRent: parseMoneyInput(raw.candidateRent),
    baselineVacancy: parseIntInput(raw.baselineVacancy),
    candidateVacancy: parseIntInput(raw.candidateVacancy),
    concessions: parseMoneyInput(raw.concessions),
  }), [raw]);

  const errors = useMemo(() => validateScenarioInput(input), [input]);
  const result = useMemo(() => errors.length === 0 ? runScenario(input) : null, [input, errors]);

  function handleChange(field: keyof typeof raw, value: string) {
    const newRaw = { ...raw, [field]: value };
    setRaw(newRaw);
    if (errors.length === 0) {
      onScenarioChange(input);
    }
  }

  function handleSave() {
    if (errors.length > 0) return;
    const ok = saveScenario(input);
    setSaveFeedback(ok ? "saved" : "error");
    setTimeout(() => setSaveFeedback(null), 2500);
  }

  const diff = result && isFinite(result.grossDifference) ? result.grossDifference : null;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>Rent &amp; Vacancy Scenario</div>
      <div className={styles.scenarioGrid} style={{ marginBottom: "var(--space-5)" }}>
        <div className={styles.scenarioGroup}>
          <label className={styles.scenarioLabel} htmlFor="baselineRent">Baseline rent ($/mo)</label>
          <input
            id="baselineRent"
            className={styles.scenarioInput}
            type="number"
            min="0"
            value={raw.baselineRent}
            onChange={(e) => handleChange("baselineRent", e.target.value)}
            aria-describedby="baselineRentNote"
          />
          <span id="baselineRentNote" className={styles.resultNote}>Observed asking rent</span>
        </div>
        <div className={styles.scenarioGroup}>
          <label className={styles.scenarioLabel} htmlFor="candidateRent">Candidate rent ($/mo)</label>
          <input
            id="candidateRent"
            className={styles.scenarioInput}
            type="number"
            min="0"
            value={raw.candidateRent}
            onChange={(e) => handleChange("candidateRent", e.target.value)}
          />
        </div>
        <div className={styles.scenarioGroup}>
          <label className={styles.scenarioLabel} htmlFor="baselineVacancy">Baseline vacancy (days)</label>
          <input
            id="baselineVacancy"
            className={styles.scenarioInput}
            type="number"
            min="0"
            max={LEASE_DAYS}
            value={raw.baselineVacancy}
            onChange={(e) => handleChange("baselineVacancy", e.target.value)}
          />
        </div>
        <div className={styles.scenarioGroup}>
          <label className={styles.scenarioLabel} htmlFor="candidateVacancy">Candidate vacancy (days)</label>
          <input
            id="candidateVacancy"
            className={styles.scenarioInput}
            type="number"
            min="0"
            max={LEASE_DAYS}
            value={raw.candidateVacancy}
            onChange={(e) => handleChange("candidateVacancy", e.target.value)}
          />
        </div>
      </div>

      {errors.length > 0 && (
        <div role="alert" aria-live="polite" style={{ marginBottom: "var(--space-4)" }}>
          {errors.map((e, i) => <p key={i} className={styles.fieldError}>{e}</p>)}
        </div>
      )}

      {result && errors.length === 0 && (
        <div aria-label="Scenario results">
          <div className={styles.resultRow}>
            <span className={styles.resultLabel}>Baseline gross ({result.leaseDays}-day lease)</span>
            <span className={`${styles.resultValue} num`}>{formatMoney(result.baselineGross)}</span>
          </div>
          <div className={styles.resultRow}>
            <span className={styles.resultLabel}>Candidate gross</span>
            <span className={`${styles.resultValue} num`}>{formatMoney(result.candidateGross)}</span>
          </div>
          <div className={styles.resultRow}>
            <span className={styles.resultLabel}>Difference</span>
            <span className={`${styles.resultValue} num ${diff !== null ? (diff >= 0 ? styles.resultValuePos : styles.resultValueNeg) : ""}`}>
              {diff !== null ? (diff >= 0 ? "+" : "") + formatMoney(diff) : "—"}
            </span>
          </div>
          <div className={styles.resultRow}>
            <span className={styles.resultLabel}>Break-even vacancy</span>
            <span className={`${styles.resultValue} num`}>
              {result.breakEvenDays !== null && isFinite(result.breakEvenDays) && result.breakEvenDays >= 0
                ? `${result.breakEvenDays.toFixed(1)} days`
                : result.breakEvenNote.includes("cannot") ? "Cannot match" : "—"}
            </span>
          </div>
          <p className={styles.resultNote}>{result.breakEvenNote}</p>
          <p className={styles.resultNote} style={{ marginTop: "var(--space-2)" }}>
            Gross collection is a hypothetical scenario, not NOI, profit, or expected revenue. Vacancy = unoccupied days within the modeled lease window.
          </p>
        </div>
      )}

      <div className={styles.saveRow} style={{ marginTop: "var(--space-4)", borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-3)" }}>
        <button className={styles.btnSecondary} onClick={handleSave} type="button" disabled={errors.length > 0}>Save scenario</button>
        {saveFeedback === "saved" && <span className={styles.saveConfirm} role="status">Saved</span>}
        {saveFeedback === "error" && <span className={styles.saveError} role="alert">Save failed — storage unavailable</span>}
      </div>
    </div>
  );
}
