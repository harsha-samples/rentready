import { z } from "zod";

export const ExtractedClaimSchema = z.object({
  field: z.string().min(1),
  value: z.string().min(1),
  sourceId: z.string().regex(/^S\d+$/),
  evidenceSpan: z.string().min(1),
  ambiguity: z.string().nullable(),
});

export const Stage1ResponseSchema = z.object({
  claims: z.array(ExtractedClaimSchema),
  semanticConflicts: z.array(z.string()),
  summary: z.string(),
});

export const Stage2ResponseSchema = z.object({
  explanation: z.string().min(10).max(2000),
  caveats: z.array(z.string()),
  verificationActions: z.array(z.string()),
  referencedClaimIds: z.array(z.string()),
});

export type Stage1Response = z.infer<typeof Stage1ResponseSchema>;
export type Stage2Response = z.infer<typeof Stage2ResponseSchema>;

/** Validate Stage 1 response and check source IDs exist */
export function validateStage1(raw: unknown, validSourceIds: Set<string>): {
  valid: boolean;
  data: Stage1Response | null;
  errors: string[];
} {
  const result = Stage1ResponseSchema.safeParse(raw);
  if (!result.success) {
    return { valid: false, data: null, errors: result.error.issues.map((e) => e.message) };
  }

  const errors: string[] = [];
  for (const claim of result.data.claims) {
    if (!validSourceIds.has(claim.sourceId)) {
      errors.push(`Unknown source ID: ${claim.sourceId}`);
    }
    if (!claim.evidenceSpan || claim.evidenceSpan.length < 5) {
      errors.push(`Claim for field '${claim.field}' has insufficient evidence span`);
    }
  }

  if (errors.length > 0) {
    // Reject claims with invalid source IDs
    const validClaims = result.data.claims.filter((c) => validSourceIds.has(c.sourceId));
    return {
      valid: errors.length === 0,
      data: { ...result.data, claims: validClaims },
      errors,
    };
  }

  return { valid: true, data: result.data, errors: [] };
}

export function validateStage2(raw: unknown): {
  valid: boolean;
  data: Stage2Response | null;
  errors: string[];
} {
  const result = Stage2ResponseSchema.safeParse(raw);
  if (!result.success) {
    return { valid: false, data: null, errors: result.error.issues.map((e) => e.message) };
  }
  return { valid: true, data: result.data, errors: [] };
}
