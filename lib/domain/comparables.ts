import type { Comparable, ComparableAnalysis } from "./types";

const MIN_BEDROOMS = 5;
const MAX_BEDROOMS = 7;
const LOW_EVIDENCE_THRESHOLD = 5;

/** Eligible months for lease timing: within 60 days of June 2027 */
function isTimingEligible(leaseMonth: string | null): boolean {
  if (!leaseMonth) return false;
  const eligible = ["2027-04", "2027-05", "2027-06", "2027-07", "2027-08"];
  return eligible.includes(leaseMonth);
}

export function analyzeComparables(comps: Comparable[]): ComparableAnalysis {
  const excluded: Comparable[] = [];
  const eligible: Comparable[] = [];

  for (const comp of comps) {
    if (!comp.included || comp.exclusionReason) {
      excluded.push(comp);
      continue;
    }

    // Exclude subject property (should not be in list but guard anyway)
    if (comp.address.includes("183 Hamilton")) {
      excluded.push({ ...comp, exclusionReason: "Subject property excluded from comparables" });
      continue;
    }

    // Require whole-house rental basis
    if (comp.rentalBasis !== "whole-house") {
      excluded.push({ ...comp, exclusionReason: "Per-room or unknown rental basis excluded" });
      continue;
    }

    // Require known rent
    if (comp.askingRent === null || comp.askingRent <= 0) {
      excluded.push({ ...comp, exclusionReason: "Rent not established" });
      continue;
    }

    // Require bedroom count in 5–7 range
    if (comp.bedrooms < MIN_BEDROOMS || comp.bedrooms > MAX_BEDROOMS) {
      excluded.push({ ...comp, exclusionReason: `Bedroom count ${comp.bedrooms} outside 5–7 range` });
      continue;
    }

    // Require lease timing
    if (!isTimingEligible(comp.leaseMonth)) {
      excluded.push({ ...comp, exclusionReason: "Lease timing outside ±60 days of June 2027" });
      continue;
    }

    eligible.push(comp);
  }

  if (eligible.length === 0) {
    return {
      eligible,
      excluded,
      median: null,
      min: null,
      max: null,
      count: 0,
      lowEvidence: true,
      note: "No eligible comparables. Market pricing recommendation withheld.",
    };
  }

  const rents = eligible.map((c) => c.askingRent as number).sort((a, b) => a - b);
  const count = rents.length;
  const min = rents[0];
  const max = rents[count - 1];

  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (rents[mid - 1] + rents[mid]) / 2 : rents[mid];

  const lowEvidence = count < LOW_EVIDENCE_THRESHOLD;

  return {
    eligible,
    excluded,
    median,
    min,
    max,
    count,
    lowEvidence,
    note: lowEvidence
      ? `Only ${count} eligible comparable${count === 1 ? "" : "s"} (fewer than ${LOW_EVIDENCE_THRESHOLD} required for a supported market estimate). Descriptive values shown as market context only.`
      : `${count} eligible comparables. Descriptive statistics shown.`,
  };
}
