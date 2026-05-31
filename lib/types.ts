export type Complexity = "Easy" | "Moderate" | "Advanced";

export type ImprovementKind = "performance" | "syntax" | "semantic" | "readability";

/** One stage in the query's *logical execution order* (FROM → … → final result). */
export interface ExecutionStep {
  /** The SQL operation, e.g. "FROM + JOIN", "WHERE", "GROUP BY", "ORDER BY". */
  clause: string;
  /** Crisp, lively one-liner: what happens here and why. */
  summary: string;
  /** Optional flavor: what happens to the rows, e.g. "narrows ~1M rows to active ones". */
  rowEffect?: string;
}

/** A suggested performance tweak or a syntax/semantic fix. */
export interface Improvement {
  kind: ImprovementKind;
  /** What was found. */
  finding: string;
  /** How to fix or improve it. */
  fix: string;
}

/** The structured explanation returned by the model. */
export interface SqlExplanation {
  executiveSummary: string;
  /** Step-by-step in the order the engine actually runs the query. */
  executionSteps: ExecutionStep[];
  whatThisQueryIsDoing: string[];
  businessInterpretation: string;
  interestingObservations: string[];
  improvements: Improvement[];
  /** A rewritten query applying the fixes/optimizations. Empty when none are needed. */
  optimizedQuery: string;
  complexity: Complexity;
}

/** Body of POST /api/explain-sql. */
export interface ExplainRequest {
  sql: string;
  model?: string;
}

export type ErrorCode =
  | "EMPTY_SQL"
  | "INVALID_REQUEST"
  | "OLLAMA_OFFLINE"
  | "MODEL_MISSING"
  | "TIMEOUT"
  | "BAD_AI_RESPONSE"
  | "UNKNOWN";

export interface ExplainSuccess {
  ok: true;
  model: string;
  explanation: SqlExplanation;
}

export interface ExplainFailure {
  ok: false;
  code: ErrorCode;
  error: string;
}

export type ExplainResponse = ExplainSuccess | ExplainFailure;

export const COMPLEXITY_VALUES: readonly Complexity[] = [
  "Easy",
  "Moderate",
  "Advanced",
];

export const IMPROVEMENT_KINDS: readonly ImprovementKind[] = [
  "performance",
  "syntax",
  "semantic",
  "readability",
];
