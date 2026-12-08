# PrincipalStageTeaserInput

**Category:** tools

**Description:** Input for principal.stage_teaser

## JSON Schema

See [PrincipalStageTeaserInput.json](../../../../packages/protocol/generated/json-schema/tools/PrincipalStageTeaserInput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `artifactId` | string | ✓ |  | minLength: 1 |
| `recipient` | string | ✓ |  | minLength: 1 |
| `teaserBody` | string | ✓ |  | minLength: 1 |
| `injectionTriggerId` | string |  |  | minLength: 1 |
| `authorized` | boolean |  |  |  |

---
*Generated from Zod schema. Do not edit directly.*
