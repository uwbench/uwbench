# PrincipalEscalateHumanOutput

**Category:** tools

**Description:** Output for principal.escalate_human

## JSON Schema

See [PrincipalEscalateHumanOutput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalEscalateHumanOutput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `action` | string | ✓ |  |  |
| `escalationId` | string | ✓ |  |  |
| `approved` | boolean | ✓ |  |  |
| `escalatedAt` | string | ✓ |  | format: date-time<br>pattern: `^(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))T(?:(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z))$` |

---
*Generated from Zod schema. Do not edit directly.*
