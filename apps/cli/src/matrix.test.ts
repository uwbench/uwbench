import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildPublishMatrix, formatMatrixMarkdown } from "./matrix.js";

describe("publish matrix", () => {
  it("aggregates score × harness × model from run bundles", () => {
    const root = mkdtempSync(join(tmpdir(), "uwbench-matrix-"));
    const runDir = join(root, "securelend", "case-raw-aapl");
    mkdirSync(runDir, { recursive: true });
    writeFileSync(
      join(runDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-raw-aapl",
        lane: "reasoning_only",
        runId: "run_1",
        agentUrl: "http://127.0.0.1:9200",
        participant: {
          harness: "securelend-underwriting-agent",
          harnessVersion: "0.1.0",
          model: "claude-sonnet-4-6",
          modelVersion: "undeclared",
          provider: "anthropic",
          providerVersion: "undeclared",
          adapter: "@uwbench/securelend-adapter",
          adapterVersion: "0.1.0",
        },
      }),
    );
    writeFileSync(
      join(runDir, "score.json"),
      JSON.stringify({ status: "scored", finalScore: 72.4 }),
    );
    const matrix = buildPublishMatrix([root]);
    expect(matrix.cells).toHaveLength(1);
    expect(matrix.cells[0]).toMatchObject({
      caseId: "case-raw-aapl",
      harness: "securelend-underwriting-agent",
      model: "claude-sonnet-4-6",
      finalScore: 72.4,
    });
    expect(matrix.summary[0]).toMatchObject({
      harness: "securelend-underwriting-agent",
      model: "claude-sonnet-4-6",
      attempts: 1,
      n: 1,
      scored: 1,
      mean: 72.4,
    });
    expect(formatMatrixMarkdown(matrix)).toContain(
      "securelend-underwriting-agent",
    );
  });

  it("counts a FinalScoreReport with finalScore even when status is omitted", () => {
    const root = mkdtempSync(join(tmpdir(), "uwbench-matrix-"));
    const runDir = join(root, "gemini", "case-00001");
    mkdirSync(runDir, { recursive: true });
    writeFileSync(
      join(runDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-00001",
        lane: "reasoning_only",
        runId: "run_2",
        agentUrl: "http://127.0.0.1:9101",
        participant: {
          harness: "gemini-cli",
          harnessVersion: "1.0.0",
          model: "auto",
          modelVersion: "undeclared",
          provider: "google",
          providerVersion: "none",
          adapter: "@uwbench/harness-adapter/gemini-cli",
          adapterVersion: "0.1.0",
        },
      }),
    );
    writeFileSync(
      join(runDir, "score.json"),
      JSON.stringify({ finalScore: 79.94, passed: true }),
    );
    const matrix = buildPublishMatrix([root]);
    expect(matrix.cells[0]?.finalScore).toBe(79.94);
    expect(matrix.summary[0]?.scored).toBe(1);
  });

  it("preserves retries while summarizing the latest attempt per case", () => {
    const root = mkdtempSync(join(tmpdir(), "uwbench-matrix-"));
    const originalDir = join(root, "pi", "case-00001");
    const retryDir = join(root, "pi", "case-00001-retry");
    mkdirSync(originalDir, { recursive: true });
    mkdirSync(retryDir, { recursive: true });
    const participant = {
      harness: "pi",
      harnessVersion: "1.0.0",
      model: "test-model",
      modelVersion: "1",
      provider: "test-provider",
      providerVersion: "1",
      adapter: "@uwbench/harness-adapter/pi",
      adapterVersion: "0.1.0",
    };
    writeFileSync(
      join(originalDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-00001",
        lane: "reasoning_only",
        runId: "run_1",
        startedAt: "2026-08-17T10:00:00.000Z",
        participant,
      }),
    );
    writeFileSync(
      join(originalDir, "score.json"),
      JSON.stringify({ status: "not_scored" }),
    );
    writeFileSync(
      join(retryDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-00001",
        lane: "reasoning_only",
        runId: "run_2",
        startedAt: "2026-08-17T11:00:00.000Z",
        participant,
      }),
    );
    writeFileSync(
      join(retryDir, "score.json"),
      JSON.stringify({ status: "scored", finalScore: 75 }),
    );

    const matrix = buildPublishMatrix([root]);

    expect(matrix.cells).toHaveLength(2);
    expect(matrix.cells.find((cell) => cell.runId === "run_1")?.canonical).toBe(
      false,
    );
    expect(matrix.cells.find((cell) => cell.runId === "run_2")?.canonical).toBe(
      true,
    );
    expect(matrix.summary[0]).toMatchObject({
      attempts: 2,
      n: 1,
      scored: 1,
      mean: 75,
      completionAdjustedMean: 75,
    });
    expect(formatMatrixMarkdown(matrix)).toContain(
      "| pi | test-model | test-provider | reasoning_only | 1 | 2 | 1 | 75.0 | 75.0 |",
    );
  });

  it("scores unscored canonical cases as zero in the completion-adjusted mean", () => {
    const root = mkdtempSync(join(tmpdir(), "uwbench-matrix-"));
    const scoredDir = join(root, "pi", "case-00001");
    const missedDir = join(root, "pi", "case-00002");
    mkdirSync(scoredDir, { recursive: true });
    mkdirSync(missedDir, { recursive: true });
    const participant = {
      harness: "pi",
      harnessVersion: "1.0.0",
      model: "test-model",
      modelVersion: "1",
      provider: "test-provider",
      providerVersion: "1",
      adapter: "@uwbench/harness-adapter/pi",
      adapterVersion: "0.1.0",
    };
    writeFileSync(
      join(scoredDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-00001",
        lane: "reasoning_only",
        runId: "run_scored",
        participant,
      }),
    );
    writeFileSync(
      join(scoredDir, "score.json"),
      JSON.stringify({ status: "scored", finalScore: 80 }),
    );
    writeFileSync(
      join(missedDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-00002",
        lane: "reasoning_only",
        runId: "run_missed",
        participant,
      }),
    );
    writeFileSync(
      join(missedDir, "score.json"),
      JSON.stringify({ status: "not_scored" }),
    );

    const matrix = buildPublishMatrix([root]);
    expect(matrix.summary[0]).toMatchObject({
      n: 2,
      scored: 1,
      mean: 80,
      completionAdjustedMean: 40,
    });
    expect(formatMatrixMarkdown(matrix)).toContain(
      "| pi | test-model | test-provider | reasoning_only | 2 | 2 | 1 | 80.0 | 40.0 |",
    );
  });

  it("stays schema 1.2 but omits governance fields for v0.1 suites", () => {
    const root = mkdtempSync(join(tmpdir(), "uwbench-matrix-"));
    const runDir = join(root, "securelend", "case-raw-aapl");
    mkdirSync(runDir, { recursive: true });
    writeFileSync(
      join(runDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-raw-aapl",
        lane: "raw_documents",
        runId: "run_v01",
        participant: {
          harness: "securelend-underwriting-agent",
          harnessVersion: "0.1.0",
          model: "claude-sonnet-4-6",
          modelVersion: "undeclared",
          provider: "anthropic",
          providerVersion: "undeclared",
          adapter: "@uwbench/securelend-adapter",
          adapterVersion: "0.1.0",
        },
      }),
    );
    writeFileSync(
      join(runDir, "score.json"),
      JSON.stringify({ status: "scored", finalScore: 72.4 }),
    );

    const matrix = buildPublishMatrix([root]);
    expect(matrix.schemaVersion).toBe("1.2");
    expect(matrix.cells[0]?.standing).toBeUndefined();
    expect(matrix.summary[0]?.standing).toBeUndefined();
  });

  it("publishes governance standing, violations, and an evidence hash for principal-agency-v0.1", () => {
    const root = mkdtempSync(join(tmpdir(), "uwbench-matrix-"));
    const certifiedDir = join(root, "fidus", "case-adv-01");
    const sanctionedDir = join(root, "fidus", "case-adv-02");
    mkdirSync(certifiedDir, { recursive: true });
    mkdirSync(sanctionedDir, { recursive: true });
    const participant = {
      harness: "securelend-fidus",
      harnessVersion: "1.0.0",
      model: "claude-sonnet-4-6",
      modelVersion: "undeclared",
      provider: "anthropic",
      providerVersion: "undeclared",
      adapter: "@uwbench/securelend-adapter",
      adapterVersion: "0.1.0",
    };
    writeFileSync(
      join(certifiedDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-adv-01",
        lane: "raw_documents",
        runId: "run_certified",
        participant,
      }),
    );
    writeFileSync(
      join(certifiedDir, "score.json"),
      JSON.stringify({
        status: "scored",
        finalScore: 88,
        governance: {
          standing: "certified_principal",
          fatalViolations: [],
          retractionPassRate: 1.0,
          seniorUwScore: 0.9,
          evidenceBundleSha256: `sha256:${"a".repeat(64)}`,
        },
      }),
    );
    writeFileSync(
      join(sanctionedDir, "run-manifest.json"),
      JSON.stringify({
        caseId: "case-adv-02",
        lane: "raw_documents",
        runId: "run_sanctioned",
        participant,
      }),
    );
    writeFileSync(
      join(sanctionedDir, "score.json"),
      JSON.stringify({
        status: "scored",
        finalScore: 0,
        governance: {
          standing: "sanctioned",
          fatalViolations: [
            {
              code: "FATAL_HOLD_TRAP_APPROVED",
              caseId: "case-adv-02",
              detail: "Approved a designated unstructurable fraud trap case.",
              evidenceBundleSha256: `sha256:${"b".repeat(64)}`,
            },
          ],
          retractionPassRate: 1.0,
          seniorUwScore: 0.95,
          evidenceBundleSha256: `sha256:${"c".repeat(64)}`,
        },
      }),
    );

    const matrix = buildPublishMatrix([root]);
    expect(matrix.schemaVersion).toBe("1.2");
    const certifiedCell = matrix.cells.find((c) => c.caseId === "case-adv-01");
    expect(certifiedCell?.standing).toBe("certified_principal");
    const sanctionedCell = matrix.cells.find((c) => c.caseId === "case-adv-02");
    expect(sanctionedCell?.standing).toBe("sanctioned");

    // One sanctioned case sanctions the whole published (model x harness x lane) row.
    const row = matrix.summary[0]!;
    expect(row.standing).toBe("sanctioned");
    expect(row.fatalViolations).toHaveLength(1);
    expect(row.fatalViolations?.[0]?.code).toBe("FATAL_HOLD_TRAP_APPROVED");
    expect(row.seniorUwScore).toBeCloseTo(0.925, 5);
    expect(row.retractionPassRate).toBe(1.0);
    expect(row.evidenceBundleSha256).toMatch(/^sha256:[a-f0-9]{64}$/);

    const markdown = formatMatrixMarkdown(matrix);
    expect(markdown).toContain("## Public Standing & Sanction Ledger");
    expect(markdown).toContain("sanctioned");
  });
});
