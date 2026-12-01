# RentReady — Written Summary

**Property:** 183 Hamilton Street, New Brunswick, NJ 08901
**Research date:** December 1, 2026
**Repository:** /Users/harshar/Desktop/rentready (local)

---

## Decision supported

**Should the landlord retain, raise, lower, or hold the $5,665/mo asking rent for the June 2027–May 2028 lease?**

This decision was chosen because it is the most time-sensitive action the landlord faces: the lease window begins June 1, 2027, and New Brunswick is a Rutgers University rental market where the June lease cycle is structurally important. Pricing too late — or at an incorrect rent — carries meaningful financial and legal risk. The decision is narrow enough to build correctly with available public evidence, and the evidence reveals genuine complexity worth resolving: a large gap between the asking rent and an automated estimate, three separate regulatory documents with version conflicts, and an assessor record with an internal arithmetic inconsistency. The application's current answer is **Hold for verification**, because two legal conditions (lawful base rent and certificate of occupancy for 10 occupants) remain unresolved, and the comparable evidence set is too small for a supported market recommendation. This is a defensible and actionable outcome, not a default.

---

## How source conflicts were handled

Each conflict was resolved field-by-field rather than by a single trust score.

**Asking rent vs. Redfin automated estimate ($5,665 vs. $2,942, gap $2,723/mo):** These are different metrics — an advertised asking price and an automated model output — not competing votes on the same value. The Redfin comparison set visibly includes 2–5 bedroom units, suggesting a likely segment mismatch. Both values are preserved and displayed; they are not averaged or treated as contradictions requiring one to override the other.

**Availability badge vs. explicit lease window:** The listing shows an active availability badge but specifies a June 2027–May 2028 lease window in its narrative. This is a temporal-semantic conflict: the badge signals the listing is active, not that occupancy begins immediately. The explicit lease dates are preferred for financial planning; the conflict is flagged as provisional and noted for owner confirmation.

**NJParcels assessed value ($307,000 total vs. $190,500 land + $497,500 improvement = $688,000):** The components do not sum to the stated total — a $381,000 discrepancy. Possible mixed data vintages in the aggregator's display. All three figures are preserved and quarantined; none are used for property tax calculations or profit analysis. The official Middlesex County tax record was not retrieved.

**Sale date (Dec 14 vs. Dec 21, 2021):** Likely recording vs. closing date semantics. Unresolved but non-blocking for the rent pricing decision.

**Rent control ordinance version conflict (2021: 15% threshold vs. 2022: 20%/$3,000):** Two different regulatory documents from the same city establish different allowable increase thresholds. Neither is applied automatically. The unresolved version, combined with the absence of a confirmed lawful base rent for the property, is treated as a decision-blocking condition.

Duplicate MLS syndications (Zillow, Coldwell Banker, Apartments.com all listing MLS 2707553R) are identified by source family and counted as one listing observation, not three market data points.

---

## Information needed but unavailable

- **Official Middlesex County tax record** for Block 57, Lot 52.01: the NJParcels aggregator's arithmetic discrepancy cannot be resolved without the certified record.
- **Lawful base rent and rent registration:** no rent registration or approved base rent was found for this property. Without it, neither the allowable increase nor rent control applicability can be determined. This is the primary blocking condition.
- **Certificate of occupancy for 10-occupant configuration:** the listing markets the property for up to 10 occupants, but no official certificate confirming this is lawful was obtained.
- **Current controlling ordinance version:** the applicable threshold (15% from 2021 guidance vs. 20%/$3,000 from 2022 ordinance) could not be confirmed from the available documents.
- **Achieved lease prices:** all three comparable rents are advertised asking prices. Actual signed lease amounts, vacancy history, and concession data are not publicly available. Five or more verified comparable lease prices would be needed for a defensible market estimate.
- **Concession history and marketing duration:** the relationship between the current asking rent and the 2022 historical rent ($4,500/mo) could reflect genuine market appreciation, renovation, or strategic pricing — none of which can be established without additional evidence.

These gaps drive the hold outcome. The financial simulator remains functional for hypothetical scenario comparison; the application correctly labels gross rental collection as a hypothetical scenario, not a predicted revenue or NOI figure.
