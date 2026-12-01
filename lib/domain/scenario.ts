import type { ScenarioInput, ScenarioResult } from "./types";

/** Lease term for 183 Hamilton St: June 1, 2027 to May 31, 2028 = 366 days */
export const LEASE_DAYS = 366;

/**
 * Daily-prorated gross rental collection for a lease period.
 * gross = monthlyRent × 12 × (leaseDays − vacancyDays) / leaseDays − concessions
 */
export function calcGross(
  monthlyRent: number,
  vacancyDays: number,
  leaseDays: number,
  concessions = 0
): number {
  if (!isFinite(monthlyRent) || monthlyRent < 0) return NaN;
  if (!isFinite(vacancyDays) || !Number.isInteger(vacancyDays) || vacancyDays < 0 || vacancyDays > leaseDays) return NaN;
  if (!isFinite(leaseDays) || leaseDays <= 0) return NaN;
  if (!isFinite(concessions) || concessions < 0) return NaN;

  const annual = monthlyRent * 12;
  const occupied = leaseDays - vacancyDays;
  const gross = annual * (occupied / leaseDays) - concessions;
  return Math.round(gross * 100) / 100;
}

/**
 * Break-even vacant days: how many days can the candidate rent have vacant
 * while still matching or exceeding the baseline gross collection.
 * Returns null when baseline or candidate rent is zero.
 */
export function calcBreakEvenDays(
  baselineGross: number,
  candidateRent: number,
  leaseDays: number
): number | null {
  if (!isFinite(baselineGross) || !isFinite(candidateRent) || candidateRent <= 0 || leaseDays <= 0) {
    return null;
  }
  const annualCandidate = candidateRent * 12;
  const days = leaseDays * (1 - baselineGross / annualCandidate);
  return Math.round(days * 1000) / 1000;
}

export function runScenario(input: ScenarioInput, leaseDays = LEASE_DAYS): ScenarioResult {
  const baselineGross = calcGross(input.baselineRent, input.baselineVacancy, leaseDays, input.concessions);
  const candidateGross = calcGross(input.candidateRent, input.candidateVacancy, leaseDays, input.concessions);

  const breakEvenDays = isFinite(baselineGross)
    ? calcBreakEvenDays(baselineGross, input.candidateRent, leaseDays)
    : null;

  let breakEvenNote = "";
  if (breakEvenDays === null) {
    breakEvenNote = "Not applicable (zero or invalid rent)";
  } else if (breakEvenDays < 0) {
    breakEvenNote = "Candidate cannot match baseline even at full occupancy";
  } else if (breakEvenDays > leaseDays) {
    breakEvenNote = "Candidate exceeds baseline at any vacancy level";
  } else {
    breakEvenNote = `Candidate matches baseline gross at ${breakEvenDays.toFixed(1)} vacant days`;
  }

  return {
    baselineGross: isFinite(baselineGross) ? baselineGross : NaN,
    candidateGross: isFinite(candidateGross) ? candidateGross : NaN,
    grossDifference: isFinite(candidateGross) && isFinite(baselineGross) ? Math.round((candidateGross - baselineGross) * 100) / 100 : NaN,
    breakEvenDays,
    breakEvenNote,
    leaseDays,
  };
}

export function formatMoney(cents: number): string {
  if (!isFinite(cents)) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(cents);
}

export function formatMoneyExact(cents: number): string {
  if (!isFinite(cents)) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents);
}

export function validateScenarioInput(input: ScenarioInput): string[] {
  const errors: string[] = [];
  if (!isFinite(input.baselineRent) || input.baselineRent <= 0) errors.push("Baseline rent must be a positive number");
  if (!isFinite(input.candidateRent) || input.candidateRent <= 0) errors.push("Candidate rent must be a positive number");
  if (!isFinite(input.baselineVacancy) || !Number.isInteger(input.baselineVacancy) || input.baselineVacancy < 0 || input.baselineVacancy > LEASE_DAYS) {
    errors.push(`Baseline vacancy must be a whole number between 0 and ${LEASE_DAYS}`);
  }
  if (!isFinite(input.candidateVacancy) || !Number.isInteger(input.candidateVacancy) || input.candidateVacancy < 0 || input.candidateVacancy > LEASE_DAYS) {
    errors.push(`Candidate vacancy must be a whole number between 0 and ${LEASE_DAYS}`);
  }
  if (!isFinite(input.concessions) || input.concessions < 0) errors.push("Concessions must be zero or positive");
  return errors;
}
