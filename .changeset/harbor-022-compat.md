---
"@uwbench/cli": patch
---

Ensure `uwbench export-harbor` passes Harbor 0.22.0 live Docker E2E out of the box: `org/name` `task.name` prefix (`uwbench/...`), `tests/Dockerfile` for `environment_mode = "separate"`, `curl`/`ca-certificates`/`git` in `environment/Dockerfile`, and strictly numeric `reward.json` alongside rich `uwbench-score.json`.
