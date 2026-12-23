import { ArrowUp } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Block, Level, Page, TreeNode } from "@/lib/ceo/page";
import { cn } from "@/lib/utils";

import { Glass, Monogram, Pill, Row, SwitchRow } from "./kit";

/** Said by every button whose work is not connected yet. */
export const soon = () => toast("This is the design only. It starts working when the logic is connected.");

const DOT: Record<Level, string> = {
  info: "bg-muted-foreground",
  good: "bg-mint",
  warn: "bg-lime",
  critical: "bg-destructive",
};

export function EventList({ events }: { events: [string, string, string, Level][] }) {
  return (
    <ol>
      {events.map(([text, actor, when, level]) => (
        <li
          key={text + when}
          className="flex gap-3.5 border-b py-3 first:pt-0 last:border-0 last:pb-0"
        >
          <span aria-hidden className={cn("mt-2 size-2 shrink-0 rounded-full", DOT[level])} />
          <div className="min-w-0">
            <p className="leading-snug break-words">{text}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {actor}, {when}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const SLABS: [string, string][] = [
  ["var(--lime)", "var(--navy)"],
  ["var(--mint)", "var(--navy)"],
  ["var(--offwhite)", "var(--navy)"],
  ["var(--charcoal)", "var(--offwhite)"],
];

function Stats({ items }: { items: [string, string, string?][] }) {
  return (
    <div className="grid grid-cols-2 gap-3 @xl:gap-4 @3xl:grid-flow-col @3xl:auto-cols-fr @3xl:grid-cols-none">
      {items.map(([name, value, fact], i) => {
        const [slab, ink] = SLABS[i % SLABS.length] ?? ["var(--mint)", "var(--navy)"];
        return (
          <div
            key={name}
            style={{ "--slab": slab, "--slab-ink": ink } as CSSProperties}
            className="slab flex min-h-36 min-w-0 flex-col justify-between gap-4 rounded-2xl p-4 @xl:p-5"
          >
            <p className="text-lg leading-tight font-medium tracking-tight">
              {name}
              {fact && <span className="block text-sm font-normal">{fact}</span>}
            </p>
            <p className="numeral text-right text-5xl @3xl:text-6xl">{value}</p>
          </div>
        );
      })}
    </div>
  );
}

function Switches({ rows }: { rows: [string, string, boolean][] }) {
  const [on, setOn] = useState(() => rows.map((r) => r[2]));
  return (
    <ul>
      {rows.map(([title, detail], i) => (
        <SwitchRow
          key={title}
          title={title}
          detail={detail}
          on={on[i] ?? false}
          onChange={(v) => setOn((list) => list.map((x, k) => (k === i ? v : x)))}
        />
      ))}
    </ul>
  );
}

function Board({ cols }: { cols: [string, [string, string][]][] }) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {cols.map(([name, cards]) => (
        <section key={name} className="glass w-60 shrink-0 rounded-2xl p-3 @5xl:w-auto @5xl:flex-1">
          <h3 className="flex items-center justify-between px-1 pb-3 font-semibold">
            {name}
            <span className="text-sm font-medium text-muted-foreground">{cards.length}</span>
          </h3>
          <ul className="space-y-2">
            {cards.map(([title, detail]) => (
              <li key={title} className="well rounded-xl px-3 py-2.5">
                <p className="leading-snug font-medium break-words">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{detail}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Ask({ label, mono }: { label: string; mono?: boolean }) {
  const [text, setText] = useState("");
  return (
    <form
      className="mt-4 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        setText("");
        soon();
      }}
    >
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={label}
        aria-label={label}
        autoComplete="off"
        className={cn("h-11 min-w-0 flex-1 rounded-xl", mono && "font-mono")}
      />
      <Button type="submit" size="icon" className="size-11 rounded-xl" aria-label="Send">
        <ArrowUp className="size-5!" />
      </Button>
    </form>
  );
}

function Chat({ lines, ask }: { lines: [string, string][]; ask: string }) {
  return (
    <>
      <ol className="space-y-3">
        {lines.map(([who, text]) => (
          <li key={text} className={cn("flex flex-col", who === "me" && "items-end")}>
            {who !== "me" && (
              <span className="mb-1 text-xs font-semibold text-muted-foreground">{who}</span>
            )}
            <p
              className={cn(
                "max-w-[88%] text-[0.9375rem] leading-snug break-words",
                who === "me"
                  ? "rounded-xl rounded-br-sm bg-mint px-3.5 py-2 font-medium text-ink"
                  : "rounded-xl rounded-bl-sm bg-ink/60 px-3.5 py-2.5",
              )}
            >
              {text}
            </p>
          </li>
        ))}
      </ol>
      <Ask label={ask} />
    </>
  );
}

function Console({ lines, ask }: { lines: string[]; ask?: string | undefined }) {
  return (
    <>
      <pre className="well overflow-x-auto rounded-xl p-4 font-mono text-[0.8125rem] leading-relaxed">
        {lines.map((l) => (
          <span
            key={l}
            className={cn(
              "block",
              /\b(ERROR|error|fail|failures)\b/.test(l) || l.startsWith("- ")
                ? "text-destructive"
                : l.startsWith("+ ") || /\bpassed\b/.test(l)
                  ? "text-mint"
                  : /\b(WARN|wait|waiting)\b/.test(l)
                    ? "text-lime"
                    : "",
            )}
          >
            {l}
          </span>
        ))}
      </pre>
      {ask && <Ask label={ask} mono />}
    </>
  );
}

function Meters({ rows }: { rows: [string, number, string][] }) {
  return (
    <ul className="space-y-4">
      {rows.map(([name, value, text]) => (
        <li key={name}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
            <span className="min-w-0 font-medium break-words">{name}</span>
            <span className="text-sm text-muted-foreground">{text}</span>
          </div>
          <div
            role="meter"
            aria-label={name}
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={100}
            className="well mt-2 h-3 overflow-hidden rounded-full"
          >
            <div
              className={cn(
                "h-full rounded-full",
                value >= 85 ? "bg-lime" : value >= 35 ? "bg-mint" : "bg-iris",
              )}
              style={{ width: `${value}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Bars({ values }: { values: [string, number][] }) {
  const max = Math.max(...values.map((v) => v[1]), 1);
  return (
    <ul className="flex h-52 items-end gap-2 @xl:gap-3">
      {values.map(([label, n]) => (
        <li key={label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
          <span className="text-sm font-semibold">{n}</span>
          <span
            aria-hidden
            className="w-full max-w-16 rounded-t-lg bg-linear-to-t from-mint/55 to-mint shadow-[inset_0_1px_0_oklch(1_0_0/35%)]"
            style={{ height: `${(n / max) * 78}%` }}
          />
          <span className="text-sm text-muted-foreground">{label}</span>
        </li>
      ))}
    </ul>
  );
}

function Calendar({ marks }: { marks: [number, string][] }) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div>
      <div className="grid grid-cols-7 gap-1.5 pb-2 text-center text-sm font-medium text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          const mark = marks.find((m) => m[0] === d);
          return d === null ? (
            <span key={`x${i}`} />
          ) : (
            <button
              key={d}
              type="button"
              onClick={soon}
              className={cn(
                "well flex min-h-16 cursor-pointer flex-col items-start rounded-lg p-1.5 text-left text-sm transition-colors hover:bg-foreground/10 @3xl:min-h-20 @3xl:p-2",
                d === now.getDate() && "ring-2 ring-lime",
              )}
            >
              <span className="font-semibold">{d}</span>
              {mark && (
                <span className="mt-auto w-full truncate rounded-md bg-mint px-1.5 py-0.5 text-xs font-semibold text-ink">
                  {mark[1]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tree({ node, top = false }: { node: TreeNode; top?: boolean }) {
  const [name, role, kids] = node;
  return (
    <li>
      <div className="flex items-center gap-3 py-2">
        <Monogram name={name} />
        <div className="min-w-0">
          <p className="font-medium">{name}</p>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
        {top && <Pill tone="lime">CEO</Pill>}
      </div>
      {kids && (
        <ul className="ml-5 border-l pl-5">
          {kids.map((k) => (
            <Tree key={k[0]} node={k} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Fields({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        soon();
      }}
    >
      {rows.map(([label, value]) => {
        const id = `${title}-${label}`.replace(/\W+/g, "-");
        return (
          <div key={label} className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} defaultValue={value} />
          </div>
        );
      })}
      <Button type="submit" className="mt-1 justify-self-start">
        Save
      </Button>
    </form>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.t) {
    case "stats":
      return <Stats items={b.items} />;
    case "board":
      return <Board cols={b.cols} />;
    case "list":
      return (
        <Glass
          title={b.title}
          {...(b.note ? { note: b.note } : {})}
          action={
            b.add ? (
              <Button size="sm" onClick={soon}>
                {b.add}
              </Button>
            ) : undefined
          }
        >
          <ul>
            {b.rows.map(([title, detail, pill, tone]) => (
              <Row
                key={title}
                title={title}
                detail={detail}
                lead={b.mono ? <Monogram name={title} /> : undefined}
                tag={pill ? <Pill tone={tone ?? "plain"}>{pill}</Pill> : undefined}
              >
                {b.act && (
                  <Button size="sm" variant="secondary" onClick={soon}>
                    {b.act}
                  </Button>
                )}
              </Row>
            ))}
          </ul>
        </Glass>
      );
    case "switches":
      return (
        <Glass title={b.title} {...(b.note ? { note: b.note } : {})}>
          <Switches rows={b.rows} />
        </Glass>
      );
    case "chat":
      return (
        <Glass title={b.title}>
          <Chat lines={b.lines} ask={b.ask} />
        </Glass>
      );
    case "console":
      return (
        <Glass title={b.title}>
          <Console lines={b.lines} ask={b.ask} />
        </Glass>
      );
    case "meters":
      return (
        <Glass title={b.title}>
          <Meters rows={b.rows} />
        </Glass>
      );
    case "log":
      return (
        <Glass title={b.title}>
          <EventList events={b.rows} />
        </Glass>
      );
    case "calendar":
      return (
        <Glass
          title={b.title}
          action={
            <Button size="sm" onClick={soon}>
              Schedule meeting
            </Button>
          }
        >
          <Calendar marks={b.marks} />
        </Glass>
      );
    case "bars":
      return (
        <Glass title={b.title} {...(b.note ? { note: b.note } : {})}>
          <Bars values={b.values} />
        </Glass>
      );
    case "tree":
      return (
        <Glass title={b.title}>
          <ul>
            <Tree node={b.root} top />
          </ul>
        </Glass>
      );
    case "fields":
      return (
        <Glass title={b.title}>
          <Fields title={b.title} rows={b.rows} />
        </Glass>
      );
  }
}

/** One page of a module, drawn from its data. */
export function PageView({ page }: { page: Page }) {
  return (
    <div className="space-y-4">
      {page.rows.map((row, i) => (
        <div key={i} className={cn("grid gap-4", row.length > 1 && "@3xl:grid-cols-2")}>
          {row.map((b, k) => (
            <BlockView key={k} b={b} />
          ))}
        </div>
      ))}
    </div>
  );
}
