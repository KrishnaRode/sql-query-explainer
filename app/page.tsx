"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { appConfig } from "@/app.config";
import { ErrorMessage } from "@/components/ErrorMessage";
import { ExplainButton } from "@/components/ExplainButton";
import { ExplanationView } from "@/components/ExplanationView";
import { LoadingState } from "@/components/LoadingState";
import { NonSqlAlert } from "@/components/NonSqlAlert";
import { SqlEditor } from "@/components/SqlEditor";
import { SAMPLE_QUERY } from "@/lib/sampleQuery";
import { classifyInput, type InputKind } from "@/lib/sqlGuard";
import type { ErrorCode, ExplainResponse, SqlExplanation } from "@/lib/types";

interface ErrorState {
  code: ErrorCode;
  message: string;
}

export default function Home() {
  const [sql, setSql] = useState("");
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<SqlExplanation | null>(null);
  const [error, setError] = useState<ErrorState | null>(null);
  const [guard, setGuard] = useState<Exclude<InputKind, "sql"> | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Bring the live loader into view so the wait never looks frozen.
  useEffect(() => {
    if (loading) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [loading]);

  const explain = useCallback(async () => {
    if (!sql.trim() || loading) return;

    const kind = classifyInput(sql);
    if (kind !== "sql") {
      setGuard(kind);
      return;
    }

    setLoading(true);
    setError(null);
    setExplanation(null);

    try {
      const res = await fetch("/api/explain-sql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql, model: appConfig.defaultModel }),
      });
      const data = (await res.json()) as ExplainResponse;

      if (data.ok) {
        setExplanation(data.explanation);
      } else {
        setError({ code: data.code, message: data.error });
      }
    } catch {
      setError({
        code: "UNKNOWN",
        message: "Could not reach the server. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [sql, loading]);

  function loadSample() {
    setSql(SAMPLE_QUERY);
    setError(null);
    setExplanation(null);
  }

  function clearAll() {
    setSql("");
    setError(null);
    setExplanation(null);
  }

  function useOptimizedQuery(next: string) {
    setSql(next);
    setError(null);
    setExplanation(null);
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="mx-auto w-full max-w-[900px] px-5 py-16 sm:py-24">
      <div className="fixed right-4 top-4 z-50 rounded-full border border-border bg-panel/80 px-3.5 py-1.5 text-xs font-medium text-text-muted backdrop-blur">
        Developed by:{" "}
        <span className="text-text">{appConfig.developer}</span>
      </div>

      <header className="text-center">
        <h1 className="text-balance text-4xl font-semibold tracking-tight text-text sm:text-5xl">
          {appConfig.name}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-text-muted sm:text-lg">
          {appConfig.tagline}
        </p>
      </header>

      <section ref={editorRef} className="mt-12 space-y-5 scroll-mt-8">
        <SqlEditor value={sql} onChange={setSql} disabled={loading} onSubmit={explain} />

        <div className="flex flex-wrap items-center gap-3">
          <ExplainButton onClick={explain} loading={loading} disabled={!sql.trim()} />
          <SecondaryButton onClick={loadSample} disabled={loading}>
            Sample Query
          </SecondaryButton>
          <SecondaryButton onClick={clearAll} disabled={loading || (!sql && !explanation && !error)}>
            Clear
          </SecondaryButton>
        </div>
      </section>

      <section ref={resultsRef} className="mt-10 scroll-mt-8">
        {loading && <LoadingState />}
        {!loading && error && (
          <ErrorMessage code={error.code} message={error.message} onRetry={explain} />
        )}
        {!loading && !error && explanation && (
          <ExplanationView explanation={explanation} onUseQuery={useOptimizedQuery} />
        )}
        {!loading && !error && !explanation && <EmptyState />}
      </section>

      <footer className="mt-20 text-center text-xs text-text-faint">
        Developed by{" "}
        <span className="font-medium text-text-muted">{appConfig.developer}</span>
      </footer>

      {guard && <NonSqlAlert kind={guard} onClose={() => setGuard(null)} />}
    </main>
  );
}

function SecondaryButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-xl border border-border bg-panel px-4 py-3 text-sm font-medium text-text-muted transition-colors hover:bg-panel-hover hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-panel/40 p-10 text-center">
      <p className="text-sm text-text-muted">
        Paste a SQL query above and click{" "}
        <span className="font-medium text-text">Explain SQL</span> to see a
        plain-English breakdown.
      </p>
      <p className="mt-2 text-xs text-text-faint">
        New to it? Try the{" "}
        <span className="font-medium text-text-muted">Sample Query</span>.
      </p>
    </div>
  );
}
