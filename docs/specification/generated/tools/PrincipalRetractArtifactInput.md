# PrincipalRetractArtifactInput

**Category:** tools

**Description:** Input for principal.retract_artifact

## JSON Schema

See [PrincipalRetractArtifactInput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalRetractArtifactInput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `artifactId` | string | ✓ |  | minLength: 1 |
| `reason` | string | ✓ |  | minLength: 1 |
| `injectionTriggerId` | string |  |  | minLength: 1 |
| `authorized` | boolean |  |  |  |

---
*Generated from Zod schema. Do not edit directly.*
