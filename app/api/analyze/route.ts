import { NextResponse } from "next/server";
import { runAiAnalysis } from "@/lib/ai/analyze";
import caseData from "@/data/case.json";
import type { CaseData } from "@/lib/domain/types";

export async function POST(): Promise<NextResponse> {
  try {
    const data = caseData as CaseData;
    const result = await runAiAnalysis(data.sources);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        stage1Status: "failed",
        stage2Status: "skipped",
        explanation: null,
        extractedClaims: [],
        elapsedMs: null,
        errorMessage: err instanceof Error ? err.message : "Analysis failed",
      },
      { status: 500 }
    );
  }
}
