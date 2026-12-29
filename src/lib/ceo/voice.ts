import { create } from "zustand";

import { answer } from "./ayra";
import { nowIso, uid } from "./fmt";
import { play } from "./sound";
import { useCeo } from "./store";

export type Mouth = "closed" | "oh" | "ah";
type AyraState = {
  mode: "idle" | "listening" | "thinking" | "speaking";
  mouth: Mouth;
  /** How far her lips are open, 0 (closed) to 1. */
  open: number;
  /** Counts the words she has started to say, so her head can move on each one. */
  beat: number;
  heard: string;
  problem: string;
};

export const useAyra = create<AyraState>()(() => ({
  mode: "idle",
  mouth: "closed",
  open: 0,
  beat: 0,
  heard: "",
  problem: "",
}));

/** The part of the browser's speech recognition this app uses; TypeScript ships no types for it. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

let recognition: Recognition | null = null;
let ticker = 0;
let thinking = 0;
let turn = 0;

const LETTER = /\p{L}/u;
const isLetter = (ch: string) => LETTER.test(ch);

/** How one letter shapes her lips: which mouth, and how far open (0 to 1). */
function viseme(text: string, pos: number): { mouth: Mouth; open: number } {
  const ch = text.charAt(pos).toLowerCase();
  // An apostrophe is not a sound: "don't" keeps moving into the "t".
  if ((ch === "'" || ch === "’") && isLetter(text.charAt(pos + 1))) return viseme(text, pos + 1);
  // Between two words of one phrase the lips relax but do not shut, as in running speech.
  if (ch === " " && isLetter(text.charAt(pos - 1)) && /[\p{L}\p{N}]/u.test(text.charAt(pos + 1))) {
    const next = /[aeiouw]/i.exec(text.slice(pos + 1, pos + 4))?.[0].toLowerCase();
    return { mouth: next === "o" || next === "u" || next === "w" ? "oh" : "ah", open: 0.1 };
  }
  if (!ch || /[^a-z0-9]/.test(ch) || /[bmp]/.test(ch)) return { mouth: "closed", open: 0 };
  if (ch === "a") return { mouth: "ah", open: 1 };
  if (ch === "o") return { mouth: "oh", open: 1 };
  if (ch === "u" || ch === "w") return { mouth: "oh", open: 0.7 };
  if (ch === "i" || ch === "y") return { mouth: "ah", open: 0.45 };
  if (ch === "e") {
    // A final "e" is mostly silent ("make", "done").
    const silent =
      pos > 1 && !/[a-z]/i.test(text.charAt(pos + 1)) && /[a-z]/i.test(text.charAt(pos - 1));
    return { mouth: "ah", open: silent ? 0.2 : 0.65 };
  }
  if (/[fv]/.test(ch)) return { mouth: "ah", open: 0.12 };
  // Any other consonant leans towards the vowel that follows it, lips only part open.
  const next = /[aeiouw]/i.exec(text.slice(pos + 1, pos + 3))?.[0].toLowerCase();
  return { mouth: next === "o" || next === "u" || next === "w" ? "oh" : "ah", open: 0.3 };
}

/**
 * How long a character takes to say, counted in letters: a voice runs words together, takes a
 * breath at a comma and a longer one at a full stop, and reads a digit out as a whole word.
 */
export function cost(ch: string): number {
  if (isLetter(ch)) return 1;
  if (/\d/.test(ch)) return 3;
  if (/\s/.test(ch)) return 0.6;
  if (/[,;:]/.test(ch)) return 3.5;
  if (/[.?!]/.test(ch)) return 6;
  if (ch === "'" || ch === "’") return 0;
  return 0.5;
}

/** Lips are drawn a touch before the sound, as real lips shape a sound before it is heard. */
const LEAD_MS = 60;

export function hush() {
  window.clearInterval(ticker);
  window.clearTimeout(thinking);
  turn += 1;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  useAyra.setState({ mode: "idle", mouth: "closed", open: 0 });
}

