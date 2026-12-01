import { AppShell } from "@/components/AppShell";
import caseData from "@/data/case.json";
import type { CaseData } from "@/lib/domain/types";

export default function Home() {
  const data = caseData as CaseData;
  return <AppShell defaultData={data} />;
}
