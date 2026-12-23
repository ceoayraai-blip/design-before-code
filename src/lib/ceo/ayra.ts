import { MODULES } from "./modules";

export type Answer = { reply: string; view?: string };

/** What AYRA says on the overview and when asked for a briefing. Example figures for now. */
export const BRIEFING =
  "Six agents are on and four tasks are running. Three decisions wait for you, and the next meeting is the weekly review at 4:00 PM.";

/**
 * AYRA's set commands for now: she opens a module by name and gives the briefing.
 * Anything else she says she cannot do yet, rather than inventing an answer.
 */
export function answer(input: string): Answer {
  const text = input.toLowerCase();
  if (/\bbrief|summary|status\b/.test(text)) return { reply: BRIEFING, view: "overview" };
  const hit = [...MODULES]
    .sort((a, b) => b.name.length - a.name.length)
    .find(
      (m) =>
        text.includes(m.name.toLowerCase().replace("↔", "").replace(/\s+/g, " ")) ||
        new RegExp(`\\b${m.short.toLowerCase()}\\b`).test(text) ||
        new RegExp(`\\b${m.id}\\b`).test(text),
    );
  if (hit) return { reply: `Opening ${hit.name}.`, view: hit.id };
  return {
    reply:
      "I can open any of my 45 modules for you, or brief you. Everything else starts when my working logic is connected.",
  };
}
