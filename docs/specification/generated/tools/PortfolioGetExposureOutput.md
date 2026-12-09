# PortfolioGetExposureOutput

**Category:** tools

**Description:** Output for portfolio.get_exposure

## JSON Schema

See [PortfolioGetExposureOutput.json](../../../../packages/protocol/generated/json-schema/tools/PortfolioGetExposureOutput.json) for the canonical JSON Schema (OpenAPI 3.1 compatible).

**Type:** `object`

## Properties

| Name | Type | Required | Description | Constraints |
|------|------|----------|-------------|-------------|
| `sourceId` | string | ✓ |  | minLength: 1 |
| `asOfDate` | string | ✓ |  | format: date<br>pattern: `^(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))$` |
| `totalPortfolioCommittedCents` | integer | ✓ |  | minimum: 0<br>maximum: 9007199254740991 |
| `industryExposure` | object | ✓ |  |  |
| `borrowerGroupExposure` | object | ✓ |  |  |
| `participationAppetite` | object | ✓ |  |  |
| `ceclReserveBucket` | object | ✓ |  |  |

---
*Generated from Zod schema. Do not edit directly.*
