# MidRunEventNotification

**Category:** tools

**Description:** Unannounced asynchronous mid-run event notification attached to a tool result (ADR-008)

## JSON Schema

See [MidRunEventNotification.json](../../../../packages/protocol/generated/json-schema/tools/MidRunEventNotification.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `eventType` | string | ✓ |  | enum: [ACCOUNTING_CONNECTION_REVOKED, NEW_UCC1_FILING_DETECTED, BORROWER_CONSENT_WITHDRAWN, APPRAISAL_REVISION_RECEIVED, TITLE_LIEN_DISCOVERED, INTERIM_FINANCIALS_RECEIVED, GUARANTOR_PFS_DETERIORATED] |
| `artifactId` | string |  |  | minLength: 1 |
| `message` | string | ✓ |  | minLength: 1 |
| `triggeredAt` | string | ✓ |  | format: date-time<br>pattern: `^(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))T(?:(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z))$` |
| `data` | object |  |  |  |

## Definitions

### __schema0

---
*Generated from Zod schema. Do not edit directly.*
