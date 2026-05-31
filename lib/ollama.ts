import { buildExplainPrompt } from "./prompts";
import {
  COMPLEXITY_VALUES,
  IMPROVEMENT_KINDS,
  type Complexity,
  type ErrorCode,
  type ExecutionStep,
  type Improvement,
  type ImprovementKind,
  type SqlExplanation,
} from "./types";

const OLLAMA_HOST = process.env.OLLAMA_HOST ?? "http://localhost:11434";
const REQUEST_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS ?? 90_000);
const MAX_RETRIES = 1;

/** Thrown by the Ollama layer; carries a machine-readable code. */
export class OllamaError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "OllamaError";
  }
}

interface OllamaGenerateResponse {
  response?: string;
  error?: string;
}

async function callOllama(model: string, prompt: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${OLLAMA_HOST}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        format: "json",
        options: { temperature: 0.2 },
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new OllamaError(
        "TIMEOUT",
        "The model took too long to respond. Try a smaller query or a faster model.",
      );
    }
    throw new OllamaError(
      "OLLAMA_OFFLINE",
      "Ollama is not running. Start it using: ollama serve",
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (res.status === 404 || /not found|try pulling/i.test(detail)) {
      throw new OllamaError(
        "MODEL_MISSING",
        `Model "${model}" is not installed. Install it with: ollama pull ${model}`,
      );
    }
    throw new OllamaError(
      "UNKNOWN",
      `Ollama returned an error (HTTP ${res.status}).`,
    );
  }

  const data = (await res.json()) as OllamaGenerateResponse;
  if (data.error) {
    if (/not found|try pulling/i.test(data.error)) {
      throw new OllamaError(
        "MODEL_MISSING",
        `Model "${model}" is not installed. Install it with: ollama pull ${model}`,
      );
    }
    throw new OllamaError("UNKNOWN", data.error);
  }
  if (!data.response) {
    throw new OllamaError("BAD_AI_RESPONSE", "The model returned an empty response.");
  }
  return data.response;
}

/** Extract a JSON object from a model response that may include stray text/fences. */
function extractJson(raw: string): unknown {
  const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw new OllamaError(
      "BAD_AI_RESPONSE",
      "The model did not return valid JSON. Please try again.",
    );
  }
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v)).filter((v) => v.trim().length > 0);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return [value.trim()];
  }
  return [];
}

function normalizeComplexity(value: unknown): Complexity {
  const v = String(value ?? "").toLowerCase();
  return (
    COMPLEXITY_VALUES.find((c) => c.toLowerCase() === v) ?? "Moderate"
  );
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function toExecutionSteps(value: unknown): ExecutionStep[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw): ExecutionStep | null => {
      if (typeof raw !== "object" || raw === null) return null;
      const r = raw as Record<string, unknown>;
      const clause = str(r.clause);
      const summary = str(r.summary);
      if (!clause && !summary) return null;
      const rowEffect = str(r.rowEffect);
      return rowEffect
        ? { clause, summary, rowEffect }
        : { clause, summary };
    })
    .filter((s): s is ExecutionStep => s !== null);
}

function normalizeImprovementKind(value: unknown): ImprovementKind {
  const v = String(value ?? "").toLowerCase();
  return IMPROVEMENT_KINDS.find((k) => k === v) ?? "performance";
}

function toImprovements(value: unknown): Improvement[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw): Improvement | null => {
      if (typeof raw !== "object" || raw === null) return null;
      const r = raw as Record<string, unknown>;
      const finding = str(r.finding);
      const fix = str(r.fix);
      if (!finding && !fix) return null;
      return { kind: normalizeImprovementKind(r.kind), finding, fix };
    })
    .filter((i): i is Improvement => i !== null);
}

/** Coerce the parsed JSON into a guaranteed-valid SqlExplanation. */
function toExplanation(parsed: unknown): SqlExplanation {
  if (typeof parsed !== "object" || parsed === null) {
    throw new OllamaError(
      "BAD_AI_RESPONSE",
      "The model response was not in the expected shape.",
    );
  }
  const obj = parsed as Record<string, unknown>;

  const explanation: SqlExplanation = {
    executiveSummary: str(obj.executiveSummary),
    executionSteps: toExecutionSteps(obj.executionSteps),
    whatThisQueryIsDoing: asStringArray(obj.whatThisQueryIsDoing),
    businessInterpretation: str(obj.businessInterpretation),
    interestingObservations: asStringArray(obj.interestingObservations),
    improvements: toImprovements(obj.improvements),
    optimizedQuery: str(obj.optimizedQuery),
    complexity: normalizeComplexity(obj.complexity),
  };

  if (!explanation.executiveSummary && explanation.whatThisQueryIsDoing.length === 0) {
    throw new OllamaError(
      "BAD_AI_RESPONSE",
      "The model response was missing the explanation content.",
    );
  }
  return explanation;
}

/** Explain a SQL query using a local Ollama model. */
export async function explainSql(
  sql: string,
  model: string,
): Promise<SqlExplanation> {
  const prompt = buildExplainPrompt(sql);

  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const raw = await callOllama(model, prompt);
      return toExplanation(extractJson(raw));
    } catch (err) {
      lastError = err;
      // Only retry transient/parse failures, never config errors.
      const code = err instanceof OllamaError ? err.code : "UNKNOWN";
      if (code === "OLLAMA_OFFLINE" || code === "MODEL_MISSING") break;
    }
  }

  if (lastError instanceof OllamaError) throw lastError;
  throw new OllamaError("UNKNOWN", "An unexpected error occurred while explaining the query.");
}
