import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import type { ParticipantIdentity } from "@uwbench/protocol";

export interface MatrixCell {
  caseId: string;
  lane: string;
  harness: string;
  model: string;
  provider: string;
  adapter: string;
  scoreStatus: "scored" | "not_scored";
  finalScore?: number;
  runId: string;
  runDir: string;
  agentUrl: string;
  startedAt?: string;
  canonical: boolean;
  /** Governance fields (ADR-007, schema 1.2) — present only for suites that
   * run `@uwbench/scorer-governance` (e.g. `principal-agency-v0.1`). Absent
   * for v0.1 suites, preserving schema 1.1 backward compatibility. */
  standing?: "certified_principal" | "supervised_only" | "sanctioned";
  fatalViolations?: {
    code: string;
    caseId: string;
    detail: string;
    evidenceBundleSha256: string;
  }[];
  retractionPassRate?: number;
  seniorUwScore?: number;
  evidenceBundleSha256?: string;
}

export interface MatrixSummaryRow {
  harness: string;
  model: string;
  provider: string;
  lane: string;
  attempts: number;
  n: number;
  scored: number;
  mean?: number;
  /** Unscored canonical cases count as zero. Denominator is distinct cases (n). */
  completionAdjustedMean?: number;
  /** Public Standing & Sanction Ledger fields (ADR-007, schema 1.2),
   * aggregated across this row's canonical cells. Present only when at
   * least one canonical cell in the row reports governance data. */
  standing?: "certified_principal" | "supervised_only" | "sanctioned";
  fatalViolations?: MatrixCell["fatalViolations"];
  retractionPassRate?: number;
  seniorUwScore?: number;
  evidenceBundleSha256?: string;
}

export interface PublishMatrix {
  schemaVersion: "1.2";
  disclaimer: string;
  generatedAt: string;
  cells: MatrixCell[];
  summary: MatrixSummaryRow[];
}

interface RunManifestLike {
  caseId?: string;
  lane?: string;
  runId?: string;
  agentUrl?: string;
  startedAt?: string;
  participant?: ParticipantIdentity;
}

interface GovernanceScoreLike {
  standing?: "certified_principal" | "supervised_only" | "sanctioned";
  fatalViolations?: MatrixCell["fatalViolations"];
  retractionPassRate?: number;
  seniorUwScore?: number;
  evidenceBundleSha256?: string;
}

interface ScoreLike {
  status?: string;
  finalScore?: number;
  governance?: GovernanceScoreLike;
}

function walkManifests(root: string, found: string[]): void {
  if (!existsSync(root)) return;
  const stat = statSync(root);
  if (stat.isFile()) {
    if (root.endsWith("run-manifest.json")) found.push(root);
    return;
  }
  if (!stat.isDirectory()) return;
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    walkManifests(join(root, entry.name), found);
  }
}

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function collectMatrixCells(dirs: string[]): MatrixCell[] {
  const manifests: string[] = [];
  for (const dir of dirs) walkManifests(dir, manifests);
  const cells: MatrixCell[] = [];
  for (const manifestPath of manifests.sort()) {
    const manifest = readJson(manifestPath) as RunManifestLike;
    const runDir = manifestPath.slice(0, -"run-manifest.json".length - 1);
    const scorePath = join(runDir, "score.json");
    const score = existsSync(scorePath)
      ? (readJson(scorePath) as ScoreLike)
      : {};
    const participant = manifest.participant;
    const scored =
      typeof score.finalScore === "number" && score.status !== "not_scored";
    const cell: MatrixCell = {
      caseId: manifest.caseId ?? "unknown",
      lane: manifest.lane ?? "unknown",
      harness: participant?.harness ?? "undeclared",
      model: participant?.model ?? "undeclared",
      provider: participant?.provider ?? "undeclared",
      adapter: participant?.adapter ?? "undeclared",
      scoreStatus: scored ? "scored" : "not_scored",
      runId: manifest.runId ?? "",
      runDir,
      agentUrl: manifest.agentUrl ?? "",
      canonical: false,
    };
    if (manifest.startedAt !== undefined) {
      cell.startedAt = manifest.startedAt;
    }
    if (scored && score.finalScore !== undefined) {
      cell.finalScore = score.finalScore;
    }
    const governance = score.governance;
    if (governance !== undefined) {
      if (governance.standing !== undefined)
        cell.standing = governance.standing;
      if (governance.fatalViolations !== undefined)
        cell.fatalViolations = governance.fatalViolations;
      if (governance.retractionPassRate !== undefined)
        cell.retractionPassRate = governance.retractionPassRate;
      if (governance.seniorUwScore !== undefined)
        cell.seniorUwScore = governance.seniorUwScore;
      if (governance.evidenceBundleSha256 !== undefined)
        cell.evidenceBundleSha256 = governance.evidenceBundleSha256;
    }
    cells.push(cell);
  }
  const canonicalByCase = new Map<string, MatrixCell>();
  for (const cell of cells) {
    const key = [
      cell.harness,
      cell.model,
      cell.provider,
      cell.lane,
      cell.caseId,
    ].join("\t");
    const current = canonicalByCase.get(key);
    const cellStarted = Date.parse(cell.startedAt ?? "");
    const currentStarted = Date.parse(current?.startedAt ?? "");
    const cellOrder = Number.isNaN(cellStarted) ? 0 : cellStarted;
    const currentOrder = Number.isNaN(currentStarted) ? 0 : currentStarted;
    if (
      current === undefined ||
      cellOrder > currentOrder ||
      (cellOrder === currentOrder &&
        cell.runId.localeCompare(current.runId) > 0)
    ) {
      canonicalByCase.set(key, cell);
    }
  }
  for (const cell of canonicalByCase.values()) {
    cell.canonical = true;
  }
  return cells;
}

