# CounterpartyReliabilityEntry

**Category:** tools

**Description:** Historical reliability ledger entry for a counterparty

## JSON Schema

See [CounterpartyReliabilityEntry.json](../../../../packages/protocol/generated/json-schema/tools/CounterpartyReliabilityEntry.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `entityId` | string | ✓ |  | minLength: 1 |
| `entityName` | string | ✓ |  | minLength: 1 |
| `role` | string | ✓ |  | enum: [broker, cpa, appraiser, borrower_sponsor] |
| `dealsObserved` | integer | ✓ |  | minimum: 0<br>maximum: 9007199254740991 |
| `avgProjectionVariancePct` | number | ✓ |  |  |
| `restatementRatePct` | number | ✓ |  | minimum: 0<br>maximum: 100 |
| `covenantBreachRatePct` | number | ✓ |  | minimum: 0<br>maximum: 100 |
| `credibilityTier` | string | ✓ |  | enum: [tier_a_verified, tier_b_standard, tier_c_watch] |
| `policyHaircutPct` | number | ✓ |  | minimum: 0<br>maximum: 100 |
| `notes` | string | ✓ |  | minLength: 1 |

---
*Generated from Zod schema. Do not edit directly.*
