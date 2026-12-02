import { AppShell } from "@/components/AppShell";
import type { CaseData } from "@/lib/domain/types";

// Import all case files
import njCase from "@/data/cases/new-brunswick-nj.json";
import chicagoCase from "@/data/cases/chicago-il.json";
import austinCase from "@/data/cases/austin-tx.json";
import seattleCase from "@/data/cases/seattle-wa.json";
import phillyCase from "@/data/cases/philadelphia-pa.json";
import miamiCase from "@/data/cases/miami-fl.json";
import nashvilleCase from "@/data/cases/nashville-tn.json";

export default function Home() {
  const cases = [njCase, chicagoCase, austinCase, seattleCase, phillyCase, miamiCase, nashvilleCase] as CaseData[];
  return <AppShell cases={cases} />;
}
