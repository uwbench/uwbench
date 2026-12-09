# ProposedStructure

**Category:** submission

**Description:** Proposed credit facility structure and counter-structuring terms

## JSON Schema

See [ProposedStructure.json](../../../../packages/protocol/generated/json-schema/submission/ProposedStructure.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `loanAmountCents` | integer | ✓ |  | maximum: 9007199254740991<br>exclusiveMinimum: 0 |
| `termMonths` | integer | ✓ |  | maximum: 9007199254740991<br>exclusiveMinimum: 0 |
| `amortizationMonths` | integer | ✓ |  | maximum: 9007199254740991<br>exclusiveMinimum: 0 |
| `rateSpreadBps` | integer | ✓ |  | minimum: 0<br>maximum: 9007199254740991 |
| `originationFeeBps` | integer |  |  | minimum: 0<br>maximum: 9007199254740991 |
| `advanceRatePct` | number |  |  | minimum: 0<br>maximum: 100 |
| `interestReserveMonths` | integer |  |  | minimum: 0<br>maximum: 9007199254740991 |
| `minDscrCovenant` | number |  |  | exclusiveMinimum: 0 |
| `maxLeverageCovenant` | number |  |  | exclusiveMinimum: 0 |
| `personalGuarantee` | boolean |  |  |  |
| `springingLockbox` | boolean |  |  |  |
| `participationAmountCents` | integer |  |  | minimum: 0<br>maximum: 9007199254740991 |
| `payoffAtCloseCents` | integer |  |  | minimum: 0<br>maximum: 9007199254740991 |
| `covenants` | array<`string`> |  |  |  |
| `rationale` | string | ✓ |  | minLength: 1 |

---
*Generated from Zod schema. Do not edit directly.*
