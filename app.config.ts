/**
 * ─────────────────────────────────────────────────────────────
 *  PRODUCT IDENTITY  —  branding & model config
 * ─────────────────────────────────────────────────────────────
 *  Single source of truth for the product name, tagline, and model.
 */
export const appConfig = {
  /** Product name shown in the hero + browser tab. */
  name: "SQL Query Explainer",

  /** One-line value proposition under the title. */
  tagline: "Understand any SQL query using free local AI.",

  /** Longer description for <meta> tags + README. */
  description:
    "A minimalistic AI-powered web app that explains SQL queries in plain English using Ollama running locally on your machine.",

  /** The Ollama model pulled + used by default. */
  defaultModel: "qwen2.5-coder",

  /** Max characters accepted in the SQL editor. */
  maxQueryChars: 5000,

  /** Series branding. */
  series: "Free AI. Real Problems. Every Sunday.",

  /** Credited builder, shown in the corner badge + footer. */
  developer: "Krishna Rode",

  /** Public repo URL (update per project). */
  repoUrl: "https://github.com/KrishnaRode/sql-query-explainer",
} as const;

export type AppConfig = typeof appConfig;
