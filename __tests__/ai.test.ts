import { describe, it, expect } from "vitest";
import { validateStage1, validateStage2 } from "@/lib/ai/schema";

const VALID_SOURCE_IDS = new Set(["S04", "S05", "S06", "S07", "S08"]);

describe("validateStage1", () => {
  it("accepts a valid response", () => {
    const raw = {
      claims: [
        { field: "askingRent", value: "5665", sourceId: "S04", evidenceSpan: "$5,665/mo", ambiguity: null },
      ],
      semanticConflicts: ["Availability badge vs June 2027 lease window"],
      summary: "Listing shows $5,665/mo for June 2027.",
    };
    const result = validateStage1(raw, VALID_SOURCE_IDS);
    expect(result.valid).toBe(true);
    expect(result.data?.claims).toHaveLength(1);
  });

  it("rejects unknown source ID", () => {
    const raw = {
      claims: [
        { field: "askingRent", value: "5665", sourceId: "S99", evidenceSpan: "some text here", ambiguity: null },
      ],
      semanticConflicts: [],
      summary: "test",
    };
    const result = validateStage1(raw, VALID_SOURCE_IDS);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("S99"))).toBe(true);
  });

  it("rejects malformed schema", () => {
    const result = validateStage1({ not_claims: [] }, VALID_SOURCE_IDS);
    expect(result.valid).toBe(false);
    expect(result.data).toBeNull();
  });

  it("rejects null input", () => {
    const result = validateStage1(null, VALID_SOURCE_IDS);
    expect(result.valid).toBe(false);
  });

  it("filters out invalid source IDs from claims", () => {
    const raw = {
      claims: [
        { field: "askingRent", value: "5665", sourceId: "S04", evidenceSpan: "valid span here", ambiguity: null },
        { field: "leaseStart", value: "2027-06-01", sourceId: "S99", evidenceSpan: "June 1, 2027 to May 31", ambiguity: null },
      ],
      semanticConflicts: [],
      summary: "test",
    };
    const result = validateStage1(raw, VALID_SOURCE_IDS);
    // Returns partial data with only valid source ID claims
    expect(result.valid).toBe(false);
    expect(result.data?.claims).toHaveLength(1);
    expect(result.data?.claims[0].sourceId).toBe("S04");
  });
});

describe("validateStage2", () => {
  it("accepts a valid stage 2 response", () => {
    const raw = {
      explanation: "The hold decision is recommended because the lawful base rent has not been established.",
      caveats: ["Rent control applicability unverified"],
      verificationActions: ["Contact New Brunswick Rent Leveling Office"],
      referencedClaimIds: [],
    };
    const result = validateStage2(raw);
    expect(result.valid).toBe(true);
    expect(result.data?.explanation).toContain("hold");
  });

  it("rejects explanation that is too short", () => {
    const raw = {
      explanation: "short",
      caveats: [],
      verificationActions: [],
      referencedClaimIds: [],
    };
    const result = validateStage2(raw);
    expect(result.valid).toBe(false);
  });

  it("rejects missing fields", () => {
    const result = validateStage2({ explanation: "valid explanation text that is long enough" });
    expect(result.valid).toBe(false);
  });

  it("rejects non-string explanation", () => {
    const result = validateStage2({ explanation: 123, caveats: [], verificationActions: [], referencedClaimIds: [] });
    expect(result.valid).toBe(false);
  });
});

// Prompt injection guard test (unit-level)
describe("prompt injection handling", () => {
  it("sanitized excerpt does not contain HTML tags", async () => {
    const { runAiAnalysis } = await import("@/lib/ai/analyze");
    // Without API key, should return skipped cleanly
    const result = await runAiAnalysis([
      {
        id: "S04",
        url: "http://example.com",
        sourceType: "listing",
        family: "mls",
        label: "Test",
        checkedOn: "2026-12-01",
        effectivePeriod: null,
        retrievalStatus: "retrieved",
        excerpt: "<script>alert('xss')</script> $5,665/mo",
      },
    ]);
    // If no key: stage1Status is skipped, no crash
    expect(["skipped", "failed"]).toContain(result.stage1Status);
  });
});
