"use client";

import { useState } from "react";
import type { ExtractedListing } from "@/lib/ai/extract-listing";
import type { ResearchResult } from "@/lib/ai/extract-listing";
import styles from "./Workspace.module.css";
import searchStyles from "./PropertySearch.module.css";

interface Props {
  onResult: (result: ResearchResult) => void;
}

export function ManualEntryForm({ onResult }: Props) {
  const [fields, setFields] = useState({
    address: "",
    city: "",
    state: "",
    zip: "",
    monthlyRent: "",
    bedrooms: "",
    bathrooms: "",
    squareFeet: "",
    leaseStart: "",
    leaseEnd: "",
    propertyType: "single-family",
  });
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rent = parseFloat(fields.monthlyRent);
    const beds = parseInt(fields.bedrooms, 10);

    if (!fields.address.trim()) { setError("Address is required"); return; }
    if (!isFinite(rent) || rent <= 0) { setError("Monthly rent must be a positive number"); return; }
    if (!isFinite(beds) || beds <= 0) { setError("Bedroom count is required"); return; }

    const listing: ExtractedListing = {
      address: fields.address.trim() || null,
      city: fields.city.trim() || null,
      state: fields.state.trim() || null,
      zip: fields.zip.trim() || null,
      monthlyRent: rent,
      bedrooms: beds,
      bathrooms: parseFloat(fields.bathrooms) || null,
      squareFeet: parseFloat(fields.squareFeet) || null,
      leaseStart: fields.leaseStart || null,
      leaseEnd: fields.leaseEnd || null,
      propertyType: fields.propertyType || null,
      amenities: [],
      maxOccupants: null,
      yearBuilt: null,
      petPolicy: null,
      parkingIncluded: null,
      utilitiesIncluded: [],
      depositAmount: null,
      extractionNotes: "Manually entered by user",
      confidence: "medium",
    };

    const result: ResearchResult = {
      fetchStatus: "success",
      fetchError: null,
      listing,
      extractionStatus: "success",
      rawTextLength: 0,
      sourceUrl: "",
      checkedOn: new Date().toISOString().slice(0, 10),
    };

    onResult(result);
  }

  function set(key: keyof typeof fields, value: string) {
    setFields((p) => ({ ...p, [key]: value }));
    setError(null);
  }

  return (
    <form onSubmit={handleSubmit} className={searchStyles.searchCard} style={{ maxWidth: 760, margin: "0 auto" }}>
      <div className={searchStyles.searchHeadline}>Enter listing details</div>
      <p className={searchStyles.searchSub}>
        Fill in what you know. Required: address, monthly rent, bedroom count.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)", marginBottom: "var(--space-5)" }}>
        <div style={{ gridColumn: "1 / -1" }}>
          <label className={styles.scenarioLabel} htmlFor="m-address">Street address *</label>
          <input id="m-address" className={`${styles.scenarioInput}`} style={{ marginTop: "var(--space-2)" }} value={fields.address} onChange={(e) => set("address", e.target.value)} placeholder="123 Main St" required />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-city">City</label>
          <input id="m-city" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.city} onChange={(e) => set("city", e.target.value)} placeholder="New Brunswick" />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-state">State</label>
          <input id="m-state" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.state} onChange={(e) => set("state", e.target.value)} placeholder="NJ" maxLength={2} />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-zip">ZIP</label>
          <input id="m-zip" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.zip} onChange={(e) => set("zip", e.target.value)} placeholder="08901" />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-type">Property type</label>
          <select id="m-type" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
            <option value="single-family">Single-family</option>
            <option value="condo">Condo</option>
            <option value="apartment">Apartment</option>
            <option value="townhouse">Townhouse</option>
            <option value="duplex">Duplex</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-rent">Monthly rent ($) *</label>
          <input id="m-rent" type="number" min="1" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.monthlyRent} onChange={(e) => set("monthlyRent", e.target.value)} placeholder="2500" required />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-beds">Bedrooms *</label>
          <input id="m-beds" type="number" min="1" max="20" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.bedrooms} onChange={(e) => set("bedrooms", e.target.value)} placeholder="3" required />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-baths">Bathrooms</label>
          <input id="m-baths" type="number" min="0.5" step="0.5" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.bathrooms} onChange={(e) => set("bathrooms", e.target.value)} placeholder="2" />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-sqft">Square feet</label>
          <input id="m-sqft" type="number" min="1" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.squareFeet} onChange={(e) => set("squareFeet", e.target.value)} placeholder="1200" />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-start">Lease start</label>
          <input id="m-start" type="date" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.leaseStart} onChange={(e) => set("leaseStart", e.target.value)} />
        </div>
        <div>
          <label className={styles.scenarioLabel} htmlFor="m-end">Lease end</label>
          <input id="m-end" type="date" className={styles.scenarioInput} style={{ marginTop: "var(--space-2)" }} value={fields.leaseEnd} onChange={(e) => set("leaseEnd", e.target.value)} />
        </div>
      </div>

      {error && <p className={styles.fieldError} role="alert" style={{ marginBottom: "var(--space-3)" }}>{error}</p>}

      <button type="submit" className={styles.btnPrimary}>Analyze this property</button>
    </form>
  );
}
