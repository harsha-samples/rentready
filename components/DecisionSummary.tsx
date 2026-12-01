"use client";

import type { Decision } from "@/lib/domain/types";
import styles from "./Workspace.module.css";

interface Props {
  decision: Decision;
  onReviewMissing: () => void;
}

export function DecisionSummary({ decision, onReviewMissing }: Props) {
  const bannerClass = {
    hold: styles.decisionHold,
    retain: styles.decisionRetain,
    increase: styles.decisionIncrease,
    decrease: styles.decisionDecrease,
  }[decision.outcome];

  return (
    <div className={`${styles.decisionBanner} ${bannerClass}`} role="region" aria-label="Decision">
      <div>
        <div className={styles.decisionOutcome}>Decision</div>
        <div className={styles.decisionHeadline}>{decision.headline}</div>
        <p className={styles.decisionRationale}>{decision.rationale}</p>
        {decision.blockingIssues.length > 0 && (
          <ul className={styles.blockingList} aria-label="Blocking issues">
            {decision.blockingIssues.map((issue, i) => (
              <li key={i} className={styles.blockingItem}>{issue}</li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.decisionActions}>
        {decision.gate === "blocked" && (
          <button className={styles.btnSecondary} onClick={onReviewMissing} type="button">
            Review missing evidence
          </button>
        )}
      </div>
    </div>
  );
}
