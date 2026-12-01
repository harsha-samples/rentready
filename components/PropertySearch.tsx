"use client";

import { useState } from "react";
import type { ResearchResult } from "@/lib/ai/extract-listing";
import styles from "./Workspace.module.css";
import searchStyles from "./PropertySearch.module.css";

interface Props {
  onResult: (result: ResearchResult) => void;
  onManual: () => void;
}

export function PropertySearch({ onResult, onManual }: Props) {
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
        setError(
          data.fetchError ??
            "This site blocks automated access. Use manual entry instead."
        );
        setLoading(false);
        return;
      }

      if (data.fetchStatus === "failed") {
        setError(data.fetchError ?? "Could not fetch the page. Check the URL.");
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
    <div className={searchStyles.searchWrap}>
      <div className={searchStyles.searchCard}>
        <div className={searchStyles.searchHeadline}>Research any rental listing</div>
        <p className={searchStyles.searchSub}>
          Paste a listing URL from Zillow, Apartments.com, Redfin, Craigslist, or similar.
          The app fetches the page, extracts the key details with AI, and runs the same
          decision analysis.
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
          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={loading || !url.trim()}
          >
            {loading && <span className={styles.spinner} aria-hidden="true" />}
            {loading ? "Researching…" : "Research listing"}
          </button>
        </form>

        {error && (
          <div className={searchStyles.searchError} role="alert">
            <strong>Could not research this URL.</strong> {error}
            <button
              type="button"
              className={searchStyles.manualLink}
              onClick={onManual}
            >
              Enter details manually instead
            </button>
          </div>
        )}

        <div className={searchStyles.searchMeta}>
          Requires ANTHROPIC_API_KEY for AI extraction. Without it, fetch will succeed but
          extraction is skipped — use manual entry.
          &nbsp;·&nbsp;
          <button type="button" className={searchStyles.manualLink} onClick={onManual}>
            Skip — enter manually
          </button>
        </div>
      </div>

      <div className={searchStyles.orDivider}><span>or</span></div>

      <div className={searchStyles.defaultCard}>
        <div className={searchStyles.defaultLabel}>Pre-researched property</div>
        <div className={searchStyles.defaultAddress}>183 Hamilton Street, New Brunswick, NJ</div>
        <div className={searchStyles.defaultMeta}>6 bed · 2 bath · $5,665/mo · June 2027 lease · 15 verified sources · 6 reconciled conflicts</div>
      </div>
    </div>
  );
}
