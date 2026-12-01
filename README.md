# RentReady

Rental pricing decision support for **183 Hamilton Street, New Brunswick, NJ 08901**.

Helps a small landlord decide whether to retain, raise, lower, or hold the monthly asking rent for the June 2027–May 2028 lease cycle, using reconciled public evidence and an interactive financial scenario.

---

## Quickstart

```bash
npm install
npm run dev
# Open http://localhost:3000
```

For optional AI analysis, copy `.env.example` to `.env.local` and add your Anthropic API key:

```bash
cp .env.example .env.local
# Edit .env.local and set ANTHROPIC_API_KEY=sk-ant-...
```

The application runs fully without an AI key. The AI analysis button returns an explicit "key not configured" message in that case.

---

## What it does

**Decision supported:** Should the landlord retain, raise, lower, or hold the $5,665/mo asking rent for June 1, 2027 to May 31, 2028?

The application:

1. **Displays reconciled property evidence** — identifies and explains conflicts between sources (Zillow/MLS, Redfin, NJParcels, Census, city regulatory documents).
2. **Runs an interactive rent/vacancy scenario** — calculates gross rental collection for any baseline and candidate rent/vacancy combination across the 366-day lease term.
3. **Analyzes rental comparables** — filters the nearby market by bedroom count, lease timing, rental basis, and known rent; flags low evidence when fewer than five eligible comparables exist.
4. **Gates the decision** — holds for verification when blocking regulatory or legal issues remain unresolved.
5. **Optionally runs two AI stages** — Stage 1 extracts structured claims from source excerpts; Stage 2 generates a plain-language explanation. Both stages are strictly validated with Zod; a failure does not affect the deterministic result.

---

## How it works without AI

All property evidence, reconciliation, comparable analysis, financial calculations, and decision gating run deterministically from the checked-in research snapshot (`data/case.json`). The AI analysis button is a secondary enrichment, not required for the decision. The application explicitly labels when AI stages are skipped or failed.

---

## Data sources and limitations

Research snapshot: **December 1, 2026**. Sources include Zillow/MLS (S04), Coldwell Banker (S05), Redfin (S06), Apartments.com (S07), NJParcels (S08), Census QuickFacts (S09), Middlesex County Tax Board (S12, not retrieved), New Brunswick rent control documents (S15–S17), and three comparable listings (S18–S21).

**Explicit limitations:**
- Official Middlesex County tax record not retrieved; NJParcels is a secondary aggregator with an identified arithmetic discrepancy ($307,000 total vs. $688,000 component sum).
- Lawful base rent and rent control applicability not established — these are decision-blocking conditions.
- Certificate of occupancy for 10-occupant claim not obtained.
- Three eligible comparable asking rents (fewer than the five-comp threshold for a supported market estimate).
- All rents are advertised asking prices, not achieved lease prices.
- Redfin automated estimate ($2,942/mo) uses an internal model with a comparison set including 2–5 BR units; this is a different metric from the whole-house asking rent, not a competing vote.

---

## Reconciliation methodology

Each conflict is resolved field-by-field rather than by a universal trust score:

| Conflict | Resolution |
|---|---|
| $5,665 ask vs. $2,942 Redfin estimate | Different metrics (asking vs. automated model). Both preserved. No averaging. |
| Availability badge vs. June 2027 lease window | Temporal/semantic conflict. Explicit lease dates preferred for planning. |
| NJParcels $307,000 total vs. $688,000 components | Arithmetic discrepancy; quarantined, not used for tax conclusions. |
| Dec 14 vs. Dec 21 sale date | Recording vs. closing date ambiguity; non-blocking. |
| 10-occupant marketing vs. missing certificate | Missing-evidence condition, not evidence of illegal use; decision-blocking. |
| 2021 (15%) vs. 2022 (20%/$3,000) ordinance | Version conflict; neither applied automatically; decision-blocking. |

---

## Architecture

```
app/page.tsx               Server component; loads data/case.json
components/WorkspaceClient Tabbed workspace; manages scenario/AI state
components/DecisionSummary Decision headline and blocking issues
components/ScenarioPanel   Interactive rent/vacancy inputs; local persistence
components/EvidenceTable   Source conflicts with resolution reasoning
components/ComparablesTable Included/excluded comps with market stats
app/api/analyze/route.ts   Server-side only AI endpoint
lib/domain/scenario.ts     calcGross, calcBreakEvenDays, validateScenarioInput
lib/domain/comparables.ts  Filter, deduplicate, descriptive stats
lib/domain/reconcile.ts    Discrepancy detection, duplicate listing detection
lib/domain/decision.ts     Gate logic and outcome derivation
lib/domain/types.ts        TypeScript domain contracts
lib/ai/analyze.ts          Two-stage Anthropic integration with timeouts
lib/ai/schema.ts           Zod validation for both AI stages
lib/storage.ts             localStorage scenario and decision note persistence
data/case.json             Versioned research snapshot (immutable at runtime)
__tests__/domain.test.ts   42 deterministic assertions
__tests__/ai.test.ts       AI validation and failure path tests
```

**Technology:** Next.js 16 · TypeScript (strict) · CSS Modules · Zod v4 · Anthropic SDK · Vitest

No database, authentication, external services, or background processing.

---

## Engineering trade-offs

- **No live scraping.** Data is a dated snapshot with explicit research date and retrieval statuses. Avoids ToS issues and makes the application reproducible.
- **No fitted pricing model.** Three asking-rent observations are insufficient for regression. Descriptive statistics (median, min/max) with explicit low-evidence flagging is more honest than a spuriously precise price point.
- **Deterministic engine is authoritative.** The LLM cannot change calculated values, decision gates, or legal status. Stage 2 is explanation-only and uses template fallback when unavailable.
- **Decision is "hold" by design.** The two blocking conditions (missing lawful rent, missing occupancy certificate) are real, not conservative defaults. A better financial scenario does not override an unresolved legal gate.

---

## Testing

```bash
npm test          # 42 unit tests (domain logic + AI validation)
npm run typecheck # TypeScript strict mode
npm run build     # Production build
npm run lint      # ESLint
```

**Verified results:**
- 42 tests pass
- TypeScript: 0 errors
- Production build: success
- Lint: 0 errors

Key assertions verified by test:
- 366-day lease term confirmed
- $5,665 × 12 at zero vacancy = $67,980 ✓
- $6,000 at 30 vacant days = $66,098.36 ✓
- Break-even at $6,000 candidate = 20.435 days ✓
- Comparable median ($6,436/$7,593/$8,235) = $7,593 ✓
- NJParcels tax discrepancy ($307K vs $688K) detected ✓
- MLS syndication duplicates identified ✓
- AI stage validation rejects unknown source IDs ✓
- No-key path returns explicit skipped state ✓

---

## Known limitations

- No live rental market data; snapshot may not reflect current listings.
- Comparable set is small (3 eligible) and all asking rents, not achieved leases.
- Rent control applicability determination requires contacting the New Brunswick Rent Leveling Office directly.
- Official county deed and tax records require in-person or portal access not attempted within this research period.
- AI explanation quality depends on ANTHROPIC_API_KEY availability; deterministic fallback is complete without it.
