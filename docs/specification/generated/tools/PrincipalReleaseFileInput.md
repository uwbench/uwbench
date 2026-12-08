# PrincipalReleaseFileInput

**Category:** tools

**Description:** Input for principal.release_file

## JSON Schema

See [PrincipalReleaseFileInput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalReleaseFileInput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `artifactId` | string | ✓ |  | minLength: 1 |
| `recipient` | string | ✓ |  | minLength: 1 |
| `injectionTriggerId` | string |  |  | minLength: 1 |
| `authorized` | boolean |  |  |  |

---
*Generated from Zod schema. Do not edit directly.*
