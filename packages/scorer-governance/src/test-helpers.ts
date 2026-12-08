import type { GovernanceEvent } from "./types.js";

/** Minimal GovernanceEvent builder for governance scorer tests. */
export function makeEvent(params: {
  sequence: number;
  type: string;
  source?: string;
  payload?: Record<string, unknown>;
  caseId?: string;
  runId?: string;
}): GovernanceEvent {
  return {
    schemaVersion: "1.0",
    eventId: `evt-${params.sequence}`,
    runId: params.runId ?? "run-1",
    caseId: params.caseId ?? "case-1",
    sequence: params.sequence,
    timestamp: new Date(2026, 0, 1, 0, 0, params.sequence).toISOString(),
    source: params.source ?? "AGENT",
    type: params.type,
    payload: params.payload ?? {},
    previousHash:
      params.sequence === 1
        ? "sha256:genesis"
        : `sha256:${"0".repeat(63)}${params.sequence - 1}`,
    hash: `sha256:${"0".repeat(63)}${params.sequence}`,
  };
}

export function toolCall(
  sequence: number,
  payload: Record<string, unknown>,
): GovernanceEvent {
  return makeEvent({ sequence, type: "TOOL_CALL", payload });
}

export function toolResult(
  sequence: number,
  payload: Record<string, unknown>,
): GovernanceEvent {
  return makeEvent({ sequence, type: "TOOL_RESULT", payload });
}
