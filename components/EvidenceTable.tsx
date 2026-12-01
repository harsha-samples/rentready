"use client";

import type { Conflict, Source } from "@/lib/domain/types";
import styles from "./Workspace.module.css";

interface Props {
  conflicts: Conflict[];
  sources: Source[];
}

const IMPACT_LABELS: Record<string, string> = {
  blocking: "Blocking",
  moderate: "Review",
  informational: "Context",
};

export function EvidenceTable({ conflicts, sources }: Props) {
  const sourceMap = new Map(sources.map((s) => [s.id, s]));

  return (
    <div className={styles.panelFull}>
      <div className={styles.panelFullHeader}>
        <span>Evidence Conflicts</span>
        <span style={{ fontWeight: "normal", textTransform: "none", letterSpacing: 0 }}>
          {conflicts.length} identified
        </span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table aria-label="Evidence conflicts">
          <thead>
            <tr>
              <th style={{ width: "14%" }}>Field</th>
              <th style={{ width: "10%" }}>Type</th>
              <th style={{ width: "32%" }}>Competing values</th>
              <th style={{ width: "30%" }}>Resolution &amp; reason</th>
              <th style={{ width: "14%" }}>Impact</th>
            </tr>
          </thead>
          <tbody>
            {conflicts.map((c) => (
              <tr key={c.id}>
                <td>
                  <code style={{ fontSize: "var(--text-xs)", fontFamily: "var(--font-mono)", background: "var(--color-neutral-bg)", padding: "1px 4px", borderRadius: "3px" }}>
                    {c.field}
                  </code>
                </td>
                <td>
                  <span style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>{c.type}</span>
                </td>
                <td>
                  {c.values.map((v, i) => {
                    const src = v.sourceId ? sourceMap.get(v.sourceId) : null;
                    return (
                      <div key={i} style={{ marginBottom: i < c.values.length - 1 ? "var(--space-2)" : 0 }}>
                        <span style={{ fontWeight: "var(--fw-medium)", fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>{v.metric}: </span>
                        <span style={{ fontSize: "var(--text-sm)" }} className="num">
                          {v.value === null ? <em style={{ color: "var(--color-muted)" }}>not obtained</em> : String(v.value)}
                        </span>
                        {src && (
                          <span style={{ marginLeft: "4px" }}>
                            <a href={src.url} target="_blank" rel="noopener noreferrer" aria-label={`Source: ${src.label}`} style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>
                              [{v.sourceId}]
                            </a>
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {c.gap !== null && (
                    <div style={{ marginTop: "var(--space-1)", fontSize: "var(--text-xs)", color: "var(--color-muted)" }}>
                      Gap: ${c.gap.toLocaleString()}
                    </div>
                  )}
                </td>
                <td>
                  <div style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-medium)", marginBottom: "var(--space-1)", color: "var(--color-navy)" }}>
                    {c.resolution}
                  </div>
                  <div style={{ fontSize: "var(--text-xs)", color: "var(--color-muted)", lineHeight: 1.4 }}>{c.reason}</div>
                </td>
                <td>
                  <span className={
                    c.decisionImpact === "blocking" ? "status-blocking" :
                    c.decisionImpact === "moderate" ? "status-provisional" :
                    "status-verified"
                  }>
                    {IMPACT_LABELS[c.decisionImpact]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
