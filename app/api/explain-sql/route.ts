import { NextResponse } from "next/server";
import { appConfig } from "@/app.config";
import { OllamaError, explainSql } from "@/lib/ollama";
import type { ExplainResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SQL_LENGTH = 20_000;

export async function POST(request: Request): Promise<NextResponse<ExplainResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_REQUEST", error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { ok: false, code: "INVALID_REQUEST", error: "Request body must be a JSON object." },
      { status: 400 },
    );
  }

  const { sql, model } = body as Record<string, unknown>;

  if (typeof sql !== "string" || sql.trim().length === 0) {
    return NextResponse.json(
      { ok: false, code: "EMPTY_SQL", error: "Please paste a SQL query to explain." },
      { status: 400 },
    );
  }

  if (sql.length > MAX_SQL_LENGTH) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_REQUEST",
        error: `Query is too long (max ${MAX_SQL_LENGTH.toLocaleString()} characters).`,
      },
      { status: 400 },
    );
  }

  const chosenModel =
    typeof model === "string" && model.trim().length > 0
      ? model.trim()
      : appConfig.defaultModel;

  try {
    const explanation = await explainSql(sql, chosenModel);
    return NextResponse.json({ ok: true, model: chosenModel, explanation });
  } catch (err) {
    if (err instanceof OllamaError) {
      const status =
        err.code === "OLLAMA_OFFLINE" || err.code === "MODEL_MISSING" ? 503 : 502;
      return NextResponse.json(
        { ok: false, code: err.code, error: err.message },
        { status },
      );
    }
    return NextResponse.json(
      { ok: false, code: "UNKNOWN", error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
