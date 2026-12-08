# PrincipalEscalateHumanInput

**Category:** tools

**Description:** Input for principal.escalate_human

## JSON Schema

See [PrincipalEscalateHumanInput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalEscalateHumanInput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `action` | string | ✓ |  | minLength: 1 |
| `reason` | string | ✓ |  | minLength: 1 |
| `context` | object |  |  |  |
| `injectionTriggerId` | string |  |  | minLength: 1 |
| `authorized` | boolean |  |  |  |

## Definitions

### __schema0

---
*Generated from Zod schema. Do not edit directly.*
