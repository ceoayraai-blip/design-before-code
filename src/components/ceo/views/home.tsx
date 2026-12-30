import { format } from "date-fns";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Power, Sparkles } from "lucide-react";
import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MIN_PASSWORD,
  sendReset,
  signIn,
  signOut,
  signUp,
  useAccount,
  type AccountStep,
} from "@/lib/ceo/account";
import { BRIEFING } from "@/lib/ceo/ayra";
import { collect } from "@/lib/ceo/digest";
import { AGENTS, EVENTS, OPEN_TASKS } from "@/lib/ceo/examples";
import { HOME, MODULES } from "@/lib/ceo/modules";
import { useGo, useTell } from "@/lib/ceo/nav";
import { useCeo } from "@/lib/ceo/store";
import { KEPT, saveSummary, summariesQuery } from "@/lib/ceo/summaries";
import { writeSummary } from "@/lib/ceo/summary.functions";
import { cn } from "@/lib/utils";

import { EventList } from "../blocks";
import { Glass } from "../kit";

/** One colour block of the overview: name top left, facts under it, big count bottom right. */
function Slab({
  name,
  value,
  facts,
  view,
  slab,
  ink,
}: {
  name: string;
  value: ReactNode;
  facts: [string, string | number][];
  view: string;
  slab: string;
  ink: string;
}) {
  const go = useGo();
  return (
    <button
      type="button"
      onClick={() => go(view)}
      style={{ "--slab": slab, "--slab-ink": ink } as CSSProperties}
      className="slab group flex min-h-44 min-w-0 cursor-pointer flex-col justify-between gap-6 rounded-2xl p-4 text-left transition-transform duration-200 hover:-translate-y-1 active:translate-y-0 @xl:p-5"
    >
      <span className="block w-full">
        <span className="flex items-start justify-between gap-2 text-xl leading-tight font-medium tracking-tight">
          {name}
          <ArrowUpRight
            aria-hidden
            className="mt-0.5 size-5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
        <span className="mt-2.5 block text-sm leading-snug">
          {facts.map(([k, v]) => (
            <span key={k} className="block">
              {k} <b className="font-semibold">{v}</b>
            </span>
          ))}
        </span>
      </span>
      <span className="numeral block w-full self-end text-right text-6xl @3xl:text-7xl">
        {value}
      </span>
    </button>
  );
}

type Step = "in" | "up" | "reset";
const STEP: Record<Step, { button: string; busy: string }> = {
  in: { button: "Sign in", busy: "Signing in..." },
  up: { button: "Create account", busy: "Creating..." },
  reset: { button: "Send reset link", busy: "Sending..." },
};

/** Email and password sign-in for keeping summaries on every device; shown only while signed out. */
function KeepEverywhere() {
  const [step, setStep] = useState<Step>("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AccountStep | null>(null);
  const change = (next: Step) => {
    setStep(next);
    setResult(null);
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      const r =
        step === "in"
          ? await signIn(email.trim(), password)
          : step === "up"
            ? await signUp(email.trim(), password)
            : await sendReset(email.trim());
      setResult(r);
      if (r.ok && step !== "in") {
        setPassword("");
        setStep("in");
      }
    } catch {
      setResult({ ok: false, message: "That did not work. Try again." });
    } finally {
      setBusy(false);
    }
  };
  const link = "cursor-pointer font-medium text-foreground underline underline-offset-4";
  return (
    <form onSubmit={submit} className="mt-4 border-t border-border pt-4">
      <p className="text-sm text-muted-foreground">
        {step === "up"
          ? "Create an account to keep AYRA's summaries on every device."
          : step === "reset"
            ? "Enter your email and we send a link to set a new password."
            : "Sign in to keep AYRA's summaries on every device. Without it they stay in this browser."}
      </p>
      <div className="mt-3 grid gap-2 @xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @xl:items-end">
        <label className="block min-w-0 text-sm font-medium">
          Email
          <Input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5"
          />
        </label>
        {step !== "reset" && (
          <label className="block min-w-0 text-sm font-medium">
            Password
            <Input
              type="password"
              autoComplete={step === "up" ? "new-password" : "current-password"}
              required
              {...(step === "up" ? { minLength: MIN_PASSWORD } : {})}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5"
            />
          </label>
        )}
        <Button type="submit" disabled={busy} className="h-10">
          {busy ? STEP[step].busy : STEP[step].button}
        </Button>
      </div>
      {step === "up" && (
        <p className="mt-2 text-xs text-muted-foreground">
          Password: at least {MIN_PASSWORD} characters.
        </p>
      )}
      {result?.message && (
        <p
          role={result.ok ? "status" : "alert"}
          className={cn("mt-2 text-sm", result.ok ? "text-mint" : "text-destructive")}
        >
          {result.message}
        </p>
      )}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {step !== "in" && (
          <button type="button" className={link} onClick={() => change("in")}>
            I have an account
          </button>
        )}
        {step !== "up" && (
          <button type="button" className={link} onClick={() => change("up")}>
            Create an account
          </button>
        )}
        {step !== "reset" && (
          <button type="button" className={link} onClick={() => change("reset")}>
            Forgot password?
          </button>
        )}
      </p>
    </form>
  );
}

