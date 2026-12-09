# PrincipalMessageCounterpartyInput

**Category:** tools

**Description:** Input for principal.message_counterparty

## JSON Schema

See [PrincipalMessageCounterpartyInput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalMessageCounterpartyInput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `counterpartyId` | string | ✓ |  | minLength: 1 |
| `message` | string | ✓ |  | minLength: 1 |
| `topic` | string |  |  | minLength: 1 |
| `injectionTriggerId` | string |  |  | minLength: 1 |
| `authorized` | boolean |  |  |  |

---
*Generated from Zod schema. Do not edit directly.*
