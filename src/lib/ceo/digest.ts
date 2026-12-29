import { z } from "zod";

import { AGENTS, EVENTS, OPEN_TASKS } from "./examples";
import type { State } from "./store";

const line = z.string().max(400);

/** What the dashboard sends to be summarised: short, recent, and capped so one request stays small. */
export const digestSchema = z.object({
  boss: z.string().max(40),
  conversations: z.array(line).max(40),
  tasks: z.array(line).max(40),
  activity: z.array(line).max(40),
});
export type Digest = z.infer<typeof digestSchema>;

const cut = (s: string) => (s.length > 380 ? `${s.slice(0, 380)}…` : s);
const who = (id: string) =>
  id === "ayra" ? "AYRA" : (AGENTS.find((a) => a.id === id)?.name ?? id);

/** Gathers AYRA's recent tasks, conversations and activity from what the panel holds. */
export function collect(s: Pick<State, "bossName" | "chat" | "desks">): Digest {
  const desks = Object.entries(s.desks);
  const logged = desks
    .flatMap(([id, d]) => d.log.map((l) => ({ at: l.at, text: `${l.at}: ${who(id)}: ${l.text}` })))
    .sort((a, b) => a.at.localeCompare(b.at))
    .slice(-25)
    .map((l) => l.text);
  return {
    boss: s.bossName.slice(0, 40),
    conversations: s.chat
      .slice(-30)
      .map((c) => cut(`${c.at}: ${c.who === "boss" ? "Boss" : who(c.with ?? "ayra")}: ${c.text}`)),
    tasks: [
      ...desks.flatMap(([id, d]) =>
        d.tasks.map((t) =>
          cut(
            `${t.title} (${who(id)}, due ${t.day}${t.time ? ` ${t.time}` : ""}${t.repeat === "none" ? "" : `, repeats ${t.repeat}`}${t.paused ? ", paused" : ""})`,
          ),
        ),
      ),
      ...OPEN_TASKS.map(([title, detail]) => `${title} (${detail})`),
    ].slice(0, 40),
    activity: [
      ...EVENTS.map((e) => `${e.when}: ${e.actor}: ${e.text} [${e.level}]`),
      ...logged.map(cut),
    ].slice(0, 40),
  };
}