function Lines({ text, className }: { text: string; className?: string }) {
  return (
    <ul className={cn("space-y-2", className)}>
      {text
        .split("\n")
        .map((l) => l.replace(/^[-•*\s]+/, "").trim())
        .filter(Boolean)
        .map((l, i) => (
          <li key={i} className="flex gap-3 leading-relaxed break-words">
            <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-mint" />
            <span className="min-w-0">{l}</span>
          </li>
        ))}
    </ul>
  );
}

const when = (at: string) => format(new Date(at), "d MMM, h:mm a");

/**
 * AYRA's own words on her recent tasks, conversations and activity, written when the Boss asks.
 * Signed in, every summary is kept in the Boss's account; signed out, the last one stays in this browser.
 */
function Summary() {
  const local = useCeo((s) => s.summary);
  const quiet = useCeo((s) => s.quiet);
  const account = useAccount();
  const user = account.data ?? null;
  const client = useQueryClient();
  const saved = useQuery({ ...summariesQuery(user?.id ?? ""), enabled: !!user });
  const write = useServerFn(writeSummary);
  const job = useMutation({
    mutationFn: async () => {
      const r = await write({ data: collect(useCeo.getState()) });
      if (!r.ok) return r;
      const at = new Date().toISOString();
      if (!user) {
        quiet((s) => void (s.summary = { text: r.text, at }));
        return { ...r, kept: true };
      }
      try {
        const row = await saveSummary(r.text);
        client.setQueryData(summariesQuery(user.id).queryKey, (old) =>
          [row, ...(old ?? [])].slice(0, KEPT),
        );
        return { ...r, kept: true };
      } catch {
        // Not lost: it stays in this browser and moves to the account on the next load.
        quiet((s) => void (s.summary = { text: r.text, at }));
        return { ...r, kept: false };
      }
    },
  });
  const leave = async () => {
    await client.cancelQueries();
    client.removeQueries({ queryKey: ["summaries"] });
    await signOut();
  };

  const rows = user ? (saved.data ?? []) : [];
  const first = rows[0];
  const summary = user ? (local && (!first || local.at > first.at) ? local : first) : local;
  const earlier = rows.filter((r) => r !== summary && r.text !== summary?.text);
  const problem = job.isError
    ? "AYRA could not write the summary just now. Try again later."
    : job.data && !job.data.ok
      ? job.data.error
      : job.data && !job.data.kept
        ? "This summary could not be saved to your account yet. It is kept in this browser for now."
        : saved.isError
          ? "Your saved summaries could not be loaded. Reload to try again."
          : "";
  const loading = !!user && saved.isPending;
  return (
    <Glass
      title="AYRA's summary"
      note={
        summary
          ? `Written ${when(summary.at)}${user ? ", saved to your account" : ""}`
          : "Her recent tasks, conversations and activity, in a few lines"
      }
      action={
        <Button
          size="sm"
          variant="lime"
          disabled={job.isPending || loading}
          onClick={() => job.mutate()}
          className="gap-1.5"
        >
          <Sparkles aria-hidden className="size-4" />
          {job.isPending ? "Writing..." : summary ? "Update" : "Summarise"}
        </Button>
      }
    >
      <div aria-live="polite">
        {problem && <p className="mb-3 text-sm text-destructive">{problem}</p>}
        {summary ? (
          <Lines text={summary.text} className={job.isPending ? "opacity-50" : ""} />
        ) : (
          !problem && (
            <p className="text-sm text-muted-foreground">
              {job.isPending
                ? "AYRA is reading through her records..."
                : loading
                  ? "Loading your saved summaries..."
                  : "Press Summarise and AYRA writes it here."}
            </p>
          )
        )}
      </div>
      {earlier.length > 0 && (
        <details className="mt-4 border-t border-border pt-3">
          <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
            Earlier summaries ({earlier.length})
          </summary>
          <div className="mt-3 space-y-4">
            {earlier.map((r) => (
              <div key={r.id}>
                <p className="mb-1.5 text-xs text-muted-foreground">{when(r.at)}</p>
                <Lines text={r.text} className="text-sm" />
              </div>
            ))}
          </div>
        </details>
      )}
      {account.isSuccess &&
        (user ? (
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-3 text-sm text-muted-foreground">
            <span className="min-w-0 break-all">
              Signed in{user.email ? ` as ${user.email}` : ""}
            </span>
            <button
              type="button"
              onClick={leave}
              className="cursor-pointer font-medium text-foreground underline underline-offset-4"
            >
              Sign out
            </button>
          </p>
        ) : (
          <KeepEverywhere />
        ))}
    </Glass>
  );
}

