"use client";

import { appConfig } from "@/app.config";

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  onSubmit?: () => void;
}

const MAX_CHARS = appConfig.maxQueryChars;

export function SqlEditor({ value, onChange, disabled, onSubmit }: SqlEditorProps) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onSubmit?.();
    }
  }

  const used = value.length;
  const ratio = used / MAX_CHARS;
  const danger = ratio >= 0.9;

  return (
    <div className="group relative rounded-2xl border border-border bg-panel shadow-2xl shadow-black/40 transition-colors focus-within:border-accent-soft">
      <div className="flex items-center gap-2 border-b border-border-soft px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f56]/70" />
        <span className="h-3 w-3 rounded-full bg-[#ffbd2e]/70" />
        <span className="h-3 w-3 rounded-full bg-[#27c93f]/70" />
        <span className="ml-2 font-mono text-xs text-text-faint">query.sql</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX_CHARS))}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        spellCheck={false}
        maxLength={MAX_CHARS}
        placeholder="Paste your SQL query here…"
        rows={12}
        className="block w-full resize-y bg-transparent px-5 py-4 pb-9 font-mono text-sm leading-relaxed text-text placeholder:text-text-faint focus:outline-none disabled:opacity-60"
      />
      <div className="pointer-events-none absolute bottom-3 left-5 font-mono text-[11px] tabular-nums">
        <span className={danger ? "text-rose-400" : "text-text-faint"}>
          {used.toLocaleString()}
        </span>
        <span className="text-text-faint"> / {MAX_CHARS.toLocaleString()}</span>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-4 font-mono text-[11px] text-text-faint">
        ⌘/Ctrl + Enter
      </div>
    </div>
  );
}
