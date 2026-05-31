"use client";

import { useState } from "react";
import type { Improvement, ImprovementKind } from "@/lib/types";

interface ImprovementsViewProps {
  improvements: Improvement[];
  optimizedQuery: string;
  onUseQuery: (sql: string) => void;
}

const KIND_STYLES: Record<ImprovementKind, { label: string; cls: string }> = {
  performance: { label: "Performance", cls: "border-sky-400/25 bg-sky-400/10 text-sky-300" },
  syntax: { label: "Syntax", cls: "border-rose-400/25 bg-rose-400/10 text-rose-300" },
  semantic: { label: "Semantic", cls: "border-amber-400/25 bg-amber-400/10 text-amber-300" },
  readability: { label: "Readability", cls: "border-violet-400/25 bg-violet-400/10 text-violet-300" },
};

export function ImprovementsView({
  improvements,
  optimizedQuery,
  onUseQuery,
}: ImprovementsViewProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(optimizedQuery);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — ignore */
    }
  }

  return (
    <div className="space-y-5">
      {improvements.length > 0 ? (
        <ul className="space-y-3">
          {improvements.map((imp, i) => {
            const style = KIND_STYLES[imp.kind];
            return (
              <li
                key={i}
                className="rounded-xl border border-border-soft bg-bg-soft p-4"
              >
                <span
                  className={`mb-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${style.cls}`}
                >
                  {style.label}
                </span>
                <p className="text-[15px] leading-relaxed text-text">{imp.finding}</p>
                {imp.fix && (
                  <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                    <span className="text-accent">Fix → </span>
                    {imp.fix}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-[15px] leading-relaxed text-text-muted">
          Nothing to flag — this query already looks clean. ✨
        </p>
      )}

      {optimizedQuery && (
        <div className="overflow-hidden rounded-xl border border-accent-soft/30 bg-bg-soft">
          <div className="flex items-center justify-between border-b border-border-soft px-4 py-2.5">
            <span className="font-mono text-xs text-text-faint">suggested-rewrite.sql</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copy}
                className="rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-text-muted transition-colors hover:bg-panel-hover hover:text-text"
              >
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                type="button"
                onClick={() => onUseQuery(optimizedQuery)}
                className="rounded-lg bg-accent px-3 py-1 text-[11px] font-semibold text-[#070a14] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                Use this query
              </button>
            </div>
          </div>
          <pre className="max-h-72 overflow-auto px-4 py-3.5">
            <code className="font-mono text-[13px] leading-relaxed text-text">
              {optimizedQuery}
            </code>
          </pre>
        </div>
      )}
    </div>
  );
}