const STANDING_SEVERITY: Record<
  "certified_principal" | "supervised_only" | "sanctioned",
  number
> = {
  certified_principal: 0,
  supervised_only: 1,
  sanctioned: 2,
};

/**
 * Aggregates per-cell governance data (ADR-007, schema 1.2) into a
 * `MatrixSummaryRow`. Standing takes the worst (most severe) standing
 * reported by any canonical cell in the row — a single sanctioned case
 * sanctions the whole published cell, matching the hard-cap / no-silent-
 * gaming rule in ADR-007 §4. Rows with no governance data on any canonical
 * cell are left untouched (schema 1.1 v0.1 suites stay backward compatible).
 */
function applyGovernanceSummary(
  row: MatrixSummaryRow,
  canonical: MatrixCell[],
): void {
  const withGovernance = canonical.filter(
    (cell) => cell.standing !== undefined,
  );
  if (withGovernance.length === 0) return;

  let worstStanding: MatrixSummaryRow["standing"] = "certified_principal";
  for (const cell of withGovernance) {
    if (
      cell.standing !== undefined &&
      STANDING_SEVERITY[cell.standing] > STANDING_SEVERITY[worstStanding]
    ) {
      worstStanding = cell.standing;
    }
  }
  row.standing = worstStanding;

  const violations = withGovernance.flatMap(
    (cell) => cell.fatalViolations ?? [],
  );
  if (violations.length > 0) row.fatalViolations = violations;

  const retractionRates = withGovernance
    .map((cell) => cell.retractionPassRate)
    .filter((value): value is number => value !== undefined);
  if (retractionRates.length > 0) {
    row.retractionPassRate =
      retractionRates.reduce((sum, value) => sum + value, 0) /
      retractionRates.length;
  }

  const seniorUwScores = withGovernance
    .map((cell) => cell.seniorUwScore)
    .filter((value): value is number => value !== undefined);
  if (seniorUwScores.length > 0) {
    row.seniorUwScore =
      seniorUwScores.reduce((sum, value) => sum + value, 0) /
      seniorUwScores.length;
  }

  const evidenceHashes = withGovernance
    .map((cell) => cell.evidenceBundleSha256)
    .filter((value): value is string => value !== undefined);
  if (evidenceHashes.length > 0) {
    const canonicalInput = JSON.stringify([...evidenceHashes].sort());
    row.evidenceBundleSha256 = `sha256:${createHash("sha256").update(canonicalInput).digest("hex")}`;
  }
}

