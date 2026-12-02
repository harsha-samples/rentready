import { describe, it, expect } from "vitest";
import { calcGross, calcBreakEvenDays, runScenario, validateScenarioInput, LEASE_DAYS } from "@/lib/domain/scenario";
import { analyzeComparables } from "@/lib/domain/comparables";
import { numericDiscrepancy, detectTaxDiscrepancy, findDuplicateListings } from "@/lib/domain/reconcile";
import type { Comparable, Source } from "@/lib/domain/types";

// --- Scenario / financial calculations ---

describe("LEASE_DAYS", () => {
  it("is 366 for June 1 2027 to May 31 2028", () => {
    expect(LEASE_DAYS).toBe(366);
  });
});

describe("calcGross", () => {
  it("$5,665 at zero vacancy = $67,980", () => {
    expect(calcGross(5665, 0, 366)).toBe(67980);
  });

  it("$6,000 at 30 days = $66,098.36", () => {
    expect(calcGross(6000, 30, 366)).toBe(66098.36);
  });

  it("$6,500 at zero vacancy = $78,000", () => {
    expect(calcGross(6500, 0, 366)).toBe(78000);
  });

  it("$6,000 at 60 days = $60,196.72 (rounded cents)", () => {
    const result = calcGross(6000, 60, 366);
    expect(result).toBeCloseTo(60196.72, 1);
  });

  it("returns NaN for negative rent", () => {
    expect(calcGross(-100, 0, 366)).toBeNaN();
  });

  it("returns NaN for non-integer vacancy", () => {
    expect(calcGross(5665, 1.5, 366)).toBeNaN();
  });

  it("returns NaN for vacancy > leaseDays", () => {
    expect(calcGross(5665, 400, 366)).toBeNaN();
  });

  it("returns NaN for negative vacancy", () => {
    expect(calcGross(5665, -1, 366)).toBeNaN();
  });

  it("returns NaN for Infinity rent", () => {
    expect(calcGross(Infinity, 0, 366)).toBeNaN();
  });

  it("zero rent zero vacancy = zero gross", () => {
    expect(calcGross(0, 0, 366)).toBe(0);
  });
});

describe("calcBreakEvenDays", () => {
  it("$6,000 candidate breaks even at ~20.435 days relative to $67,980 baseline", () => {
    const days = calcBreakEvenDays(67980, 6000, 366);
    expect(days).not.toBeNull();
    expect(days!).toBeCloseTo(20.435, 2);
  });

  it("returns null when candidate rent is zero", () => {
    expect(calcBreakEvenDays(67980, 0, 366)).toBeNull();
  });

  it("returns null when baseline is not finite", () => {
    expect(calcBreakEvenDays(NaN, 6000, 366)).toBeNull();
  });

  it("returns negative when candidate cannot match baseline at full occupancy", () => {
    // candidate rent $3,000 annual = $36,000 < baseline $67,980
    const days = calcBreakEvenDays(67980, 3000, 366);
    expect(days).not.toBeNull();
    expect(days!).toBeLessThan(0);
  });
});

describe("validateScenarioInput", () => {
  it("accepts valid input with no errors", () => {
    expect(validateScenarioInput({ baselineRent: 5665, candidateRent: 6000, baselineVacancy: 0, candidateVacancy: 30, concessions: 0 })).toHaveLength(0);
  });

  it("rejects negative baseline rent", () => {
    const errs = validateScenarioInput({ baselineRent: -1, candidateRent: 6000, baselineVacancy: 0, candidateVacancy: 0, concessions: 0 });
    expect(errs.length).toBeGreaterThan(0);
  });

  it("rejects fractional vacancy", () => {
    const errs = validateScenarioInput({ baselineRent: 5665, candidateRent: 6000, baselineVacancy: 1.5, candidateVacancy: 0, concessions: 0 });
    expect(errs.length).toBeGreaterThan(0);
  });

  it("rejects vacancy exceeding lease days", () => {
    const errs = validateScenarioInput({ baselineRent: 5665, candidateRent: 6000, baselineVacancy: 400, candidateVacancy: 0, concessions: 0 });
    expect(errs.length).toBeGreaterThan(0);
  });

  it("rejects NaN rent", () => {
    const errs = validateScenarioInput({ baselineRent: NaN, candidateRent: 6000, baselineVacancy: 0, candidateVacancy: 0, concessions: 0 });
    expect(errs.length).toBeGreaterThan(0);
  });
});

