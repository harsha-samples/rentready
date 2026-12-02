"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { CaseData, ScenarioInput, AiResult, Decision } from "@/lib/domain/types";
import { analyzeComparables } from "@/lib/domain/comparables";
import { computeDecision } from "@/lib/domain/decision";
import { formatMoney } from "@/lib/domain/scenario";
import { loadStoredState, saveNote } from "@/lib/storage";
import { DecisionSummary } from "./DecisionSummary";
import { ScenarioPanel } from "./ScenarioPanel";
import { EvidenceTable } from "./EvidenceTable";
import { ComparablesTable } from "./ComparablesTable";
import styles from "./Workspace.module.css";

type Tab = "overview" | "evidence" | "comparables";

interface Props {
  data: CaseData;
  onBack?: () => void;
}

export function WorkspaceClient({ data, onBack }: Props) {
  const compAnalysis = analyzeComparables(data.comparables);
  const initialDecision = computeDecision(data.conflicts, compAnalysis, data.regulatoryChecklist, (data.propertyFacts.askingRent?.value as number) || 0);

  const [tab, setTab] = useState<Tab>("overview");
  const [decision] = useState<Decision>(initialDecision);
  const [scenario, setScenario] = useState<ScenarioInput>(() => loadStoredState().scenario);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [note, setNote] = useState(() => loadStoredState().note);
  const [noteSaveStatus, setNoteSaveStatus] = useState<"saved" | "error" | null>(null);
  const noteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleScenarioChange(input: ScenarioInput) {
    setScenario(input);
  }

  async function handleAnalyze() {
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch("/api/analyze", { method: "POST" });
      const data: AiResult = await res.json();
      setAiResult(data);
    } catch {
      setAiResult({
        stage1Status: "failed",
        stage2Status: "skipped",
        explanation: null,
        extractedClaims: [],
        elapsedMs: null,
        errorMessage: "Request failed. Check network connection.",
      });
    } finally {
      setAiLoading(false);
    }
  }

  function handleSaveNote() {
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    const ok = saveNote(note);
    setNoteSaveStatus(ok ? "saved" : "error");
    noteTimerRef.current = setTimeout(() => setNoteSaveStatus(null), 2500);
  }

  const ask = (data.propertyFacts.askingRent as { value: number }).value;

  return (
    <>
      <header className={styles.header} role="banner">
        <div className={styles.headerBrand}>
          <span className={styles.headerTitle}>RentReady</span>
          <span className={styles.headerSub}>Harsha Rajendra</span>
        </div>
        <div className={styles.headerMeta} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <span>Research: {data.meta.researchDate} · Snapshot only</span>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: "var(--radius-sm)", padding: "2px 10px", fontSize: "var(--text-xs)", cursor: "pointer", fontFamily: "var(--font-body)" }}
            >
              Research another
            </button>
          )}
        </div>
      </header>

      <motion.div className={styles.propertyBar} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
        <div>
          <h1 className={styles.propertyAddress}>183 Hamilton Street, New Brunswick, NJ 08901</h1>
          <div className={styles.propertyMeta}>
            <span>6 beds · 2 baths</span>
            <span>MLS {data.meta.property.mlsId}</span>
            <span>Block {data.meta.property.block}, Lot {data.meta.property.lot}</span>
            <span>Lease: June 1, 2027 — May 31, 2028 ({data.leaseTerm.totalDays} days)</span>
            <a href="https://www.zillow.com/homedetails/183-Hamilton-St-New-Brunswick-NJ-08901/39104354_zpid/" target="_blank" rel="noopener noreferrer">View listing [S04]</a>
          </div>
        </div>
        <div className={styles.propertyAsk}>
          <div className={styles.propertyAskLabel}>Current asking rent</div>
          <div className={`${styles.propertyAskValue} num`}>{formatMoney(ask)}/mo</div>
          <div className={styles.propertyAskSub}>Advertised · not signed · not legally approved</div>
        </div>
      </motion.div>

      <nav className={styles.tabs} role="tablist" aria-label="Workspace sections">
        {(["overview", "evidence", "comparables"] as Tab[]).map((t) => (
          <motion.button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`${styles.tab} ${tab === t ? styles.tabActive : ""}`}
            onClick={() => setTab(t)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {t === "overview" ? "Overview" : t === "evidence" ? "Evidence & Sources" : "Comparable Rentals"}
          </motion.button>
        ))}
      </nav>

      <main className={styles.main} role="main">
        <div className={styles.researchNotice}>
          Research snapshot: {data.meta.researchDate}. Source data may change. Verify current availability, rent, and regulatory status before making a decision.
        </div>

        <AnimatePresence mode="wait">
        {tab === "overview" && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: "easeOut" }}>
          <>
            {/* KPI strip */}
            <motion.div
              className={styles.kpiStrip}
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
            >
              <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
                <div className={styles.kpiLabel}>Asking Rent</div>
                <div className={`${styles.kpiValue} num`}>{formatMoney(ask)}</div>
                <div className={styles.kpiSub}>per month · advertised</div>
              </motion.div>
              <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
                <div className={styles.kpiLabel}>Comparables</div>
                <div className={styles.kpiValue}>{compAnalysis.count}</div>
                <div className={styles.kpiSub}>{compAnalysis.lowEvidence ? "low evidence" : "adequate"}</div>
              </motion.div>
              <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
                <div className={styles.kpiLabel}>Comp Median</div>
                <div className={`${styles.kpiValue} num`}>{compAnalysis.median ? formatMoney(compAnalysis.median) : "—"}</div>
                <div className={styles.kpiSub}>asking rents · unverified</div>
              </motion.div>
              <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
                <div className={styles.kpiLabel}>Lease Term</div>
                <div className={styles.kpiValue}>{data.leaseTerm.totalDays}</div>
                <div className={styles.kpiSub}>days · Jun 2027 – May 2028</div>
              </motion.div>
            </motion.div>

            <DecisionSummary decision={decision} onReviewMissing={() => setTab("evidence")} />

            {/* Comparable property cards */}
            {compAnalysis.count > 0 && (
              <div className={styles.compSection}>
                <div className={styles.compSectionHeader}>
                  <div className={styles.panelHeader} style={{ marginBottom: 0 }}>Comparable Properties</div>
                  <button className={styles.btnSecondary} onClick={() => setTab("comparables")} type="button" style={{ fontSize: "var(--text-xs)" }}>View all</button>
                </div>
                <div className={styles.compCardGrid}>
                  {data.comparables.filter(c => c.included && c.askingRent).slice(0, 3).map((comp, i) => {
                    const cardBgs = ["#F0EFFD", "#FDF0F5", "#FDFAEC"];
                    const delta = comp.askingRent! - ask;
                    return (
                      <motion.div
                        key={comp.id}
                        className={styles.compCard}
                        style={{ background: cardBgs[i] || "var(--color-surface)" }}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.35, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                        whileHover={{ y: -3, transition: { duration: 0.15 } }}
                      >
                        <div className={styles.compCardRentSub}>Asking / month</div>
                        <div className={`${styles.compCardRent} num`}>{formatMoney(comp.askingRent!)}</div>
                        <div className={styles.compCardAddress}>{comp.address}</div>
                        <div className={styles.compCardMeta}>{comp.bedrooms} bed · {comp.bathrooms} bath {comp.leaseMonth ? `· ${comp.leaseMonth}` : ""}</div>
                        {comp.notes && <div className={styles.compCardNote}>{comp.notes}</div>}
                        <div className={styles.compCardBadge} style={{
                          background: delta > 0 ? "rgba(29, 89, 50, 0.12)" : "rgba(139, 26, 26, 0.1)",
                          color: delta > 0 ? "var(--color-sage-text)" : "var(--color-red-text)"
                        }}>
                          {delta > 0 ? "+" : ""}{formatMoney(delta)} vs ask
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={styles.grid2}>
              <ScenarioPanel
                initialScenario={scenario}
                onScenarioChange={handleScenarioChange}
              />

              <div className={styles.panel}>
                <div className={styles.panelHeader}>Verification Checklist</div>
                <ul className={styles.checklist} aria-label="Verification checklist">
                  {decision.verificationChecklist.map((item, i) => (
                    <li key={i} className={styles.checklistItem}>
                      <span className={styles.checklistDot} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {decision.verificationChecklist.length === 0 && (
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--color-muted)" }}>No pending verification items.</p>
                )}

                <div style={{ marginTop: "var(--space-5)", borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-4)" }}>
                  <div className={styles.panelHeader} style={{ marginBottom: "var(--space-3)" }}>Decision note</div>
                  <textarea
                    className={styles.noteArea}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Record your reasoning, questions, or next steps..."
                    aria-label="Decision note"
                  />
                  <div className={styles.saveRow}>
                    <button className={styles.btnSecondary} onClick={handleSaveNote} type="button">Save note</button>
                    {noteSaveStatus === "saved" && <span className={styles.saveConfirm} role="status">Saved locally</span>}
                    {noteSaveStatus === "error" && <span className={styles.saveError} role="alert">Save failed — storage unavailable</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.panelFull}>
              <div className={styles.panelFullHeader}>
                <span>AI Analysis</span>
                <button
                  className={styles.btnPrimary}
                  onClick={handleAnalyze}
                  disabled={aiLoading}
                  type="button"
                  aria-label="Run AI evidence analysis"
                >
                  {aiLoading && <span className={styles.spinner} aria-hidden="true" />}
                  {aiLoading ? "Analyzing…" : "Analyze evidence"}
                </button>
              </div>
              <div className={styles.aiStatus}>
                {!aiResult && !aiLoading && (
                  <>
                    <div className={`${styles.aiStatusIcon} ${styles.aiStatusIconSkipped}`} aria-hidden="true">AI</div>
                    <div className={styles.aiStatusBody}>
                      <div className={styles.aiStatusLabel}>Not yet run</div>
                      <p className={styles.aiStatusText}>
                        Click &ldquo;Analyze evidence&rdquo; to run structured extraction and generate an AI explanation of the decision.
                        Requires a configured ANTHROPIC_API_KEY. The deterministic analysis above is complete without AI.
                      </p>
                    </div>
                  </>
                )}
                {aiLoading && (
                  <>
                    <div className={`${styles.aiStatusIcon} ${styles.aiStatusIconSkipped}`} aria-hidden="true">AI</div>
                    <div className={styles.aiStatusBody}>
                      <div className={styles.aiStatusLabel}>Running two-stage analysis…</div>
                      <p className={styles.aiStatusText}>Stage 1: extracting structured claims from source excerpts. Stage 2: generating explanation.</p>
                    </div>
                  </>
                )}
                {aiResult && (
                  <AiResultDisplay result={aiResult} />
                )}
              </div>
            </div>
          </>
          </motion.div>
        )}

        {tab === "evidence" && (
          <motion.div key="evidence" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <EvidenceTable conflicts={data.conflicts} sources={data.sources} />
            <SourcesPanel sources={data.sources} />
          </motion.div>
        )}

        {tab === "comparables" && (
          <motion.div key="comparables" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <ComparablesTable analysis={compAnalysis} sources={data.sources} />
          </motion.div>
        )}
        </AnimatePresence>
      </main>
    </>
  );
}

function AiResultDisplay({ result }: { result: AiResult }) {
  const isSuccess = result.stage1Status === "success" || result.stage2Status === "success";
  const isSkipped = result.stage1Status === "skipped";
  const iconClass = isSkipped ? styles.aiStatusIconSkipped : isSuccess ? styles.aiStatusIconSuccess : styles.aiStatusIconFailed;
  const iconText = isSkipped ? "—" : isSuccess ? "✓" : "!";

  return (
    <>
      <div className={`${styles.aiStatusIcon} ${iconClass}`} aria-hidden="true">{iconText}</div>
      <div className={styles.aiStatusBody}>
        <div className={styles.aiStatusLabel}>
          Stage 1: {result.stage1Status} · Stage 2: {result.stage2Status}
          {result.elapsedMs !== null && <span style={{ marginLeft: "8px", fontWeight: "normal", fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>{result.elapsedMs}ms</span>}
        </div>
        {result.errorMessage && (
          <p className={styles.aiStatusText} style={{ color: "var(--color-amber-text)" }}>{result.errorMessage}</p>
        )}
        {result.stage1Status === "skipped" && !result.errorMessage && (
          <p className={styles.aiStatusText}>AI key not configured. Using research snapshot. Deterministic analysis is complete and unaffected.</p>
        )}
        {result.extractedClaims.length > 0 && (
          <div style={{ marginTop: "var(--space-3)" }}>
            <div style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-medium)", color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "var(--space-2)" }}>
              Extracted claims ({result.extractedClaims.length})
            </div>
            {result.extractedClaims.map((claim, i) => (
              <div key={i} style={{ fontSize: "var(--text-xs)", borderBottom: "1px solid var(--color-border)", padding: "var(--space-2) 0" }}>
                <span style={{ fontWeight: "var(--fw-medium)" }}>{claim.field}</span>: {claim.value}
                <span style={{ color: "var(--color-muted)", marginLeft: "4px" }}>[{claim.sourceId}]</span>
                {claim.ambiguity && <span style={{ color: "var(--color-amber-text)", marginLeft: "4px" }}>· {claim.ambiguity}</span>}
              </div>
            ))}
          </div>
        )}
        {result.explanation && (
          <div style={{ marginTop: "var(--space-4)" }}>
            <div style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-medium)", color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "var(--space-2)" }}>
              AI explanation
            </div>
            <div className={styles.aiExplanation}>{result.explanation}</div>
          </div>
        )}
        {!result.explanation && (result.stage2Status === "failed" || result.stage2Status === "partial") && (
          <p className={styles.aiStatusText} style={{ marginTop: "var(--space-3)", color: "var(--color-muted)" }}>
            Stage 2 explanation unavailable. Deterministic analysis and evidence table remain authoritative.
          </p>
        )}
      </div>
    </>
  );
}

function SourcesPanel({ sources }: { sources: { id: string; label: string; url: string; checkedOn: string; retrievalStatus: string; excerpt: string }[] }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={styles.panelFull} style={{ marginTop: "var(--space-5)" }}>
      <div className={styles.panelFullHeader}>
        <span>Source Register</span>
        <button className={styles.btnSecondary} onClick={() => setExpanded((p) => !p)} type="button">
          {expanded ? "Collapse" : "Show all sources"}
        </button>
      </div>
      {expanded && (
        <table aria-label="Research sources">
          <thead>
            <tr>
              <th style={{ width: "6%" }}>ID</th>
              <th style={{ width: "28%" }}>Source</th>
              <th style={{ width: "10%" }}>Checked</th>
              <th style={{ width: "10%" }}>Status</th>
              <th>Excerpt</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id}>
                <td><code style={{ fontSize: "var(--text-xs)" }}>{s.id}</code></td>
                <td>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "var(--text-sm)" }}>{s.label}</a>
                </td>
                <td style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>{s.checkedOn}</td>
                <td>
                  <span className={
                    s.retrievalStatus === "retrieved" ? "status-verified" :
                    s.retrievalStatus === "retrieved-incomplete" ? "status-provisional" :
                    "status-missing"
                  }>
                    {s.retrievalStatus}
                  </span>
                </td>
                <td style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)", maxWidth: "400px" }}>{s.excerpt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
