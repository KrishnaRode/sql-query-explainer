import type { ExecutionStep } from "@/lib/types";

interface ExecutionStepsProps {
  steps: ExecutionStep[];
}

export function ExecutionSteps({ steps }: ExecutionStepsProps) {
  return (
    <div>
      <p className="mb-4 text-xs font-medium text-accent">
        ▸ Execution starts here — follow the data down to the final result.
      </p>

      <ol className="relative space-y-5 border-l border-border-soft pl-6">
        {steps.map((step, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border border-accent-soft/40 bg-bg text-[11px] font-semibold text-accent">
              {i + 1}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <code className="rounded-md bg-bg-soft px-2 py-0.5 font-mono text-[13px] font-semibold text-text">
                {step.clause}
              </code>
              {step.rowEffect && (
                <span className="rounded-full border border-border-soft bg-panel-hover px-2.5 py-0.5 text-[11px] text-text-faint">
                  {step.rowEffect}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-text-muted">
              {step.summary}
            </p>
          </li>
        ))}

        <li className="relative">
          <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full border border-emerald-400/40 bg-bg text-[11px] text-emerald-300">
            ✓
          </span>
          <p className="text-sm font-medium text-emerald-300">Final result returned.</p>
        </li>
      </ol>
    </div>
  );
}