describe("runScenario", () => {
  it("produces correct baseline and candidate gross", () => {
    const r = runScenario({ baselineRent: 5665, candidateRent: 6000, baselineVacancy: 0, candidateVacancy: 30, concessions: 0 });
    expect(r.baselineGross).toBe(67980);
    expect(r.candidateGross).toBe(66098.36);
    expect(r.leaseDays).toBe(366);
  });
});

// --- Comparables ---

const makeComp = (overrides: Partial<Comparable>): Comparable => ({
  id: "CMP00",
  address: "1 Test St, New Brunswick, NJ",
  sourceId: "S18",
  askingRent: 7000,
  bedrooms: 6,
  bathrooms: 2,
  leaseMonth: "2027-06",
  rentalBasis: "whole-house",
  notes: "",
  included: true,
  exclusionReason: null,
  ...overrides,
});

describe("analyzeComparables", () => {
  it("returns low evidence when no eligible comps", () => {
    const result = analyzeComparables([]);
    expect(result.lowEvidence).toBe(true);
    expect(result.count).toBe(0);
  });

  it("excludes 2-bedroom unit", () => {
    const result = analyzeComparables([makeComp({ bedrooms: 2, included: false })]);
    expect(result.eligible).toHaveLength(0);
    expect(result.excluded).toHaveLength(1);
  });

  it("excludes unit with null rent", () => {
    const result = analyzeComparables([makeComp({ askingRent: null })]);
    expect(result.eligible).toHaveLength(0);
  });

  it("excludes unit with wrong lease timing", () => {
    const result = analyzeComparables([makeComp({ leaseMonth: "2026-01", included: false })]);
    expect(result.eligible).toHaveLength(0);
  });

  it("excludes already-flagged exclusion", () => {
    const comp = makeComp({ included: false, exclusionReason: "pre-excluded" });
    const result = analyzeComparables([comp]);
    expect(result.eligible).toHaveLength(0);
    expect(result.excluded).toHaveLength(1);
  });

  it("computes correct median for $6,436 / $7,593 / $8,235", () => {
    const comps = [
      makeComp({ id: "C1", askingRent: 8235, bedrooms: 6 }),
      makeComp({ id: "C2", askingRent: 6436, bedrooms: 6 }),
      makeComp({ id: "C3", askingRent: 7593, bedrooms: 5 }),
    ];
    const result = analyzeComparables(comps);
    expect(result.count).toBe(3);
    expect(result.median).toBe(7593);
    expect(result.min).toBe(6436);
    expect(result.max).toBe(8235);
    expect(result.lowEvidence).toBe(true); // fewer than 5
  });
});

// --- Reconciliation utilities ---

describe("numericDiscrepancy", () => {
  it("detects $2,723 gap between ask and estimate", () => {
    expect(numericDiscrepancy(5665, 2942)).toBe(2723);
  });
});

describe("detectTaxDiscrepancy", () => {
  it("detects NJParcels $307,000 total vs $688,000 components", () => {
    expect(detectTaxDiscrepancy(307000, 190500, 497500)).toBe(true);
  });

  it("returns false when components match total", () => {
    expect(detectTaxDiscrepancy(100000, 40000, 60000)).toBe(false);
  });
});

describe("findDuplicateListings", () => {
  it("identifies MLS syndications as duplicates", () => {
    const sources: Source[] = [
      { id: "S04", url: "", sourceType: "listing", family: "mls-2707553r", label: "", checkedOn: "", effectivePeriod: null, retrievalStatus: "retrieved", excerpt: "" },
      { id: "S05", url: "", sourceType: "listing", family: "mls-2707553r", label: "", checkedOn: "", effectivePeriod: null, retrievalStatus: "retrieved", excerpt: "" },
      { id: "S07", url: "", sourceType: "listing", family: "mls-2707553r", label: "", checkedOn: "", effectivePeriod: null, retrievalStatus: "retrieved", excerpt: "" },
    ];
    const dups = findDuplicateListings(sources);
    expect(dups).toHaveLength(1);
    expect(dups[0]).toHaveLength(3);
  });

  it("does not duplicate non-listing sources", () => {
    const sources: Source[] = [
      { id: "S06", url: "", sourceType: "aggregator", family: "redfin", label: "", checkedOn: "", effectivePeriod: null, retrievalStatus: "retrieved", excerpt: "" },
    ];
    expect(findDuplicateListings(sources)).toHaveLength(0);
  });
});
