export type EvidenceStatus = "verified" | "provisional" | "disputed" | "missing" | "not_applicable";
export type ConflictType = "different-metrics" | "temporal-semantic" | "arithmetic-discrepancy" | "unresolved-date" | "missing-verification" | "version-conflict";
export type DecisionOutcome = "retain" | "increase" | "decrease" | "hold";
export type DecisionGate = "open" | "blocked";
export type AiStageStatus = "success" | "partial" | "failed" | "skipped";
export type RetrievalStatus = "retrieved" | "retrieved-incomplete" | "not-retrieved";

export interface Source {
  id: string;
  url: string;
  sourceType: string;
  family: string;
  label: string;
  checkedOn: string;
  effectivePeriod: string | null;
  retrievalStatus: RetrievalStatus;
  excerpt: string;
}

export interface PropertyFact<T = number | string | null> {
  value: T;
  unit?: string;
  sourceId: string | null;
  status: EvidenceStatus;
  note?: string;
}

export interface ConflictValue {
  metric: string;
  value: number | string | null;
  sourceId: string | null;
}

export interface Conflict {
  id: string;
  field: string;
  type: ConflictType;
  values: ConflictValue[];
  gap: number | null;
  resolution: string;
  reason: string;
  decisionImpact: "informational" | "moderate" | "blocking";
  critical: boolean;
}

export interface Comparable {
  id: string;
  address: string;
  sourceId: string;
  askingRent: number | null;
  bedrooms: number;
  bathrooms: number;
  leaseMonth: string | null;
  rentalBasis: string;
  notes: string;
  included: boolean;
  exclusionReason: string | null;
}

export interface ComparableAnalysis {
  eligible: Comparable[];
  excluded: Comparable[];
  median: number | null;
  min: number | null;
  max: number | null;
  count: number;
  lowEvidence: boolean;
  note: string;
}

export interface LeaseTerm {
  startDate: string;
  endDate: string;
  totalDays: number;
  note: string;
}

export interface ScenarioInput {
  baselineRent: number;
  candidateRent: number;
  baselineVacancy: number;
  candidateVacancy: number;
  concessions: number;
}

export interface ScenarioResult {
  baselineGross: number;
  candidateGross: number;
  grossDifference: number;
  breakEvenDays: number | null;
  breakEvenNote: string;
  leaseDays: number;
}

export interface RegulatoryItem {
  item: string;
  status: "verified" | "unresolved" | "missing";
  action: string;
}

export interface Decision {
  outcome: DecisionOutcome;
  gate: DecisionGate;
  headline: string;
  rationale: string;
  blockingIssues: string[];
  verificationChecklist: string[];
}

export interface AiResult {
  stage1Status: AiStageStatus;
  stage2Status: AiStageStatus;
  explanation: string | null;
  extractedClaims: ExtractedClaim[];
  elapsedMs: number | null;
  errorMessage: string | null;
}

export interface ExtractedClaim {
  field: string;
  value: string;
  sourceId: string;
  evidenceSpan: string;
  ambiguity: string | null;
}

export interface CaseData {
  meta: {
    version: string;
    researchDate: string;
    slug?: string;
    preview?: {
      decisionOutcome: "retain" | "increase" | "decrease" | "hold";
      decisionHeadline: string;
      askingRent: number;
      bedrooms: number;
      bathrooms: number;
      propertyType: string;
      conflictCount: number;
      sourceCount: number;
    };
    property: {
      address: string;
      city: string;
      state: string;
      zip: string;
      county: string;
      block: string;
      lot: string;
      mlsId: string;
    };
  };
  sources: Source[];
  propertyFacts: Record<string, PropertyFact>;
  conflicts: Conflict[];
  comparables: Comparable[];
  leaseTerm: LeaseTerm;
  regulatoryChecklist: RegulatoryItem[];
}
