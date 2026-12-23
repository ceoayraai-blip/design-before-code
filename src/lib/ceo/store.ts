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

export type State = {
  bossName: string;
  /** Who the Boss is working with in AYRA's panel: "ayra" or an agent's id. */
  talkTo: string;
  systemOn: boolean;
  keyOn: boolean;
  brainOn: boolean;
  chat: ChatLine[];
  seenAt: string;
  tabs: string[];
  prefs: {
    side: "left" | "right";
    ayraOpen: boolean;
    sound: boolean;
    volume: number;
    voice: boolean;
    motion: boolean;
  };
};

export const initialState = (): State => ({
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