/** Moves AYRA's lips through the text, and speaks it aloud when her voice is on. */
export function speak(text: string) {
  hush();
  let anchor = { pos: 0, at: performance.now() };
  let aloud = false;
  // Her lips wait for the voice to start, then follow it word by word.
  let started = true;
  let wordEnd = Infinity;
  // No two words open the same amount, so her talk never looks like a loop.
  let weight = 1;
  let lastWord = -1;
  // Letters a second; corrected as the voice shows its real pace.
  let rate = 15;
  const done = () => {
    window.clearInterval(ticker);
    useAyra.setState({ mode: "idle", mouth: "closed", open: 0 });
  };
  useAyra.setState({ mode: "speaking" });
  if (useCeo.getState().prefs.voice && "speechSynthesis" in window) {
    const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
    const voice =
      voices.find((v) => /female|samantha|zira|heera|aria|jenny|neerja/i.test(v.name)) ??
      voices.find((v) => v.lang === "en-IN") ??
      voices[0];
    if (voice) {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.pitch = 1.08;
      u.onstart = () => {
        started = true;
        anchor = { pos: 0, at: performance.now() };
      };
      u.onboundary = (e) => {
        // Sentence marks carry no word; only words move her lips.
        if (e.name && e.name !== "word") return;
        const at = performance.now();
        started = true;
        // The voice's real pace, learnt only from words said in one breath: a pause is not pace.
        const said = text.slice(anchor.pos, e.charIndex);
        if (e.charIndex > anchor.pos && at - anchor.at > 60 && !/[,;:.?!\d]/.test(said)) {
          let units = 0;
          for (const ch of said) units += cost(ch);
          const heard = (units / (at - anchor.at)) * 1000;
          rate = Math.max(9, Math.min(22, rate * 0.6 + heard * 0.4));
        }
        anchor = { pos: e.charIndex, at };
        // Lips never run ahead of the word being spoken.
        const gap = text.slice(e.charIndex).search(/[^\p{L}\p{N}'’]/u);
        wordEnd = gap < 0 ? text.length : e.charIndex + gap;
      };
      u.onend = done;
      u.onerror = () => {
        if (aloud) done();
      };
      aloud = true;
      started = false;
      window.speechSynthesis.speak(u);
      // A browser that never reports the start still gets moving lips.
      window.setTimeout(() => {
        if (!started && ticker === mine) {
          started = true;
          anchor = { pos: 0, at: performance.now() };
        }
      }, 700);
    }
  }
  const mine = (ticker = window.setInterval(() => {
    if (!started) return;
    const clock = performance.now();
    // Walk on from the last word the voice reported, at its pace, pauses included.
    const lead = LEAD_MS + (useCeo.getState().prefs.lipShift ?? 0);
    let budget = (Math.max(0, clock - anchor.at + lead) / 1000) * rate;
    let pos = anchor.pos;
    while (pos < text.length && budget >= cost(text.charAt(pos))) {
      budget -= cost(text.charAt(pos));
      pos += 1;
    }
    if (!aloud && pos >= text.length) {
      done();
      return;
    }
    // The voice is still on a word her lips have finished (a number read out in full, or a
    // browser that reports no words): they keep moving until the voice moves on or ends.
    const word = wordEnd === Infinity ? "" : text.slice(anchor.pos, wordEnd);
    const digits = word.replace(/\D/g, "").length;
    const still =
      aloud &&
      (wordEnd === Infinity
        ? pos >= text.length
        : pos >= wordEnd && digits > 0 && clock - anchor.at < digits * 650);
    if (aloud) pos = Math.min(pos, wordEnd);
    const v = still
      ? { mouth: "ah" as Mouth, open: 0.25 + 0.45 * Math.abs(Math.sin(clock / 110)) }
      : viseme(text, pos);
    // Each new word gets its own weight and a small beat of her head.
    let from = pos;
    while (from > 0 && /[\p{L}\p{N}'’]/u.test(text.charAt(from - 1))) from -= 1;
    const fresh = v.open > 0 && from !== lastWord && /[\p{L}\p{N}]/u.test(text.charAt(pos));
    if (fresh) {
      lastWord = from;
      weight = 0.75 + Math.random() * 0.25;
    }
    const open = Math.round(v.open * weight * 20) / 20;
    const now = useAyra.getState();
    if (!fresh && now.mouth === v.mouth && now.open === open) return;
    useAyra.setState(
      fresh ? { mouth: v.mouth, open, beat: now.beat + 1 } : { mouth: v.mouth, open },
    );
  }, 30));
  // If the voice never finishes (a stuck browser), she still stops.
  if (aloud) {
    const limit = (text.length / 8) * 1000 + 4000;
    window.setTimeout(() => ticker === mine && done(), limit);
  }
}

/** One sentence from the Boss: AYRA carries it out, replies, and may point at a page. */
export function tellAyra(text: string, open?: (view: string) => void, as?: string) {
  const said = text.trim();
  if (!said) return;
  hush();
  const partner = as ?? "ayra";
  const mine = turn;
  const add = (who: "boss" | "ayra", line: string, view?: string) =>
    useCeo.getState().quiet((s) => {
      s.chat.push({
        id: uid(),
        who,
        text: line,
        at: nowIso(),
        with: partner,
        ...(view ? { view } : {}),
      });
      s.chat = s.chat.slice(-200);
    });
  add("boss", said);
  useAyra.setState({ mode: "thinking", heard: "", problem: "" });
  thinking = window.setTimeout(() => {
    const { reply, view } = answer(said);
    add("ayra", reply, view);
    // The Boss moved on while she worked: keep the reply, but don't talk over him.
    if (mine !== turn) return;
    play("good");
    speak(reply);
    if (view) open?.(view);
  }, 420);
}

export function stopListening() {
  recognition?.stop();
}

/** Listens once and hands over what was said. */
export function hear(done: (text: string) => void) {
  const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
  const Ctor = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
  hush();
  if (!Ctor) {
    useAyra.setState({
      problem: "This browser can't listen. Try Chrome or Edge, or type instead.",
    });
    return;
  }
  let finalText = "";
  let failed = false;
  recognition?.abort();
  const r = new Ctor();
  recognition = r;
  r.lang = "en-IN";
  r.interimResults = true;
  r.onresult = (e) => {
    finalText = Array.from(e.results)
      .map((x) => x[0]?.transcript ?? "")
      .join(" ");
    useAyra.setState({ heard: finalText });
  };
  r.onerror = (e) => {
    failed = true;
    const blocked = e.error === "not-allowed" || e.error === "service-not-allowed";
    useAyra.setState({
      problem: blocked
        ? "The microphone is blocked. Allow it in your browser, or open the panel in its own tab."
        : e.error === "no-speech"
          ? "I didn't hear anything. Tap the microphone and try again."
          : "I couldn't listen just now. Try again, or type instead.",
    });
  };
  r.onend = () => {
    if (recognition === r) recognition = null;
    useAyra.setState({ mode: "idle", heard: "" });
    if (!failed && finalText) done(finalText);
  };
  useAyra.setState({ mode: "listening", heard: "", problem: "" });
  try {
    r.start();
  } catch {
    useAyra.setState({
      mode: "idle",
      problem: "I couldn't start listening. Try again, or type instead.",
    });
  }
}

export function listen(open?: (view: string) => void, as?: string) {
  hear((text) => tellAyra(text, open, as));
}
