import type { Level } from "./page";

/** Stand-in records shown until the real logic is connected. Every screen reads from here or from pages/. */
export const AGENTS = [
  { id: "nova", name: "Nova", role: "Sales", on: true },
  { id: "ledger", name: "Ledger", role: "Finance", on: true },
  { id: "orbit", name: "Orbit", role: "Operations", on: true },
  { id: "pixel", name: "Pixel", role: "Design", on: true },
  { id: "forge", name: "Forge", role: "Development", on: true },
  { id: "halo", name: "Halo", role: "Customer support", on: true },
  { id: "scout", name: "Scout", role: "Research", on: false },
];

export type CeoEvent = { id: string; text: string; actor: string; when: string; level: Level };

export const EVENTS: CeoEvent[] = [
  { id: "e1", text: "Forge finished the build for the client portal", actor: "Forge", when: "Today, 2:40 PM", level: "good" },
  { id: "e2", text: "Decision needed: move the launch to Monday", actor: "AYRA", when: "Today, 1:15 PM", level: "warn" },
  { id: "e3", text: "Weekly review meeting scheduled for 4:00 PM", actor: "Orbit", when: "Today, 11:05 AM", level: "info" },
  { id: "e4", text: "Halo could not reach the mail service, retried once", actor: "Halo", when: "Today, 9:48 AM", level: "critical" },
  { id: "e5", text: "Nova handed the proposal draft to Pixel", actor: "Nova", when: "Yesterday, 6:20 PM", level: "info" },
  { id: "e6", text: "Nightly backup completed", actor: "System", when: "Yesterday, 2:00 AM", level: "good" },
];

export const OPEN_TASKS: [string, string][] = [
  ["Prepare the weekly plan", "Orbit, today"],
  ["Design the pricing page", "Pixel, tomorrow"],
  ["Fix sign-in on the client portal", "Forge, today"],
  ["Reply to 12 support requests", "Halo, today"],
  ["Summarise competitor pricing", "Scout, Friday"],
];
