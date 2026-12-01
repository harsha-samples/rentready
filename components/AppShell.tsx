"use client";

import { useState } from "react";
import type { CaseData } from "@/lib/domain/types";
import type { ResearchResult } from "@/lib/ai/extract-listing";
import { WorkspaceClient } from "./WorkspaceClient";
import { DynamicWorkspace } from "./DynamicWorkspace";
import { PropertySearch } from "./PropertySearch";
import { ManualEntryForm } from "./ManualEntryForm";
import styles from "./Workspace.module.css";
import searchStyles from "./PropertySearch.module.css";

type Mode = "home" | "default" | "dynamic" | "manual";

interface Props {
  defaultData: CaseData;
}

export function AppShell({ defaultData }: Props) {
  const [mode, setMode] = useState<Mode>("home");
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);

  if (mode === "default") {
    return (
      <div>
        <WorkspaceClient data={defaultData} onBack={() => setMode("home")} />
      </div>
    );
  }

  if (mode === "dynamic" && researchResult) {
    return <DynamicWorkspace result={researchResult} onReset={() => setMode("home")} />;
  }

  if (mode === "manual") {
    return (
      <>
        <header className={styles.header} role="banner">
          <div className={styles.headerBrand}>
            <span className={styles.headerTitle}>RentReady</span>
            <span className={styles.headerSub}>Property decision support</span>
          </div>
          <button
            type="button"
            onClick={() => setMode("home")}
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: "var(--radius-sm)", padding: "2px 10px", fontSize: "var(--text-xs)", cursor: "pointer", fontFamily: "var(--font-body)" }}
          >
            Back
          </button>
        </header>
        <main className={styles.main} style={{ maxWidth: 820 }}>
          <ManualEntryForm
            onResult={(r) => { setResearchResult(r); setMode("dynamic"); }}
          />
        </main>
      </>
    );
  }

  // Home / landing
  return (
    <>
      <header className={styles.header} role="banner">
        <div className={styles.headerBrand}>
          <span className={styles.headerTitle}>RentReady</span>
          <span className={styles.headerSub}>Rental pricing decision support</span>
        </div>
        <div className={styles.headerMeta}>Independent landlord tool</div>
      </header>

      <main>
        <PropertySearch
          onResult={(r) => { setResearchResult(r); setMode("dynamic"); }}
          onManual={() => setMode("manual")}
        />

        <div className={searchStyles.searchWrap} style={{ paddingTop: 0 }}>
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={() => setMode("default")}
            style={{ alignSelf: "center" }}
          >
            Open pre-researched property (183 Hamilton St)
          </button>
        </div>
      </main>
    </>
  );
}
