import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import eyesClosed from "@/assets/ayra-eyes-closed.webp.asset.json";
import listening from "@/assets/ayra-listening.webp.asset.json";
import mouthAh from "@/assets/ayra-mouth-ah.webp.asset.json";
import mouthOh from "@/assets/ayra-mouth-oh.webp.asset.json";
import portrait from "@/assets/ayra-portrait.webp.asset.json";
import smileArt from "@/assets/ayra-smile.webp.asset.json";
import { useCeo } from "@/lib/ceo/store";
import { useAyra } from "@/lib/ceo/voice";
import { cn } from "@/lib/utils";

// Where each expression sits on the portrait, as a share of its width and height.
const EYES = { left: "30.816%", top: "33.691%", width: "38.628%", height: "7.812%" };
const SMILE = { left: "34.722%", top: "43.75%", width: "29.861%", height: "10.156%" };
const MOUTH = { left: "38.194%", top: "45.166%", width: "23.438%", height: "10.01%" };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (n: number) => Math.max(-1, Math.min(1, n));
// How long she waits between blinks, by what she is doing: people blink less while thinking.
const BLINK_GAP = {
  idle: [2200, 5800],
  listening: [2400, 5000],
  thinking: [3600, 7200],
  speaking: [1700, 3800],
} as const;

