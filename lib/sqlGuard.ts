/**
 * ─────────────────────────────────────────────────────────────
 *  INPUT GUARD  —  high-level "is this even SQL?" sniff test
 * ─────────────────────────────────────────────────────────────
 *  Runs in the browser BEFORE we bother the model. The bias is
 *  intentional: only block when there is *no* SQL signal at all,
 *  so we never reject a real (if messy) query. Among the rejects
 *  we separate "this is code from another language" from "this is
 *  just prose", so the UI can fire the right witty alert.
 */

export type InputKind = "sql" | "code" | "prose";

// Core SQL verbs / clauses. One hit anywhere = we treat it as SQL.
const SQL_SIGNAL =
  /\b(SELECT|INSERT|UPDATE|DELETE|MERGE|UPSERT|CREATE|ALTER|DROP|TRUNCATE|REPLACE|WITH|EXPLAIN|DESCRIBE|GRANT|REVOKE|FROM|WHERE|JOIN|GROUP\s+BY|ORDER\s+BY|HAVING|VALUES|INTO|UNION|TABLE|DATABASE|SCHEMA)\b/i;

// Tokens that strongly imply "program in some other language".
const CODE_SIGNAL =
  /(\bfunction\b|\bdef\b|\bclass\b|\bpublic\b|\bprivate\b|\bstatic\b|\bvoid\b|\bconst\b|\blet\b|\bvar\b|\bimport\b|\bfrom\b\s+['"]|\brequire\b|\breturn\b|\bprint\b|console\.\w+|System\.out|=>|::|#include|<\?php|\bfn\b|\bpackage\b|\b(if|for|while|switch)\s*\(|[{};]\s*$|^\s*#|<\/?[a-z][\s\S]*>)/im;

export function classifyInput(raw: string): InputKind {
  const text = raw.trim();
  if (!text) return "prose";

  if (SQL_SIGNAL.test(text)) return "sql";
  if (CODE_SIGNAL.test(text)) return "code";
  return "prose";
}
