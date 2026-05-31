"use client";

interface ExplainButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export function ExplainButton({ onClick, loading, disabled }: ExplainButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="relative inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-[#070a14] shadow-lg shadow-accent-soft/30 transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
    >
      {loading ? (
        <>
          <Spinner />
          Explaining…
        </>
      ) : (
        <>
          <SparkIcon />
          Explain SQL
        </>
      )}
    </button>
  );
}

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#070a14]/30 border-t-[#070a14]" />
  );
}

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l1.8 5.4L19 9.2l-5.2 1.8L12 16l-1.8-5L5 9.2l5.2-1.8L12 2z" />
    </svg>
  );
}
