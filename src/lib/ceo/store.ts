import { useCallback } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

/**
 * The only place the panel reads or writes saved data. For now that is view
 * settings and the chat, kept in this browser; swap the persistence here.
 */
export type ChatLine = {
  id: string;
  who: "boss" | "ayra";
  text: string;
  at: string;
  view?: string;
  /** Who the Boss was working with; missing means AYRA. */
  with?: string;
};

export type DeskTask = {
  id: string;
  title: string;
  /** The day it is due, as yyyy-mm-dd. */
  day: string;
  time: string;
  repeat: "none" | "daily" | "weekly" | "monthly";
  paused: boolean;
};

/** What one agent's sidebar keeps: its mode, logins, rules, tasks and activity log. */
export type Desk = {
  mode: "auto" | "manual";
  running: boolean;
  connected: string[];
  logins: { id: string; site: string; user: string; auto: boolean }[];
  ai: string;
  rules: string[];
  tasks: DeskTask[];
  log: { id: string; text: string; at: string }[];
};

export const emptyDesk = (): Desk => ({
  mode: "auto",
  running: false,
  connected: [],
  logins: [],
  ai: "Cloud",
  rules: [],
  tasks: [],
  log: [],
});

/** The status dot: lime while working on its own, grey when manual or switched off, mint when ready. */
export function deskStatus(desk: Pick<Desk, "mode" | "running">, on = true) {
  if (!on || desk.mode === "manual") return "paused" as const;
  return desk.running ? ("working" as const) : ("ready" as const);
}

export type State = {
  /** One desk per agent sidebar, by agent id. */
  desks: Record<string, Desk>;
  bossName: string;
  /** Who the Boss is working with in AYRA's panel: "ayra" or an agent's id. */
  talkTo: string;
  systemOn: boolean;
  keyOn: boolean;
  brainOn: boolean;
  chat: ChatLine[];
  seenAt: string;
  /** AYRA's last written summary of her recent work, shown on the dashboard. */
  summary?: { text: string; at: string };
  tabs: string[];
  prefs: {
    side: "left" | "right";
    ayraOpen: boolean;
    sound: boolean;
    volume: number;
    voice: boolean;
    motion: boolean;
    /** Milliseconds AYRA's lips run ahead of her voice; negative holds them back. */
    lipShift?: number;
  };
};

export const initialState = (): State => ({
  desks: {},
  bossName: "Boss",
  talkTo: "ayra",
  systemOn: true,
  keyOn: true,
  brainOn: true,
  chat: [],
  seenAt: "",
  tabs: ["overview"],
  prefs: { side: "left", ayraOpen: true, sound: false, volume: 40, voice: true, motion: true },
});

type Actions = {
  quiet: (fn: (s: State) => void) => void;
  reset: () => void;
};

export const useCeo = create<State & Actions>()(
  persist(
    immer((set) => ({
      ...initialState(),
      quiet: (fn) =>
        set((s) => {
          fn(s);
        }),
      reset: () => set(initialState()),
    })),
    { name: "ayra-ceo-panel", version: 1, skipHydration: true },
  ),
);

const NO_DESK = emptyDesk();

/** One agent's desk, with `edit` to change it and `note` to add a line to its activity log. */
export function useDesk(id: string) {
  const desk = useCeo((s) => s.desks[id]) ?? NO_DESK;
  const quiet = useCeo((s) => s.quiet);
  const edit = useCallback(
    (fn: (d: Desk) => void, line?: string) =>
      quiet((s) => {
        const d = (s.desks[id] ??= emptyDesk());
        fn(d);
        if (line) {
          d.log.push({ id: crypto.randomUUID(), text: line, at: new Date().toISOString() });
          d.log = d.log.slice(-100);
        }
      }),
    [id, quiet],
  );
  const note = useCallback((line: string) => edit(() => undefined, line), [edit]);
  return { desk, edit, note };
}
