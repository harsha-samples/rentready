import type { Comparable, ComparableAnalysis } from "./types";

const LOW_EVIDENCE_THRESHOLD = 5;

export function analyzeComparables(comps: Comparable[]): ComparableAnalysis {
  const excluded = comps.filter(c => !c.included || !!c.exclusionReason);
  const eligible = comps.filter(
    c => c.included && !c.exclusionReason && c.askingRent != null && c.askingRent > 0
  );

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
