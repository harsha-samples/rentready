"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { ResearchResult } from "@/lib/ai/extract-listing";
import type { CaseData } from "@/lib/domain/types";
import { HeroIllustration } from "./HeroIllustration";
import searchStyles from "./PropertySearch.module.css";

interface Props {
  cases: CaseData[];
  onResult: (result: ResearchResult) => void;
  onManual: () => void;
  onCase: (c: CaseData) => void;
}

const DECISION_LABELS: Record<string, string> = {
  retain: "Retain",
  increase: "Increase",
  decrease: "Decrease",
  hold: "Hold",
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, ease: EASE, delay: i * 0.055 }
  })
};

const heroContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } }
};

const heroItem = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } }
};

export function PropertySearch({ cases, onResult, onManual, onCase }: Props) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data: ResearchResult & { error?: string } = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Research failed");
        setLoading(false);
        return;
      }

      if (data.fetchStatus === "blocked") {
        setError(data.fetchError ?? "This site blocks automated access. Use manual entry instead.");
        setLoading(false);
        return;
      }

      if (data.fetchStatus === "failed") {
        setError(data.fetchError ?? "Could not fetch the page. Check the URL.");
        setLoading(false);
        return;
      }

      if (!data.listing) {
        const reason = data.extractionStatus === "skipped"
          ? "Page fetched but AI extraction requires ANTHROPIC_API_KEY — set it in .env.local."
          : "Page fetched but AI could not extract listing details. Try entering manually.";
        setError(reason);
        setLoading(false);
        return;
      }

      onResult(data);
    } catch {
      setError("Request failed. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={searchStyles.page}>
      {/* Hero */}
      <div className={searchStyles.hero}>
        <motion.div className={searchStyles.heroContent} variants={heroContainer} initial="hidden" animate="show">
          <motion.div variants={heroItem} className={searchStyles.heroEyebrow}>Independent Landlord Tool</motion.div>
          <motion.div variants={heroItem} className={searchStyles.heroTitle}>
            Rent<span>Ready</span>
          </motion.div>
          <motion.p variants={heroItem} className={searchStyles.heroSub}>
            Paste any rental listing URL. Get structured pricing analysis, extracted details, and a decision framework — in seconds.
          </motion.p>
          <motion.div variants={heroItem} className={searchStyles.featureRow}>
            {["AI extraction", "Rent scenario modeling", "Verification checklist", "Comparable analysis"].map(f => (
              <div key={f} className={searchStyles.featureChip}>
                <span className={searchStyles.featureChipDot} />
                {f}
              </div>
            ))}
          </motion.div>
        </motion.div>
        <motion.div
          className={searchStyles.heroMascot}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
        >
          <HeroIllustration />
        </motion.div>
      </div>

      {/* Search section */}
      <div className={searchStyles.searchWrap}>
        <motion.div
          className={searchStyles.searchCard}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
        >
          <div className={searchStyles.searchCardLabel}>Research a property</div>
          <div className={searchStyles.searchHeadline}>Paste a listing URL</div>
          <p className={searchStyles.searchSub}>
            Works with Zillow, Redfin, Craigslist, Apartments.com, and more. The page is fetched and key details are extracted with AI.
          </p>

          <form onSubmit={handleSubmit} className={searchStyles.searchForm}>
            <input
              type="url"
              className={searchStyles.urlInput}
              placeholder="https://www.zillow.com/homedetails/..."
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(null); }}
              aria-label="Listing URL"
              required
            />
            <motion.button
              type="submit"
              className={searchStyles.searchBtn}
              disabled={loading || !url.trim()}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {loading && <span className={searchStyles.searchSpinner} aria-hidden="true" />}
              {loading ? "Researching…" : "Research →"}
            </motion.button>
          </form>

          {error && (
            <div className={searchStyles.searchError} role="alert">
              <strong>Could not research this URL.</strong> {error}
              <button type="button" className={searchStyles.manualLink} onClick={onManual}>
                Enter details manually instead
              </button>
            </div>
          )}

          <div className={searchStyles.searchMeta}>
            Requires ANTHROPIC_API_KEY for AI extraction.
            &nbsp;·&nbsp;
            <button type="button" className={searchStyles.manualLink} onClick={onManual}>
              Enter details manually
            </button>
          </div>
        </motion.div>

        <motion.div
          className={searchStyles.orDivider}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.4 }}
        >
          <span>or open a pre-researched case</span>
        </motion.div>

        <div className={searchStyles.casesGrid}>
          {cases.map((c, index) => {
            const p = c.meta.preview;
            const city = `${c.meta.property.city}, ${c.meta.property.state}`;
            const outcome = p?.decisionOutcome ?? "hold";
            return (
              <motion.button
                key={c.meta.slug ?? c.meta.property.address}
                type="button"
                className={searchStyles.caseCard}
                onClick={() => onCase(c)}
                aria-label={`Open case: ${c.meta.property.address}, ${city}`}
                custom={index}
                variants={fadeUp}
                initial="hidden"
                animate="show"
                whileHover={{ scale: 1.02, y: -2, transition: { duration: 0.15 } }}
                whileTap={{ scale: 0.97 }}
              >
                <div className={searchStyles.caseCardCity}>{city.toUpperCase()}</div>
                <div className={searchStyles.caseCardAddress}>{c.meta.property.address}</div>
                <div className={searchStyles.caseCardMeta}>
                  {p ? (
                    <>
                      <span>{p.bedrooms} bed · {p.bathrooms} bath</span>
                      <span className={searchStyles.caseCardType}>{p.propertyType}</span>
                    </>
                  ) : null}
                </div>
                <div className={searchStyles.caseCardBottom}>
                  <span className={searchStyles.caseCardRent}>
                    {p ? `$${p.askingRent.toLocaleString()}/mo` : "—"}
                  </span>
                  <span
                    className={searchStyles.caseCardBadge}
                    data-outcome={outcome}
                  >
                    {DECISION_LABELS[outcome] ?? outcome}
                  </span>
                </div>
                {p && (
                  <div className={searchStyles.caseCardSources}>
                    {p.sourceCount} sources · {p.conflictCount} conflict{p.conflictCount !== 1 ? "s" : ""}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
