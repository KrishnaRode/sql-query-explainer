"use client";

import type { ErrorCode } from "@/lib/types";

interface ErrorMessageProps {
  code: ErrorCode;
  message: string;
  onRetry?: () => void;
}

const HINTS: Partial<Record<ErrorCode, string>> = {
  OLLAMA_OFFLINE: "Open a terminal and run `ollama serve`, then try again.",
  MODEL_MISSING: "Install the model, then try again.",
  TIMEOUT: "Try a shorter query, or switch to a smaller/faster model.",
  BAD_AI_RESPONSE: "The model returned something unexpected — retrying usually fixes it.",
};

export function ErrorMessage({ code, message, onRetry }: ErrorMessageProps) {
  const hint = HINTS[code];

  return (
    <div className="animate-rise rounded-2xl border border-red-500/25 bg-red-500/[0.06] p-6">
      <div className="flex items-start gap-3">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          className="mt-0.5 shrink-0 text-red-400"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 7.5v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="16" r="1" fill="currentColor" />
        </svg>
        <div className="flex-1">
          <p className="text-sm font-medium text-red-200">{message}</p>
          {hint && <p className="mt-1.5 text-sm text-text-muted">{hint}</p>}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 rounded-lg border border-border bg-panel px-4 py-2 text-xs font-medium text-text transition-colors hover:bg-panel-hover"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
