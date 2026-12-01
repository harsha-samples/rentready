"use client";

import type { ComparableAnalysis, Source } from "@/lib/domain/types";
import { formatMoney } from "@/lib/domain/scenario";
import styles from "./Workspace.module.css";

interface Props {
  analysis: ComparableAnalysis;
  sources: Source[];
}

export function ComparablesTable({ analysis, sources }: Props) {
  const sourceMap = new Map(sources.map((s) => [s.id, s]));
  const all = [...analysis.eligible, ...analysis.excluded];

  return (
    <div className={styles.panelFull}>
      <div className={styles.panelFullHeader}>
        <span>Rental Comparables</span>
        <span style={{ fontWeight: "normal", textTransform: "none", letterSpacing: 0 }}>
          {analysis.count} eligible · {analysis.excluded.length} excluded
        </span>
      </div>

      {analysis.lowEvidence && (
        <div style={{ padding: "var(--space-3) var(--space-5)", background: "var(--color-amber-bg)", borderBottom: "1px solid var(--color-border)" }}>
          <span className="status-provisional">Low evidence</span>
          <span style={{ marginLeft: "var(--space-2)", fontSize: "var(--text-sm)", color: "var(--color-amber-text)" }}>{analysis.note}</span>
        </div>
      )}

      {analysis.count > 0 && (
        <div style={{ padding: "var(--space-4) var(--space-5)", borderBottom: "1px solid var(--color-border)", display: "flex", gap: "var(--space-6)", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Median ask</div>
            <div style={{ fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: "var(--color-navy)" }} className="num">{formatMoney(analysis.median!)}</div>
          </div>
          <div>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Min</div>
            <div style={{ fontSize: "var(--text-xl)", fontWeight: "var(--fw-semibold)", color: "var(--color-body)" }} className="num">{formatMoney(analysis.min!)}</div>
          </div>
          <div>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Max</div>
            <div style={{ fontSize: "var(--text-xl)", fontWeight: "var(--fw-semibold)", color: "var(--color-body)" }} className="num">{formatMoney(analysis.max!)}</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>
              Asking rents only. Not achieved lease prices. {analysis.lowEvidence ? "Insufficient for a market recommendation." : ""}
            </div>
          </div>
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table aria-label="Comparable rental properties">
          <thead>
            <tr>
              <th>Address</th>
              <th>Beds/Bath</th>
              <th>Asking rent</th>
              <th>Lease</th>
              <th>Notes</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {all.map((comp) => {
              const src = sourceMap.get(comp.sourceId);
              return (
                <tr key={comp.id} style={{ opacity: comp.included ? 1 : 0.65 }}>
                  <td>
                    {src ? (
                      <a href={src.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "var(--text-sm)" }}>
                        {comp.address}
                      </a>
                    ) : (
                      comp.address
                    )}
                  </td>
                  <td className="num">{comp.bedrooms} bd / {comp.bathrooms} ba</td>
                  <td className="num">
                    {comp.askingRent !== null ? formatMoney(comp.askingRent) : <em style={{ color: "var(--color-muted)" }}>unknown</em>}
                  </td>
                  <td style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>
                    {comp.leaseMonth ?? <em>not specified</em>}
                  </td>
                  <td style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>{comp.notes}</td>
                  <td>
                    {comp.included ? (
                      <span className="status-verified">Included</span>
                    ) : (
                      <>
                        <span className="status-missing">Excluded</span>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)", marginTop: "2px" }}>{comp.exclusionReason}</div>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
