"use client";

import { useEffect, useRef, useState } from "react";

const STAGES = [
  "Parsing your SQL",
  "Mapping table relationships",
  "Tracing the execution order",
  "Hunting for optimizations",
  "Writing the plain-English story",
  "Sketching the comic panels",
];

const FLAVOR = [
  "Reading every clause…",
  "Following the data from table to result…",
  "Working out which step runs first…",
  "Checking for sneaky performance traps…",
  "Turning SQL into something human…",
  "Running 100% locally — zero cloud, worth the wait.",
];

const STAGE_SECONDS = 7;

export function LoadingState() {
  const start = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [flavor, setFlavor] = useState(0);

  useEffect(() => {
    const tick = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start.current) / 1000));
    }, 250);
    const spin = setInterval(() => {
      setFlavor((f) => (f + 1) % FLAVOR.length);
    }, 2600);
    return () => {
      clearInterval(tick);
      clearInterval(spin);
    };
  }, []);

  const currentStage = Math.min(
    Math.floor(elapsed / STAGE_SECONDS),
    STAGES.length - 1,
  );
  // Eases toward ~95% and never "completes" until the real result lands.
  const progress = Math.round((1 - Math.exp(-elapsed / 22)) * 95);

  return (
    <div className="animate-rise rounded-2xl border border-border bg-panel p-7">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-border border-t-accent" />
          <p className="text-sm font-medium text-text">Thinking it through, locally…</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-text-faint">
          {elapsed}s
        </span>
      </div>

      <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-panel-hover">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="mt-6 space-y-2.5">
        {STAGES.map((stage, i) => {
          const done = i < currentStage;
          const active = i === currentStage;
          return (
            <li key={stage} className="flex items-center gap-3 text-sm">
              <StageIcon done={done} active={active} />
              <span
                className={
                  done
                    ? "text-text-muted line-through decoration-border"
                    : active
                      ? "text-text"
                      : "text-text-faint"
                }
              >
                {stage}
              </span>
            </li>
          );
        })}
      </ul>

      <p
        key={flavor}
        className="animate-rise mt-6 text-sm text-text-muted"
        aria-live="polite"
      >
        {FLAVOR[flavor]}
      </p>

      {elapsed >= 25 && (
        <p className="mt-2 text-xs text-text-faint">
          Local models think hard on the first run — hang tight, this can take a couple of minutes.
        </p>
      )}
    </div>
  );
}

function StageIcon({ done, active }: { done: boolean; active: boolean }) {
  if (done) {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft/25 text-[11px] text-accent">
        ✓
      </span>
    );
  }
  if (active) {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">
        <span
          className="h-2.5 w-2.5 rounded-full bg-accent"
          style={{ animation: "pulse-soft 1.1s ease-in-out infinite" }}
        />
      </span>
    );
  }
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
      <span className="h-2 w-2 rounded-full border border-border" />
    </span>
  );
}
