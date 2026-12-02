"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ResearchResult } from "@/lib/ai/extract-listing";
import { formatMoney, calcBreakEvenDays } from "@/lib/domain/scenario";
import { saveNote, loadStoredState } from "@/lib/storage";
import styles from "./Workspace.module.css";

interface Props {
  result: ResearchResult;
  onReset: () => void;
}

function leaseDaysFromDates(start: string | null, end: string | null): number {
  if (!start || !end) return 365;
  const ms = new Date(end).getTime() - new Date(start).getTime();
  const days = Math.round(ms / 86400000) + 1;
  return days > 0 && days <= 400 ? days : 365;
}

export function DynamicWorkspace({ result, onReset }: Props) {
  const listing = result.listing;
  const baseRent = listing?.monthlyRent ?? 0;
  const leaseDays = leaseDaysFromDates(listing?.leaseStart ?? null, listing?.leaseEnd ?? null);

  const [rawCandidate, setRawCandidate] = useState(String(Math.round(baseRent * 1.05)));
  const [rawCandVacancy, setRawCandVacancy] = useState("30");
  const [rawBaseVacancy, setRawBaseVacancy] = useState("0");
  const [note, setNote] = useState(() => loadStoredState().note);
  const [noteSaved, setNoteSaved] = useState<"saved" | "error" | null>(null);

  const candidateRent = parseFloat(rawCandidate) || baseRent;
  const candVacancy = parseInt(rawCandVacancy, 10) || 0;
  const baseVacancy = parseInt(rawBaseVacancy, 10) || 0;

  const baselineGross = useMemo(() =>
    isFinite(baseRent) && baseRent > 0
      ? Math.round(baseRent * 12 * (leaseDays - baseVacancy) / leaseDays * 100) / 100
      : NaN,
    [baseRent, baseVacancy, leaseDays]
  );

  const candidateGross = useMemo(() =>
    isFinite(candidateRent) && candidateRent > 0
      ? Math.round(candidateRent * 12 * (leaseDays - candVacancy) / leaseDays * 100) / 100
      : NaN,
    [candidateRent, candVacancy, leaseDays]
  );

  const breakEven = useMemo(() =>
    isFinite(baselineGross) ? calcBreakEvenDays(baselineGross, candidateRent, leaseDays) : null,
    [baselineGross, candidateRent, leaseDays]
  );

  const diff = isFinite(candidateGross) && isFinite(baselineGross) ? candidateGross - baselineGross : NaN;

  function handleSaveNote() {
    const ok = saveNote(note);
    setNoteSaved(ok ? "saved" : "error");
    setTimeout(() => setNoteSaved(null), 2500);
  }

  if (!listing) {
    return (
      <>
        <header className={styles.header} role="banner">
          <div className={styles.headerBrand}>
            <span className={styles.headerTitle}>RentReady</span>
            <span className={styles.headerSub}>Harsha Rajendra</span>
          </div>
          <button
            type="button"
            onClick={onReset}
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: "var(--radius-sm)", padding: "2px 10px", fontSize: "var(--text-xs)", cursor: "pointer", fontFamily: "var(--font-body)" }}
          >
            Go back
          </button>
        </header>
        <main className={styles.main} style={{ textAlign: "center", paddingTop: "var(--space-12)", color: "var(--color-muted)" }}>
          No listing data — extraction failed or was skipped.
        </main>
      </>
    );
  }

  const displayAddress = [listing.address, listing.city, listing.state, listing.zip].filter(Boolean).join(", ") || "Unknown address";

  return (
    <>
      <header className={styles.header} role="banner">
        <div className={styles.headerBrand}>
          <span className={styles.headerTitle}>RentReady</span>
          <span className={styles.headerSub}>Harsha Rajendra</span>
        </div>
        <div className={styles.headerMeta} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <span>Analyzed: {result.checkedOn}</span>
          <button
            type="button"
            onClick={onReset}
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", color: "white", borderRadius: "var(--radius-sm)", padding: "2px 10px", fontSize: "var(--text-xs)", cursor: "pointer", fontFamily: "var(--font-body)" }}
          >
            Research another
          </button>
        </div>
      </header>

      <div className={styles.propertyBar}>
        <div>
          <h1 className={styles.propertyAddress}>{displayAddress}</h1>
          <div className={styles.propertyMeta}>
            {listing.bedrooms && <span>{listing.bedrooms} bed{listing.bedrooms !== 1 ? "s" : ""}</span>}
            {listing.bathrooms && <span>{listing.bathrooms} bath{listing.bathrooms !== 1 ? "s" : ""}</span>}
            {listing.squareFeet && <span>{listing.squareFeet.toLocaleString()} sq ft</span>}
            {listing.propertyType && <span>{listing.propertyType}</span>}
            {listing.leaseStart && listing.leaseEnd && <span>Lease: {listing.leaseStart} — {listing.leaseEnd} ({leaseDays} days)</span>}
            {result.sourceUrl && <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">View original listing</a>}
          </div>
        </div>
        <div className={styles.propertyAsk}>
          <div className={styles.propertyAskLabel}>Asking rent</div>
          <div className={`${styles.propertyAskValue} num`}>
            {baseRent > 0 ? `${formatMoney(baseRent)}/mo` : "—"}
          </div>
          <div className={styles.propertyAskSub}>
            <span className="status-provisional">AI-extracted · unverified</span>
          </div>
        </div>
      </div>

      <main className={styles.main} role="main">
        <motion.div
          className={styles.kpiStrip}
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
        >
          <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
            <div className={styles.kpiLabel}>Monthly Rent</div>
            <div className={`${styles.kpiValue} num`}>{baseRent > 0 ? formatMoney(baseRent) : "—"}</div>
            <div className={styles.kpiSub}>AI-extracted · unverified</div>
          </motion.div>
          <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
            <div className={styles.kpiLabel}>Bedrooms</div>
            <div className={styles.kpiValue}>{listing.bedrooms ?? "—"}</div>
            <div className={styles.kpiSub}>{listing.bathrooms ? `${listing.bathrooms} bath` : "baths unknown"}</div>
          </motion.div>
          <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
            <div className={styles.kpiLabel}>Property Type</div>
            <div className={styles.kpiValue} style={{ fontSize: "var(--text-xl)", letterSpacing: 0 }}>{listing.propertyType ?? "—"}</div>
            <div className={styles.kpiSub}>{listing.squareFeet ? `${listing.squareFeet.toLocaleString()} sq ft` : "size unknown"}</div>
          </motion.div>
          <motion.div className={styles.kpiCard} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }}>
            <div className={styles.kpiLabel}>Confidence</div>
            <div className={styles.kpiValue} style={{ fontSize: "var(--text-xl)", letterSpacing: 0, textTransform: "capitalize" }}>{listing.confidence}</div>
            <div className={styles.kpiSub}>extraction quality</div>
          </motion.div>
        </motion.div>

        <div className={styles.researchNotice}>
          AI extraction confidence: <strong>{listing.confidence}</strong>.{listing.extractionNotes && ` ${listing.extractionNotes}`}{" "}All data unverified — confirm against the original listing before making decisions.
        </div>

        <motion.div className={`${styles.decisionBanner} ${styles.decisionHold}`} role="region" aria-label="Decision" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
          <div>
            <div className={styles.decisionOutcome}>Decision</div>
            <div className={styles.decisionHeadline}>Hold for Verification</div>
            <p className={styles.decisionRationale}>
              A supported rent pricing decision requires: verified asking rent, lawful rent registration (if rent-controlled), certificate of occupancy, and comparable achieved lease prices. These cannot be established from a single listing page alone.
            </p>
            <ul className={styles.blockingList} aria-label="Blocking conditions">
              <li className={styles.blockingItem}>Lawful base rent and rent control status not verified</li>
              <li className={styles.blockingItem}>Certificate of occupancy not confirmed</li>
              <li className={styles.blockingItem}>No comparable achieved lease prices in this analysis</li>
              <li className={styles.blockingItem}>AI-extracted data unverified against original source</li>
            </ul>
          </div>
        </motion.div>

        <div className={styles.grid2}>
          <motion.div className={styles.panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number], delay: 0 }}>
            <div className={styles.panelHeader}>Rent &amp; Vacancy Scenario</div>
            <div className={styles.scenarioGrid} style={{ marginBottom: "var(--space-4)" }}>
              <div className={styles.scenarioGroup}>
                <label className={styles.scenarioLabel}>Baseline rent (asking)</label>
                <div className={`${styles.scenarioInput} num`} style={{ background: "var(--color-neutral-bg)", cursor: "default" }}>
                  {baseRent > 0 ? formatMoney(baseRent) : "Not available"}
                </div>
              </div>
              <div className={styles.scenarioGroup}>
                <label className={styles.scenarioLabel} htmlFor="dyn-cand-rent">Candidate rent ($/mo)</label>
                <input id="dyn-cand-rent" type="number" min="0" className={styles.scenarioInput} value={rawCandidate} onChange={(e) => setRawCandidate(e.target.value)} />
              </div>
              <div className={styles.scenarioGroup}>
                <label className={styles.scenarioLabel} htmlFor="dyn-base-vac">Baseline vacancy (days)</label>
                <input id="dyn-base-vac" type="number" min="0" max={leaseDays} className={styles.scenarioInput} value={rawBaseVacancy} onChange={(e) => setRawBaseVacancy(e.target.value)} />
              </div>
              <div className={styles.scenarioGroup}>
                <label className={styles.scenarioLabel} htmlFor="dyn-cand-vac">Candidate vacancy (days)</label>
                <input id="dyn-cand-vac" type="number" min="0" max={leaseDays} className={styles.scenarioInput} value={rawCandVacancy} onChange={(e) => setRawCandVacancy(e.target.value)} />
              </div>
            </div>
            {baseRent > 0 && (
              <>
                <div className={styles.resultRow}>
                  <span className={styles.resultLabel}>Baseline gross ({leaseDays}-day lease)</span>
                  <span className={`${styles.resultValue} num`}>{formatMoney(baselineGross)}</span>
                </div>
                <div className={styles.resultRow}>
                  <span className={styles.resultLabel}>Candidate gross</span>
                  <span className={`${styles.resultValue} num`}>{formatMoney(candidateGross)}</span>
                </div>
                <div className={styles.resultRow}>
                  <span className={styles.resultLabel}>Difference</span>
                  <span className={`${styles.resultValue} num ${isFinite(diff) ? (diff >= 0 ? styles.resultValuePos : styles.resultValueNeg) : ""}`}>
                    {isFinite(diff) ? (diff >= 0 ? "+" : "") + formatMoney(diff) : "—"}
                  </span>
                </div>
                <div className={styles.resultRow}>
                  <span className={styles.resultLabel}>Break-even vacancy</span>
                  <span className={`${styles.resultValue} num`}>
                    {breakEven !== null && isFinite(breakEven) && breakEven >= 0 ? `${breakEven.toFixed(1)} days` : breakEven !== null && breakEven < 0 ? "Cannot match" : "—"}
                  </span>
                </div>
                <p className={styles.resultNote}>Hypothetical gross collection only — not NOI, profit, or expected revenue.</p>
              </>
            )}
          </motion.div>

          <motion.div className={styles.panel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number], delay: 0.1 }}>
            <div className={styles.panelHeader}>Extracted details</div>
            <table style={{ marginBottom: "var(--space-4)" }}>
              <tbody>
                {[
                  ["Bedrooms", listing.bedrooms],
                  ["Bathrooms", listing.bathrooms],
                  ["Sq ft", listing.squareFeet?.toLocaleString()],
                  ["Year built", listing.yearBuilt],
                  ["Lease start", listing.leaseStart],
                  ["Lease end", listing.leaseEnd],
                  ["Deposit", listing.depositAmount ? formatMoney(listing.depositAmount) : null],
                  ["Parking", listing.parkingIncluded === true ? "Included" : listing.parkingIncluded === false ? "Not included" : null],
                  ["Pets", listing.petPolicy],
                  ["Utilities", listing.utilitiesIncluded.length > 0 ? listing.utilitiesIncluded.join(", ") : null],
                  ["Max occupants", listing.maxOccupants],
                ].filter(([, v]) => v != null).map(([label, val]) => (
                  <tr key={label as string}>
                    <td style={{ color: "var(--color-muted)", width: "40%", fontWeight: "var(--fw-medium)" }}>{label}</td>
                    <td>{String(val)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {listing.amenities.length > 0 && (
              <div style={{ marginBottom: "var(--space-4)" }}>
                <div className={styles.panelHeader} style={{ marginBottom: "var(--space-2)" }}>Amenities</div>
                <div style={{ fontSize: "var(--text-sm)", color: "var(--color-muted)", lineHeight: 1.6 }}>{listing.amenities.join(" · ")}</div>
              </div>
            )}
            <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-4)", marginTop: "var(--space-2)" }}>
              <div className={styles.panelHeader} style={{ marginBottom: "var(--space-2)" }}>Decision note</div>
              <textarea className={styles.noteArea} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Record your questions or next steps..." aria-label="Decision note" />
              <div className={styles.saveRow}>
                <button className={styles.btnSecondary} type="button" onClick={handleSaveNote}>Save note</button>
                {noteSaved === "saved" && <span className={styles.saveConfirm} role="status">Saved</span>}
                {noteSaved === "error" && <span className={styles.saveError} role="alert">Save failed</span>}
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div className={styles.panel} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}>
          <div className={styles.panelHeader}>Before deciding on rent — verify these</div>
          <ul className={styles.checklist}>
            {[
              "Confirm asking rent against original listing (AI extraction may have errors)",
              "Check if property is subject to local rent control",
              "Obtain lawful base rent and rent registration records if applicable",
              "Confirm certificate of occupancy for the marketed occupant count",
              "Research comparable achieved lease prices (not just asking rents) in the area",
              "Verify lease dates and rental basis (whole-house vs. per-room)",
            ].map((item, i) => (
              <li key={i} className={styles.checklistItem}>
                <span className={styles.checklistDot} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </main>
    </>
  );
}
