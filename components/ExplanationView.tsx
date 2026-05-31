"use client";

import { ExecutionComic } from "@/components/ExecutionComic";
import { ExecutionSteps } from "@/components/ExecutionSteps";
import { ImprovementsView } from "@/components/ImprovementsView";
import type { Complexity, SqlExplanation } from "@/lib/types";

interface ExplanationViewProps {
  explanation: SqlExplanation;
  onUseQuery: (sql: string) => void;
}

export function ExplanationView({ explanation, onUseQuery }: ExplanationViewProps) {
  const {
    executiveSummary,
    executionSteps,
    whatThisQueryIsDoing,
    businessInterpretation,
    interestingObservations,
    improvements,
    optimizedQuery,
    complexity,
  } = explanation;

  return (
    <article className="animate-rise space-y-8 rounded-2xl border border-border bg-panel p-7 sm:p-9">
      <header className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight text-text">
          AI Explanation
        </h2>
        <ComplexityBadge level={complexity} />
      </header>

      {executiveSummary && (
        <Section title="Executive Summary">
          <p className="text-[15px] leading-relaxed text-text">
            {executiveSummary}
          </p>
        </Section>
      )}

      {executionSteps.length > 0 && (
        <Section title="Step-by-Step Execution">
          <ExecutionSteps steps={executionSteps} />
        </Section>
      )}

      {executionSteps.length > 0 && (
        <Section title="Execution, Frame by Frame">
          <ExecutionComic steps={executionSteps} />
        </Section>
      )}

      {whatThisQueryIsDoing.length > 0 && (
        <Section title="What This Query Is Doing">
          <ol className="space-y-3">
            {whatThisQueryIsDoing.map((step, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-text-muted">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft/25 font-mono text-[11px] text-accent">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {businessInterpretation && (
        <Section title="Business Interpretation">
          <p className="rounded-xl border border-border-soft bg-bg-soft p-4 text-[15px] leading-relaxed text-text-muted">
            {businessInterpretation}
          </p>
        </Section>
      )}

      {interestingObservations.length > 0 && (
        <Section title="Interesting Observations">
          <ul className="space-y-2.5">
            {interestingObservations.map((note, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-text-muted">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(improvements.length > 0 || optimizedQuery) && (
        <Section title="Improvements & Fixes">
          <ImprovementsView
            improvements={improvements}
            optimizedQuery={optimizedQuery}
            onUseQuery={onUseQuery}
          />
        </Section>
      )}
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-text-faint">
        {title}
      </h3>
      {children}
    </section>
  );
}

function ComplexityBadge({ level }: { level: Complexity }) {
  const styles: Record<Complexity, string> = {
    Easy: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    Moderate: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    Advanced: "border-rose-400/25 bg-rose-400/10 text-rose-300",
  };
  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-medium ${styles[level]}`}
    >
      {level}
    </span>
  );
}
