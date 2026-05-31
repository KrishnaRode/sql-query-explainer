"use client";

import { useEffect } from "react";
import type { InputKind } from "@/lib/sqlGuard";

interface NonSqlAlertProps {
  kind: Exclude<InputKind, "sql">;
  onClose: () => void;
}

const COPY: Record<
  Exclude<InputKind, "sql">,
  { emoji: string; title: string; body: string; button: string }
> = {
  prose: {
    emoji: "🧐",
    title: "That's a lovely paragraph… but it isn't SQL.",
    body: "I read it twice and found zero SELECTs, zero FROMs, and a suspicious amount of plain human language. I explain SQL queries — paste one of those and I'm all yours.",
    button: "Oops, my bad",
  },
  code: {
    emoji: "👀",
    title: "Nice code! Wrong window, though.",
    body: "That looks like a program from some other language — and it's probably great — but I only speak SQL. Feed me a query (SELECT, INSERT, CREATE…) and watch me go.",
    button: "Got it — SQL only",
  },
};

export function NonSqlAlert({ kind, onClose }: NonSqlAlertProps) {
  const { emoji, title, body, button } = COPY[kind];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-rise relative w-full max-w-md rounded-2xl border border-border bg-panel p-7 text-center shadow-2xl shadow-black/50">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-bg-soft text-3xl">
          {emoji}
        </div>
        <h2 className="text-lg font-semibold tracking-tight text-text">
          {title}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-text-muted">
          {body}
        </p>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="mt-6 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-[#070a14] transition-all hover:brightness-110 active:scale-[0.98]"
        >
          {button}
        </button>
      </div>
    </div>
  );
}
