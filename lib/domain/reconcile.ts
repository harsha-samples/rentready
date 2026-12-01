import type { Conflict, Source } from "./types";

/** Detect numeric gap between two values */
export function numericDiscrepancy(a: number, b: number): number {
  return Math.abs(a - b);
}

/** True if two source IDs belong to the same listing family (MLS syndication) */
export function isSameFamily(src1: Source, src2: Source): boolean {
  return src1.family === src2.family;
}

/** Check if a conflict is decision-blocking */
export function isBlocking(conflict: Conflict): boolean {
  return conflict.decisionImpact === "blocking" || (conflict.critical && conflict.decisionImpact !== "informational");
}

/** Detect the NJParcels arithmetic discrepancy: land + improvement ≠ total */
export function detectTaxDiscrepancy(total: number, land: number, improvement: number): boolean {
  const componentsSum = land + improvement;
  return Math.abs(componentsSum - total) > 1;
}

/** Classify conflicts into critical vs informational groups */
export function classifyConflicts(conflicts: Conflict[]): {
  blocking: Conflict[];
  moderate: Conflict[];
  informational: Conflict[];
} {
  return {
    blocking: conflicts.filter((c) => c.decisionImpact === "blocking"),
    moderate: conflicts.filter((c) => c.decisionImpact === "moderate"),
    informational: conflicts.filter((c) => c.decisionImpact === "informational"),
  };
}

/** Returns source IDs that are duplicates of the same MLS family */
export function findDuplicateListings(sources: Source[]): string[][] {
  const byFamily = new Map<string, string[]>();
  for (const src of sources) {
    if (src.sourceType === "listing") {
      const existing = byFamily.get(src.family) ?? [];
      byFamily.set(src.family, [...existing, src.id]);
    }
  }
  return Array.from(byFamily.values()).filter((ids) => ids.length > 1);
}
