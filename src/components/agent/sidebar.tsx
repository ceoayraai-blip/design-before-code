import {
  ArrowUp,
  Brain,
  ChevronDown,
  Clock,
  Copy,
  Eraser,
  Hand,
  KeyRound,
  ListChecks,
  Mic,
  Paperclip,
  Play,
  Square,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { viewTitle } from "@/lib/ceo/modules";
import { useGo } from "@/lib/ceo/nav";
import { deskStatus, useCeo, useDesk } from "@/lib/ceo/store";
import { listen, stopListening, tellAyra, useAyra } from "@/lib/ceo/voice";
import { cn } from "@/lib/utils";

import { BrainTool, KeyTool, MicTool, TaskTool, type Agent } from "./tools";
import { IconBtn, ic } from "./ui";

type ToolId = "key" | "brain" | "task" | "mic";
const TOOLS = [
  { id: "key", name: "Key", use: "Logins & Accounts", icon: KeyRound },
  { id: "brain", name: "Brain", use: "Rules & AI Choice", icon: Brain },
  { id: "task", name: "Task", use: "Schedule & Auto Work", icon: ListChecks },
  { id: "mic", name: "Mic", use: "Voice Control", icon: Mic },
] as const;

const STATUS = {
  ready: { word: "Ready", dot: "bg-mint" },
  working: { word: "Auto working", dot: "bg-lime" },
  paused: { word: "Paused or manual", dot: "bg-offwhite/50" },
};

const MENU =
  "rounded-xl border border-offwhite/16 bg-navy p-1 text-offwhite shadow-[0_8px_24px_oklch(0_0_0/35%)]";
const MENU_ITEM =
  "cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-offwhite focus:bg-mint/10 focus:text-offwhite";
const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/**
 * The sidebar every agent gets: name and status, avatar, the four tools, output, mode and
 * composer. Only `agent` and its avatar differ from one agent to the next.
 */
export function AgentSidebar({
  agent,
  avatar,
  corner,
  open,
}: {
  agent: Agent;
  /** A living avatar; without it the agent's picture or initial is shown. */
  avatar?: ReactNode;
  /** Only for a screen with no other way out of the sidebar, such as a phone. */
  corner?: ReactNode;
  /** Opens a page the agent points at. */
  open?: (view: string) => void;
}) {
  const { desk } = useDesk(agent.id);
  const [tool, setTool] = useState<ToolId | null>(null);
  const status = STATUS[deskStatus(desk, agent.on ?? true)];
  const props = { agent, ...(open ? { open } : {}) };

  return (
    <TooltipProvider delayDuration={150}>
      <aside
        aria-label={`${agent.name} sidebar`}
        className="agent-panel flex h-full min-h-0 flex-col overflow-hidden text-sm"
      >
        <header className="flex h-9 shrink-0 items-center gap-2 px-4">
          <h2 className="truncate text-[15px] font-bold tracking-normal">{agent.name}</h2>
          <span
            role="status"
            aria-label={status.word}
            title={status.word}
            className={cn("size-2 shrink-0 rounded-full", status.dot)}
          />
          {corner && <div className="ml-auto">{corner}</div>}
        </header>

        <div className="mt-2 h-[46%] shrink-0 overflow-hidden border-y border-offwhite/16 bg-charcoal">
          {avatar ??
            (agent.image ? (
              <img
                src={agent.image}
                alt={agent.name}
                className="size-full object-cover object-top"
              />
            ) : (
              <div aria-hidden className="grid size-full place-items-center text-6xl font-bold">
                {agent.name.charAt(0)}
              </div>
            ))}
        </div>

        <div
          role="toolbar"
          aria-label={`${agent.name} tools`}
          className="grid h-[52px] shrink-0 grid-cols-4 gap-1 bg-charcoal p-1"
        >
          {TOOLS.map((t) => {
            const on = tool === t.id;
            return (
              <Tooltip key={t.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`${t.name}: ${t.use}`}
                    aria-pressed={on}
                    onClick={() => setTool(on ? null : t.id)}
                    className={cn(
                      "relative grid cursor-pointer place-items-center rounded-xl border transition-colors",
                      on
                        ? "border-mint bg-navy text-mint"
                        : "border-transparent text-offwhite/75 hover:border-mint/45 hover:bg-mint/10",
                    )}
                  >
                    {on && (
                      <span
                        aria-hidden
                        className="absolute top-1/2 left-0 h-[18px] w-[3px] -translate-y-1/2 rounded-full bg-lime"
                      />
                    )}
                    <t.icon strokeWidth={1.75} className="size-5" aria-hidden />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="border border-offwhite/16 bg-navy text-offwhite">
                  {t.name} — {t.use}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          {tool && (
            <section
              aria-label={TOOLS.find((t) => t.id === tool)?.name}
              className="max-h-[62%] shrink-0 overflow-x-hidden overflow-y-auto border-b border-offwhite/16 p-2"
            >
              {tool === "key" && <KeyTool {...props} />}
              {tool === "brain" && <BrainTool {...props} />}
              {tool === "task" && <TaskTool {...props} />}
              {tool === "mic" && <MicTool {...props} />}
            </section>
          )}
          <Output agent={agent} connect={() => setTool("key")} />
        </div>

        <ModeMenu agent={agent} />
        <Composer {...props} />
      </aside>
    </TooltipProvider>
  );
}

function Output({ agent, connect }: { agent: Agent; connect: () => void }) {
  const [tab, setTab] = useState<"updates" | "log">("updates");
  const all = useCeo((s) => s.chat);
  const quiet = useCeo((s) => s.quiet);
  const { desk, edit } = useDesk(agent.id);
  const heard = useAyra((s) => s.heard);
  const problem = useAyra((s) => s.problem);
  const go = useGo();
  const box = useRef<HTMLDivElement>(null);
  const chat = all.filter((l) => (l.with ?? "ayra") === agent.id);
  const updates = tab === "updates";
  const bare = updates && desk.connected.length === 0 && !chat.length && !heard && !problem;
  const count = updates ? chat.length : desk.log.length;

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [count, heard, problem, tab]);

  const copy = () => {
    const text = updates
      ? chat.map((l) => `${l.who === "boss" ? "Boss" : agent.name}: ${l.text}`).join("\n")
      : desk.log.map((l) => `${clock(l.at)} ${l.text}`).join("\n");
    navigator.clipboard.writeText(text).then(
      () => toast("Output copied"),
      () => toast("Couldn't copy the output"),
    );
  };
  const clear = () => {
    if (updates)
      quiet((s) => void (s.chat = s.chat.filter((l) => (l.with ?? "ayra") !== agent.id)));
    else edit((d) => void (d.log = []));
  };

  return (
    <section aria-label="Output" className="flex min-h-9 flex-1 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-offwhite/16 pr-1 pl-3">
        <div role="tablist" className="flex h-full min-w-0 gap-3">
          {(
            [
              ["updates", `${agent.name} Updates`],
              ["log", "Activity Log"],
            ] as const
          ).map(([id, name]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "-mb-px cursor-pointer truncate border-b text-[13px] font-medium transition-colors",
                tab === id
                  ? "border-mint text-mint"
                  : "border-transparent text-offwhite/75 hover:text-offwhite",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="ml-auto flex shrink-0">
          <IconBtn label="Copy output" disabled={count === 0} onClick={copy}>
            <Copy {...ic} />
          </IconBtn>
          <IconBtn label="Clear output" disabled={count === 0} onClick={clear}>
            <Eraser {...ic} />
          </IconBtn>
        </div>
      </div>
      <div
        ref={box}
        role="log"
        aria-live="polite"
        tabIndex={0}
        aria-label={updates ? `${agent.name} updates` : "Activity log"}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-2"
      >
        {bare ? (
          <button
            type="button"
            onClick={connect}
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-mint px-3 text-[13px] font-medium text-mint transition-colors hover:bg-mint/10"
          >
            <KeyRound {...ic} /> Connect AI Brain
          </button>
        ) : updates ? (
          <ol className="space-y-2">
            {chat.map((line) => (
              <li key={line.id} className={cn("flex flex-col", line.who === "boss" && "items-end")}>
                <p
                  className={cn(
                    "max-w-[90%] rounded-xl px-3 py-1.5 leading-snug break-words",
                    line.who === "boss" ? "border border-mint/45" : "bg-charcoal",
                  )}
                >
                  {line.text}
                </p>
                {line.view && (
                  <button
                    type="button"
                    onClick={() => go(line.view ?? "home")}
                    className="mt-0.5 cursor-pointer py-0.5 text-[13px] font-medium text-mint underline-offset-4 hover:underline"
                  >
                    Open {viewTitle(line.view)}
                  </button>
                )}
              </li>
            ))}
            {heard && <li className="text-right text-offwhite/60">{heard}</li>}
            {problem && (
              <li role="alert" className="rounded-xl border border-offwhite/45 px-3 py-1.5">
                {problem}
              </li>
            )}
          </ol>
        ) : desk.log.length === 0 ? (
          <p className="text-offwhite/60">No activity yet.</p>
        ) : (
          <ol className="space-y-1">
            {desk.log.map((l) => (
              <li key={l.id} className="flex gap-2 text-[13px] leading-snug">
                <time className="shrink-0 text-offwhite/60">{clock(l.at)}</time>
                <span className="min-w-0 break-words">{l.text}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** One pill for both the mode and starting or stopping the agent. */
function ModeMenu({ agent }: { agent: Agent }) {
  const { desk, edit } = useDesk(agent.id);
  const Now = desk.running ? Square : desk.mode === "auto" ? Zap : Hand;
  const word = desk.running ? "Running" : desk.mode === "auto" ? "Auto" : "Manual";
  return (
    <div className="flex shrink-0 px-2 pb-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Mode: ${word}. Change mode, start or stop ${agent.name}`}
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-offwhite/18 px-3 text-[13px] font-medium transition-colors hover:border-mint/45 hover:bg-mint/10"
          >
            <Now
              strokeWidth={1.75}
              aria-hidden
              className={cn("size-4", desk.running && desk.mode === "auto" && "text-lime")}
            />
            {word}
            <ChevronDown {...ic} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="top" className={cn(MENU, "w-64")}>
          {(
            [
              ["auto", Zap, "Auto Mode", "Works automatically with saved logins & tasks"],
              ["manual", Hand, "Manual Mode", "Asks before every action"],
            ] as const
          ).map(([id, Icon, name, use]) => (
            <DropdownMenuItem
              key={id}
              className={MENU_ITEM}
              onSelect={() => edit((d) => void (d.mode = id), `${name} on`)}
            >
              <Icon
                strokeWidth={1.75}
                aria-hidden
                className={cn("mt-0.5 size-4 shrink-0", desk.mode === id && "text-mint")}
              />
              <span className="min-w-0">
                <span className={cn("block font-medium", desk.mode === id && "text-mint")}>
                  {name}
                </span>
                <span className="block text-xs text-offwhite/60">{use}</span>
              </span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator className="bg-offwhite/16" />
          <DropdownMenuItem
            className={MENU_ITEM}
            onSelect={() =>
              edit(
                (d) => void (d.running = !desk.running),
                `${desk.running ? "Stopped" : "Started"} ${agent.name}`,
              )
            }
          >
            {desk.running ? (
              <Square {...ic} className="mt-0.5 size-4 shrink-0" />
            ) : (
              <Play {...ic} className="mt-0.5 size-4 shrink-0" />
            )}
            <span className="min-w-0">
              <span className="block font-medium">
                {desk.running ? "Stop" : "Start"} {agent.name}
              </span>
              <span className="block text-xs text-offwhite/60">Start or stop immediately</span>
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function Composer({ agent, open }: { agent: Agent; open?: (view: string) => void }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const picker = useRef<HTMLInputElement>(null);
  const listening = useAyra((s) => s.mode === "listening");
  const all = useCeo((s) => s.chat);
  const { note } = useDesk(agent.id);
  const past = [
    ...new Set(
      all
        .filter((l) => l.who === "boss" && (l.with ?? "ayra") === agent.id)
        .map((l) => l.text)
        .reverse(),
    ),
  ].slice(0, 8);
  const ready = text.trim().length > 0;

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    tellAyra(text, open, agent.id);
    setText("");
    setFiles([]);
  };

  return (
    <form
      onSubmit={send}
      className="shrink-0 bg-charcoal p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      {files.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1">
          {files.map((f) => (
            <li
              key={f}
              className="flex h-6 max-w-full items-center gap-1 rounded-full border border-offwhite/18 pr-1 pl-2 text-xs"
            >
              <span className="truncate">{f}</span>
              <button
                type="button"
                aria-label={`Remove ${f}`}
                onClick={() => setFiles(files.filter((x) => x !== f))}
                className="cursor-pointer text-offwhite/75 hover:text-offwhite"
              >
                <X strokeWidth={1.75} className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-center gap-2">
        <div className="flex h-10 min-w-0 flex-1 items-center rounded-full border border-offwhite/18 bg-charcoal pr-1 pl-3.5 focus-within:border-mint">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message ${agent.name}...`}
            aria-label={`Message ${agent.name}`}
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-base text-offwhite outline-hidden placeholder:text-offwhite/45 md:text-sm"
          />
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              const names = Array.from(e.target.files ?? [], (f) => f.name);
              if (names.length) {
                setFiles([...new Set([...files, ...names])]);
                note(`Attached ${names.join(", ")}`);
              }
              e.target.value = "";
            }}
          />
          <IconBtn label="Attach file" className="size-7" onClick={() => picker.current?.click()}>
            <Paperclip {...ic} />
          </IconBtn>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconBtn label="History" className="size-7">
                <Clock {...ic} />
              </IconBtn>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className={cn(MENU, "w-60")}>
              {past.length === 0 && (
                <p className="px-2.5 py-2 text-[13px] text-offwhite/60">No messages yet.</p>
              )}
              {past.map((p) => (
                <DropdownMenuItem key={p} className={MENU_ITEM} onSelect={() => setText(p)}>
                  <span className="truncate">{p}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <IconBtn
            label={listening ? "Stop listening" : "Quick voice"}
            className={cn("size-7", listening && "text-mint")}
            onClick={() => (listening ? stopListening() : listen(open, agent.id))}
          >
            <Mic {...ic} />
          </IconBtn>
        </div>
        <button
          type="submit"
          aria-label="Send"
          disabled={!ready}
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full text-charcoal transition-colors",
            ready ? "cursor-pointer bg-mint" : "bg-offwhite/30",
          )}
        >
          <ArrowUp strokeWidth={1.75} className="size-5" aria-hidden />
        </button>
      </div>
    </form>
  );
}
