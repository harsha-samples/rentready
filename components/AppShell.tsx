"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { CaseData } from "@/lib/domain/types";
import type { ResearchResult } from "@/lib/ai/extract-listing";
import { WorkspaceClient } from "./WorkspaceClient";
import { DynamicWorkspace } from "./DynamicWorkspace";
import { PropertySearch } from "./PropertySearch";
import { ManualEntryForm } from "./ManualEntryForm";
import styles from "./Workspace.module.css";

type Mode = "home" | "dynamic" | "manual";

interface Props {
  cases: CaseData[];
}

const viewTransition = {
  duration: 0.25,
  ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
};

export function AppShell({ cases }: Props) {
  const [mode, setMode] = useState<Mode>("home");
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);

  const isCase = selectedCase !== null && mode === "home";
  const isDynamic = mode === "dynamic" && researchResult;
  const isManual = mode === "manual";

  const activeKey = isCase
    ? "case"
    : isDynamic
    ? "dynamic"
    : isManual
    ? "manual"
    : "home";

  return (
    <AnimatePresence mode="wait">
      {isCase && (
        <motion.div
          key="case"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={viewTransition}
        >
          <WorkspaceClient data={selectedCase} onBack={() => setSelectedCase(null)} />
        </motion.div>
      )}

      {!isCase && isDynamic && (
        <motion.div
          key="dynamic"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={viewTransition}
        >
          <DynamicWorkspace result={researchResult} onReset={() => setMode("home")} />
        </motion.div>
      )}

      {!isCase && !isDynamic && isManual && (
        <motion.div
          key="manual"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={viewTransition}
        >
          <header className={styles.header} role="banner">
            <div className={styles.headerBrand}>
              <span className={styles.headerTitle}>RentReady</span>
              <span className={styles.headerSub}>Harsha Rajendra</span>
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
        </motion.div>
      )}

      {!isCase && !isDynamic && !isManual && (
        <motion.div
          key="home"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={viewTransition}
        >
          <PropertySearch
            cases={cases}
            onResult={(r) => { setResearchResult(r); setMode("dynamic"); }}
            onManual={() => setMode("manual")}
            onCase={(c) => { setSelectedCase(c); setMode("home"); }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
