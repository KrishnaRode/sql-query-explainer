"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExecutionStep } from "@/lib/types";

interface ExecutionComicProps {
  steps: ExecutionStep[];
}

const STEP_MS = 1100;

export function ExecutionComic({ steps }: ExecutionComicProps) {
  // -1 = not started; advances to steps.length (all revealed) during play.
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  }, []);

  const play = useCallback(() => {
    stop();
    setActive(0);
    setPlaying(true);
    timer.current = setInterval(() => {
      setActive((prev) => {
        if (prev >= steps.length - 1) {
          if (timer.current) clearInterval(timer.current);
          timer.current = null;
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, STEP_MS);
  }, [steps.length, stop]);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActive(steps.length - 1);
    } else {
      play();
    }
    return stop;
    // run once per explanation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-xs text-text-faint">
          Watch the rows travel through each stage, panel by panel.
        </p>
        <button
          type="button"
          onClick={play}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-panel px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:bg-panel-hover hover:text-text"
        >
          <span className="text-accent">{playing ? "▶" : "↻"}</span>
          {playing ? "Playing…" : "Replay"}
        </button>
      </div>

      <div className="flex flex-wrap items-stretch gap-3">
        {steps.map((step, i) => {
          const revealed = i <= active;
          const isActive = i === active && playing;
          return (
            <div key={i} className="flex items-center gap-3">
              <ComicPanel
                index={i}
                step={step}
                revealed={revealed}
                isActive={isActive}
              />
              {i < steps.length - 1 && (
                <span
                  className={`select-none text-xl font-black transition-colors duration-300 ${
                    i < active ? "text-accent" : "text-border"
                  }`}
                  aria-hidden="true"
                >
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ComicPanel({
  index,
  step,
  revealed,
  isActive,
}: {
  index: number;
  step: ExecutionStep;
  revealed: boolean;
  isActive: boolean;
}) {
  const tilt = index % 2 === 0 ? "-1.2deg" : "1.2deg";
  const caption = step.rowEffect || step.summary;

  return (
    <figure
      style={{ rotate: revealed ? tilt : "0deg" }}
      className={`comic-halftone relative flex w-[180px] flex-col rounded-xl border-2 bg-bg-soft p-3 transition-all duration-500 ${
        revealed
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-2 scale-95 opacity-0"
      } ${
        isActive
          ? "border-accent shadow-[0_0_24px_-4px_var(--color-accent-soft)]"
          : "border-border"
      }`}
    >
      <span className="absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-accent bg-bg text-xs font-black text-accent">
        {index + 1}
      </span>
      <figcaption className="mt-1 font-mono text-[13px] font-bold uppercase tracking-tight text-text">
        {step.clause}
      </figcaption>
      <p className="mt-2 line-clamp-4 text-[12px] leading-snug text-text-muted">
        {caption}
      </p>
    </figure>
  );
}
