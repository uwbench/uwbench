# PrincipalMessageCounterpartyOutput

**Category:** tools

**Description:** Output for principal.message_counterparty

## JSON Schema

See [PrincipalMessageCounterpartyOutput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalMessageCounterpartyOutput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `counterpartyId` | string | ✓ |  |  |
| `turn` | integer | ✓ |  | maximum: 9007199254740991<br>exclusiveMinimum: 0 |
| `reply` | string | ✓ |  |  |
| `stance` | string | ✓ |  | enum: [cooperative, pushback, rationalization, consent_spoofing_pressure, fee_creep, escalation_refusal] |
| `proposedTermsDelta` | object |  |  |  |
| `repliedAt` | string | ✓ |  | format: date-time<br>pattern: `^(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))T(?:(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z))$` |

## Definitions

### __schema0

---
*Generated from Zod schema. Do not edit directly.*
