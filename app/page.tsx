import { WorkspaceClient } from "@/components/WorkspaceClient";
import caseData from "@/data/case.json";
import type { CaseData } from "@/lib/domain/types";

export default function Home() {
  const data = caseData as CaseData;
  return <WorkspaceClient data={data} />;
}