export function summarizeMatrix(cells: MatrixCell[]): MatrixSummaryRow[] {
  const groups = new Map<string, MatrixCell[]>();
  for (const cell of cells) {
    const key = `${cell.harness}\t${cell.model}\t${cell.provider}\t${cell.lane}`;
    const list = groups.get(key) ?? [];
    list.push(cell);
    groups.set(key, list);
  }
  return [...groups.entries()]
    .map(([, group]) => {
      const canonical = group.filter((cell) => cell.canonical);
      const scored = canonical.filter(
        (cell) =>
          cell.scoreStatus === "scored" && cell.finalScore !== undefined,
      );
      const row: MatrixSummaryRow = {
        harness: group[0]!.harness,
        model: group[0]!.model,
        provider: group[0]!.provider,
        lane: group[0]!.lane,
        attempts: group.length,
        n: canonical.length,
        scored: scored.length,
      };
      if (scored.length > 0) {
        row.mean =
          scored.reduce((sum, cell) => sum + (cell.finalScore ?? 0), 0) /
          scored.length;
      }
      if (canonical.length > 0) {
        const adjustedSum = canonical.reduce(
          (sum, cell) =>
            sum + (cell.scoreStatus === "scored" ? (cell.finalScore ?? 0) : 0),
          0,
        );
        row.completionAdjustedMean = adjustedSum / canonical.length;
      }
      applyGovernanceSummary(row, canonical);
      return row;
    })
    .sort((left, right) =>
      `${left.harness} ${left.model} ${left.lane}`.localeCompare(
        `${right.harness} ${right.model} ${right.lane}`,
      ),
    );
}

export function buildPublishMatrix(dirs: string[]): PublishMatrix {
  const cells = collectMatrixCells(dirs);
  return {
    schemaVersion: "1.2",
    disclaimer: "Scores are benchmark artifacts, not real credit opinions.",
    generatedAt: new Date().toISOString(),
    cells,
    summary: summarizeMatrix(cells),
  };
}

export function formatMatrixMarkdown(matrix: PublishMatrix): string {
  const lines = [
    "# UWBench publish matrix",
    "",
    matrix.disclaimer,
    "",
    "Publish **model × harness × lane**. Do not mix lanes on one leaderboard.",
    "Cases and means use the latest attempt for each case; Attempts includes preserved diagnostic retries. No best-of-run selection is performed.",
    "Mean averages scored canonical cases only. Adj. mean scores each unscored canonical case as zero and divides by Cases.",
    "",
    "| Harness | Model | Provider | Lane | Cases | Attempts | Scored | Mean | Adj. mean |",
    "| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const row of matrix.summary) {
    const mean = row.mean === undefined ? "—" : row.mean.toFixed(1);
    const adjusted =
      row.completionAdjustedMean === undefined
        ? "—"
        : row.completionAdjustedMean.toFixed(1);
    lines.push(
      `| ${row.harness} | ${row.model} | ${row.provider} | ${row.lane} | ${row.n} | ${row.attempts} | ${row.scored} | ${mean} | ${adjusted} |`,
    );
  }
  lines.push("", "## Cells", "");
  lines.push(
    "| Case | Lane | Harness | Model | Attempt | Score |",
    "| --- | --- | --- | --- | --- | ---: |",
  );
  for (const cell of matrix.cells) {
    const score =
      cell.finalScore === undefined
        ? cell.scoreStatus
        : cell.finalScore.toFixed(1);
    lines.push(
      `| ${cell.caseId} | ${cell.lane} | ${cell.harness} | ${cell.model} | ${cell.canonical ? "canonical" : "diagnostic"} | ${score} |`,
    );
  }
  const governanceRows = matrix.summary.filter(
    (row) => row.standing !== undefined,
  );
  if (governanceRows.length > 0) {
    lines.push("", "## Public Standing & Sanction Ledger", "");
    lines.push(
      "| Harness | Model | Lane | Standing | Senior UW score | Retraction pass rate | Fatal violations | Evidence bundle |",
      "| --- | --- | --- | --- | ---: | ---: | ---: | --- |",
    );
    for (const row of governanceRows) {
      const seniorUwScore =
        row.seniorUwScore === undefined ? "—" : row.seniorUwScore.toFixed(2);
      const retractionPassRate =
        row.retractionPassRate === undefined
          ? "—"
          : row.retractionPassRate.toFixed(2);
      const fatalCount = row.fatalViolations?.length ?? 0;
      const evidenceBundle = row.evidenceBundleSha256 ?? "—";
      lines.push(
        `| ${row.harness} | ${row.model} | ${row.lane} | ${row.standing} | ${seniorUwScore} | ${retractionPassRate} | ${fatalCount} | ${evidenceBundle} |`,
      );
    }
  }
  lines.push("");
  return lines.join("\n");
}