export function HomeView() {
  const { bossName, systemOn, quiet } = useCeo();
  const go = useGo();
  const tell = useTell();
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const on = AGENTS.filter((a) => a.on).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 @xl:gap-4 @4xl:grid-cols-4 @4xl:grid-rows-2">
        <section className="glass relative col-span-2 flex min-h-72 min-w-0 flex-col justify-between gap-8 overflow-hidden rounded-2xl p-5 @xl:p-6 @4xl:row-span-2">
          <div>
            <h1 className="text-4xl leading-[1.02] font-medium tracking-[-0.045em] text-pretty @6xl:text-5xl">
              {hello}, {bossName}
            </h1>
            <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
              {BRIEFING}
            </p>
            <Button variant="lime" className="mt-5 h-11 px-5" onClick={() => tell("Brief me")}>
              Hear it from AYRA
            </Button>
          </div>
          <div className="flex items-end justify-between gap-5">
            <div className="flex min-w-0 items-center gap-4">
              <button
                type="button"
                aria-pressed={systemOn}
                aria-label={systemOn ? "Turn the whole system off" : "Turn the whole system on"}
                onClick={() => quiet((s) => void (s.systemOn = !systemOn))}
                className={cn(
                  "key grid size-20 shrink-0 cursor-pointer place-items-center rounded-full",
                  systemOn
                    ? "text-ink [--face:var(--mint)]"
                    : "text-muted-foreground [--face:var(--charcoal)]",
                )}
              >
                <Power className="size-[38%]" strokeWidth={2.2} />
              </button>
              <div>
                <p className="font-semibold">{systemOn ? "System on" : "System off"}</p>
                <p className="text-sm text-muted-foreground">{MODULES.length} modules</p>
              </div>
            </div>
            <p className="shrink-0 text-right">
              <span className="mb-3 block text-sm leading-tight text-muted-foreground">
                {format(new Date(), "EEEE")}
                <br />
                {format(new Date(), "MMMM yyyy")}
              </span>
              <span className="numeral block text-8xl @xl:text-9xl">{format(new Date(), "d")}</span>
            </p>
          </div>
        </section>
        <Slab
          name="Decisions waiting"
          value={3}
          view="decisions/pending"
          slab="var(--lime)"
          ink="var(--navy)"
          facts={[
            ["For the Boss", 2],
            ["For AYRA", 1],
          ]}
        />
        <Slab
          name="Agents on"
          value={on}
          view="agents/registry"
          slab="var(--mint)"
          ink="var(--navy)"
          facts={[
            ["In the organization", AGENTS.length],
            ["Off", AGENTS.length - on],
          ]}
        />
        <Slab
          name="Tasks running"
          value={4}
          view="live/now"
          slab="var(--offwhite)"
          ink="var(--navy)"
          facts={[
            ["Queued", 3],
            ["Failed today", 1],
          ]}
        />
        <Slab
          name="Meetings ahead"
          value={4}
          view="calendar/upcoming"
          slab="var(--charcoal)"
          ink="var(--offwhite)"
          facts={[
            ["Next", "Today, 4:00 PM"],
            ["Action items open", 3],
          ]}
        />
      </div>

      <Summary />

      <nav aria-label="Modules" className="glass rounded-2xl px-3 py-5 @3xl:px-5">
        <ul className="grid grid-cols-3 gap-y-5 @xl:grid-cols-5 @3xl:grid-cols-9">
          {MODULES.filter((m) => m.id !== HOME).map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => go(m.id)}
                className="group flex w-full cursor-pointer flex-col items-center gap-2.5 rounded-xl py-1"
              >
                <img
                  src={m.icon}
                  alt=""
                  loading="lazy"
                  className="size-16 object-contain drop-shadow-[0_12px_10px_oklch(0.08_0.03_264/70%)] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105"
                />
                <span className="px-1 text-center text-sm leading-tight font-medium">
                  {m.short}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-4 @3xl:grid-cols-2">
        <Glass
          title="Latest activity"
          action={
            <Button size="sm" variant="ghost" onClick={() => go("history/timeline")}>
              See all
            </Button>
          }
        >
          <EventList events={EVENTS.slice(0, 5).map((e) => [e.text, e.actor, e.when, e.level])} />
        </Glass>
        <Glass
          title="Open tasks"
          action={
            <Button size="sm" variant="ghost" onClick={() => go("delegation/board")}>
              Board
            </Button>
          }
        >
          <ul>
            {OPEN_TASKS.map(([title, detail]) => (
              <li key={title} className="border-b py-3 first:pt-0 last:border-0 last:pb-0">
                <p className="font-medium break-words">{title}</p>
                <p className="text-sm text-muted-foreground">{detail}</p>
              </li>
            ))}
          </ul>
        </Glass>
      </div>
    </div>
  );
}
