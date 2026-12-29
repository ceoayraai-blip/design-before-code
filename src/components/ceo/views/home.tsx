import { format } from "date-fns";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Power, Sparkles } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { BRIEFING } from "@/lib/ceo/ayra";
import { collect } from "@/lib/ceo/digest";
import { AGENTS, EVENTS, OPEN_TASKS } from "@/lib/ceo/examples";
import { HOME, MODULES } from "@/lib/ceo/modules";
import { useGo, useTell } from "@/lib/ceo/nav";
import { useCeo } from "@/lib/ceo/store";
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

/** AYRA's own words on her recent tasks, conversations and activity, written when the Boss asks. */
function Summary() {
  const summary = useCeo((s) => s.summary);
  const quiet = useCeo((s) => s.quiet);
  const write = useServerFn(writeSummary);
  const job = useMutation({
    mutationFn: () => write({ data: collect(useCeo.getState()) }),
    onSuccess: (r) => {
      if (r.ok) quiet((s) => void (s.summary = { text: r.text, at: new Date().toISOString() }));
    },
  });
  const problem = job.isError
    ? "AYRA could not write the summary just now. Try again later."
    : job.data && !job.data.ok
      ? job.data.error
      : "";
  return (
    <Glass
      title="AYRA's summary"
      note={
        summary
          ? `Written ${format(new Date(summary.at), "d MMM, h:mm a")}`
          : "Her recent tasks, conversations and activity, in a few lines"
      }
      action={
        <Button
          size="sm"
          variant="lime"
          disabled={job.isPending}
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
          <ul className={cn("space-y-2", job.isPending && "opacity-50")}>
            {summary.text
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
        ) : (
          !problem && (
            <p className="text-sm text-muted-foreground">
              {job.isPending
                ? "AYRA is reading through her records..."
                : "Press Summarise and AYRA writes it here."}
            </p>
          )
        )}
      </div>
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
