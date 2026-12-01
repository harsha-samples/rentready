import type { ComparableAnalysis, Conflict, Decision, RegulatoryItem } from "./types";
import { LEASE_DAYS } from "./scenario";

const OBSERVED_ASK = 5665;

export function computeDecision(
  conflicts: Conflict[],
  compAnalysis: ComparableAnalysis,
  regulatoryChecklist: RegulatoryItem[]
): Decision {
  const blockingConflicts = conflicts.filter((c) => c.decisionImpact === "blocking");
  const missingCritical = regulatoryChecklist.filter((r) => r.status === "missing" || r.status === "unresolved");

  const blockingIssues: string[] = [];

  for (const c of blockingConflicts) {
    blockingIssues.push(`${c.field}: ${c.reason}`);
  }

  // Missing lawful rent and occupancy cert are hard blocks
  const lawfulRentMissing = regulatoryChecklist.some((r) => r.item.toLowerCase().includes("lawful") && r.status === "missing");
  const occupancyMissing = regulatoryChecklist.some((r) => r.item.toLowerCase().includes("occupancy") && r.status === "missing");

  if (lawfulRentMissing) {
    blockingIssues.push("Lawful base rent not established — cannot determine if increase is legally permissible");
  }
  if (occupancyMissing) {
    blockingIssues.push("Official certificate of occupancy for 10-occupant configuration not obtained");
  }

  if (blockingIssues.length > 0 || compAnalysis.lowEvidence) {
    const verificationChecklist = [
      ...missingCritical.map((r) => r.action),
      ...(compAnalysis.lowEvidence ? ["Obtain additional verified 6-bedroom rental comparables for June 2027 lease period"] : []),
    ];

    return {
      outcome: "hold",
      gate: "blocked",
      headline: "Hold for Verification",
      rationale: blockingIssues.length > 0
        ? `${blockingIssues.length} unresolved regulatory or legal issue${blockingIssues.length > 1 ? "s" : ""} and insufficient comparable evidence prevent a supported pricing recommendation. The observed asking rent of $${OBSERVED_ASK.toLocaleString()}/mo is the current baseline.`
        : `Insufficient comparable evidence (${compAnalysis.count} of ${5} required). Descriptive market data shown as context only.`,
      blockingIssues,
      verificationChecklist: verificationChecklist.length > 0 ? verificationChecklist : ["Verify all regulatory requirements"],
    };
  }

  // If we had sufficient evidence, derive a recommendation
  const median = compAnalysis.median!;
  const pctDiff = (median - OBSERVED_ASK) / OBSERVED_ASK;

  if (pctDiff > 0.05) {
    return {
      outcome: "increase",
      gate: "open",
      headline: "Consider Increasing Asking Rent",
      rationale: `Eligible comparables show a median of $${median.toLocaleString()}/mo, ${(pctDiff * 100).toFixed(1)}% above the current ask of $${OBSERVED_ASK.toLocaleString()}/mo.`,
      blockingIssues: [],
      verificationChecklist: ["Confirm comparable quality and lease terms before adjusting"],
    };
  } else if (pctDiff < -0.05) {
    return {
      outcome: "decrease",
      gate: "open",
      headline: "Consider Reducing Asking Rent",
      rationale: `Eligible comparables show a median of $${median.toLocaleString()}/mo, below the current ask. Consider whether the current ask reflects condition premiums.`,
      blockingIssues: [],
      verificationChecklist: ["Confirm comparable quality and lease terms before adjusting"],
    };
  } else {
    return {
      outcome: "retain",
      gate: "open",
      headline: "Retain Current Asking Rent",
      rationale: `Current ask of $${OBSERVED_ASK.toLocaleString()}/mo is within 5% of the ${compAnalysis.count}-comparable median. No change indicated by available market data.`,
      blockingIssues: [],
      verificationChecklist: [],
    };
  }
}

export { LEASE_DAYS };
