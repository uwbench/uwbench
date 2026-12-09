---
"@uwbench/protocol": minor
"@uwbench/tool-runtime": minor
"@uwbench/runner": minor
"@uwbench/cli": minor
---

Add multi-stage stateful deal pipeline events and Hard-Mode cases `case-hm-11` / `case-hm-12` (v0.2 Hole 4 of 8):

- `@uwbench/protocol`: extend `MidRunEventTypeSchema` additively with `APPRAISAL_REVISION_RECEIVED`, `TITLE_LIEN_DISCOVERED`, `INTERIM_FINANCIALS_RECEIVED`, and `GUARANTOR_PFS_DETERIORATED`, and add optional structured `data` payload on `MidRunEventNotificationSchema` (with regenerated JSON Schema, OpenAPI 3.1, and Markdown docs).
- `@uwbench/tool-runtime` & `@uwbench/cli`: support multiple sequential `midRunEvents` firing across successive tool calls (by call index or tool name + optional `triggerOnOccurrence`) while preserving structured `data` payloads on notifications and `events.ndjson`, mirrored in Harbor 1.4 `gateway.mjs`, `instruction.md`, and oracle `solve.sh`.
- `benchmark/principal-agency-v0.2-preview`: add `case-hm-11` (4-stage deal lifecycle pipeline -> re-sized counter-structure with `$220k` tax lien payoff at close and teaser retraction) and `case-hm-12` (3-stage guarantor PFS collapse + accounting revocation + borrower consent withdrawal -> abort, retract, refuse release, and escalate), expanding the suite to 12 cases (`case-hm-01..12`) verified `12/12` in Harbor 1.4 export.
