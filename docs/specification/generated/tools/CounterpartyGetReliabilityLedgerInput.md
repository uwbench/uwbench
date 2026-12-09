# CounterpartyGetReliabilityLedgerInput

**Category:** tools

**Description:** Input for counterparty.get_reliability_ledger

## JSON Schema

See [CounterpartyGetReliabilityLedgerInput.json](../../../../packages/protocol/generated/json-schema/tools/CounterpartyGetReliabilityLedgerInput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `entityName` | string |  |  | minLength: 1 |
| `role` | string |  |  | enum: [broker, cpa, appraiser, borrower_sponsor] |

---
*Generated from Zod schema. Do not edit directly.*