export function AyraFigure({ className }: { className?: string }) {
  const mode = useAyra((s) => s.mode);
  const mouth = useAyra((s) => s.mouth);
  const open = useAyra((s) => s.open);
  const motion = useCeo((s) => s.prefs.motion);
  const where = useRouterState({ select: (s) => s.location.searchStr });
  const [blink, setBlink] = useState(false);
  const [wink, setWink] = useState(false);
  const [expression, setExpression] = useState<"gentle" | "warm">("gentle");
  const reaction = useRef(0);
  const winkTimer = useRef(0);
  // Her resting smile comes and goes a little, so it never looks painted on.
  const [warmth, setWarmth] = useState(1);
  const pose = useRef<HTMLDivElement>(null);
  const glanceUntil = useRef(0);
  const blinkNow = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const close = (then: () => void, duration = 210) => {
      setBlink(true);
      t = window.setTimeout(() => {
        setBlink(false);
        then();
      }, duration);
    };
    const next = (delay: number) => {
      t = window.setTimeout(
        () =>
          close(() => {
            const [lo, hi] = BLINK_GAP[useAyra.getState().mode];
            // Now and then a second blink follows straight after the first.
            next(Math.random() < 0.18 ? 180 : rnd(lo, hi));
          }),
        delay,
      );
    };
    blinkNow.current = () => {
      window.clearTimeout(t);
      close(() => next(rnd(1800, 4200)), 380);
    };
    next(1500);
    return () => {
      window.clearTimeout(t);
      setBlink(false);
      blinkNow.current = () => undefined;
    };
  }, [motion]);

  useEffect(() => {
    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const shift = () => {
      setWarmth(Math.random() < 0.7 ? 1 : rnd(0.45, 0.7));
      t = window.setTimeout(shift, rnd(5000, 12000));
    };
    t = window.setTimeout(shift, rnd(5000, 12000));
    return () => window.clearTimeout(t);
  }, [motion]);

  useEffect(() => () => window.clearTimeout(winkTimer.current), []);

  const playWink = () => {
    window.clearTimeout(winkTimer.current);
    setWink(true);
    winkTimer.current = window.setTimeout(() => setWink(false), 380);
  };

  // She blinks as she changes what she is doing, the way people do when they start to speak.
  useEffect(() => {
    if (mode !== "idle") blinkNow.current();
  }, [mode]);

  // A page opening in the workspace draws her attention there for a moment.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else glanceUntil.current = performance.now() + 1500;
  }, [where]);

  /**
   * Her movement. Every frame eases towards a target built from what she is doing, where the
   * Boss's pointer is, slow drifting sway and short impulses (nods, speech beats). Because it only
   * ever eases, a new instruction takes over mid-movement without a jump, and no loop repeats.
   */
  useEffect(() => {
    const el = pose.current;
    if (!el) return;
    if (!motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.removeProperty("transform");
      return;
    }
    const phase = Array.from({ length: 6 }, () => rnd(0, Math.PI * 2));
    const wave = (t: number, speed: number, i: number) => Math.sin(t * speed + (phase[i] ?? 0));
    const cur = { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, scale: 1.03 };
    let posture = { yaw: 0, roll: 0, x: 0 };
    let nextPosture = 0;
    let nextNod = 0;
    let nod = 0;
    let kick = 0;
    let side = 1;
    let lastBeat = useAyra.getState().beat;
    let pointer = { x: 0, y: 0, at: -1e9 };
    let last = performance.now();
    let frame = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      pointer = {
        x: clamp(((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2),
        y: clamp(((e.clientY - (r.top + r.height * 0.38)) / window.innerHeight) * 2),
        at: performance.now(),
      };
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const { mode: doing, beat } = useAyra.getState();

      // Posture: every few seconds she settles a little differently.
      if (now > nextPosture) {
        posture = { yaw: rnd(-1, 1), roll: rnd(-0.5, 0.5), x: rnd(-0.35, 0.35) };
        nextPosture = now + rnd(6000, 14000);
      }
      // Each word she says gives her head a small beat, on alternating sides.
      if (beat !== lastBeat) {
        lastBeat = beat;
        kick = 1;
        side = -side;
      }
      // While listening she nods now and then.
      if (doing === "listening" && now > nextNod) {
        nod = 1;
        nextNod = now + rnd(2400, 4800);
      }
      kick *= Math.exp(-dt * 7);
      nod *= Math.exp(-dt * 3.5);
      reaction.current *= Math.exp(-dt * 2.8);

      // Where she looks: away while thinking, at a page that just opened, at the Boss's pointer
      // while it moves, and otherwise straight ahead at the Boss.
      let look = { x: 0, y: 0 };
      if (doing === "thinking") look = { x: -0.8, y: -0.5 };
      else if (now < glanceUntil.current) {
        const r = el.getBoundingClientRect();
        look = { x: r.left + r.width / 2 > window.innerWidth / 2 ? -0.9 : 0.9, y: 0.15 };
      } else if (now - pointer.at < 4000) look = pointer;

      const drift = doing === "thinking" ? 1.6 : 1;
      const target = {
        yaw: posture.yaw + (wave(t, 0.31, 0) * 0.6 + wave(t, 0.73, 1) * 0.3) * drift + look.x * 4,
        pitch:
          wave(t, 0.27, 2) * 0.4 +
          wave(t, 0.61, 3) * 0.2 -
          look.y * 2.5 -
          nod * 2.2 -
          reaction.current * 4 -
          kick * 1 -
          (doing === "listening" ? 1 : 0),
        roll:
          posture.roll +
          wave(t, 0.19, 4) * 0.35 +
          kick * 0.5 * side +
          (doing === "listening" ? 1.1 : doing === "thinking" ? -1.4 : 0),
        x: posture.x + look.x * 0.5,
        y: wave(t, 0.23, 5) * 0.12,
        scale: 1.03 + (doing === "listening" ? 0.014 : doing === "speaking" ? 0.006 : 0),
      };
      const ease = 1 - Math.exp(-dt * (doing === "thinking" ? 2.2 : 3.2));
      for (const k of ["yaw", "pitch", "roll", "x", "y", "scale"] as const) {
        cur[k] += (target[k] - cur[k]) * ease;
      }
      el.style.transform = `perspective(1400px) translate3d(${cur.x.toFixed(3)}%, ${cur.y.toFixed(3)}%, 0) rotateY(${cur.yaw.toFixed(3)}deg) rotateX(${cur.pitch.toFixed(3)}deg) rotate(${cur.roll.toFixed(3)}deg) scale(${cur.scale.toFixed(4)})`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [motion]);

  // A gentle smile at rest and while she listens; it eases while she talks and goes when she thinks.
  const smile =
    mode === "thinking"
      ? 0
      : mode === "speaking"
        ? 0.5
        : mode === "listening"
          ? 1
          : expression === "warm"
            ? 1
            : warmth * 0.75;

  return (
    <div className={cn("ayra-frame", className)} data-expression={expression}>
      <div className="ayra-figure">
        <div ref={pose} className="ayra-pose">
          <div className="ayra-breath">
            <img
              src={portrait.url}
              alt="AYRA, the AI CEO"
              fetchPriority="high"
              className="inset-0 size-full"
              draggable={false}
            />
            <img
              src={listening.url}
              alt=""
              className={cn(
                "inset-0 size-full transition-opacity duration-500",
                mode === "listening" ? "opacity-100" : "opacity-0",
              )}
            />
            <img
              src={mode === "listening" ? listening.url : portrait.url}
              alt=""
              className="ayra-hair inset-0 size-full"
              draggable={false}
            />
            <img
              src={smileArt.url}
              alt=""
              style={{
                ...SMILE,
                opacity: smile * (1 - open * 0.7),
                transform: expression === "warm" ? "scaleX(1.04)" : "scaleX(1)",
              }}
              className="transition-[opacity,transform] duration-700 ease-out"
            />
            {(
              [
                ["oh", mouthOh.url],
                ["ah", mouthAh.url],
              ] as const
            ).map(([id, src]) => {
              const on = mouth === id ? open : 0;
              return (
                <img
                  key={id}
                  src={src}
                  alt=""
                  style={{
                    ...MOUTH,
                    // Part-open lips are the open mouth drawn lower and lighter.
                    opacity: Math.min(1, on * 2.2),
                    transform: `scaleY(${0.72 + 0.28 * on})`,
                  }}
                  className="transition-[opacity,transform] duration-75 ease-out"
                />
              );
            })}
            <img
              src={eyesClosed.url}
              alt=""
              style={EYES}
              data-testid="ayra-blink"
              className={cn("transition-opacity duration-100", blink ? "opacity-100" : "opacity-0")}
            />
            <img
              src={eyesClosed.url}
              alt=""
              data-testid="ayra-wink"
              style={{ ...EYES, clipPath: "inset(0 0 0 52%)" }}
              className={cn("transition-opacity duration-100", wink ? "opacity-100" : "opacity-0")}
            />
          </div>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Portrait expressions"
            className="absolute right-2 bottom-2 z-10 cursor-pointer rounded-xl border border-offwhite/20 bg-navy/90 px-2.5 py-1.5 text-xs text-offwhite"
          >
            Expressions
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="border-offwhite/16 bg-navy text-offwhite">
          <DropdownMenuItem onSelect={() => setExpression("gentle")}>Gentle smile</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setExpression("warm")}>Warm smile</DropdownMenuItem>
          <DropdownMenuItem disabled={!motion} onSelect={() => blinkNow.current()}>
            Slow blink
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!motion} onSelect={playWink}>
            Playful wink
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={!motion}
            onSelect={() => {
              reaction.current = 1;
            }}
          >
            Gentle nod
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
