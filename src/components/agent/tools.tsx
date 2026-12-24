import {
  Check,
  Eye,
  EyeOff,
  Mic,
  Pause,
  Play,
  Plus,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { useCeo, useDesk, type DeskTask } from "@/lib/ceo/store";
import { hear, hush, listen, stopListening, useAyra } from "@/lib/ceo/voice";

import { Btn, FIELD, IconBtn, Toggle, ic } from "./ui";

export type Agent = { id: string; name: string; on?: boolean; image?: string };
type Props = { agent: Agent; open?: (view: string) => void };

const PROVIDERS = ["Google", "GitHub / Copilot", "Claude", "Codex", "Cloud", "Social / Website"];
const AIS = ["Copilot", "Local", "Claude", "Codex", "Cloud"];
const REPEATS = ["daily", "weekly", "monthly"] as const;

// Typed passwords stay in this tab's memory only, until secure storage is connected.
const passwords = new Map<string, string>();

export function KeyTool({ agent }: Props) {
  const { desk, edit, note } = useDesk(agent.id);
  const [pending, setPending] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ site: "", user: "", pass: "" });
  const [shown, setShown] = useState<string[]>([]);
  const flip = (id: string) =>
    setShown((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const save = (e: FormEvent) => {
    e.preventDefault();
    const site = form.site.trim();
    const user = form.user.trim();
    if (!site || !user) return;
    const id = crypto.randomUUID();
    if (form.pass) passwords.set(id, form.pass);
    edit((d) => void d.logins.push({ id, site, user, auto: false }), `Added login for ${site}`);
    setForm({ site: "", user: "", pass: "" });
    setAdding(false);
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {PROVIDERS.map((p) => {
          const on = desk.connected.includes(p);
          return (
            <Btn
              key={p}
              on={on}
              aria-pressed={on}
              title={on ? `${p} is connected. Press to disconnect` : `Connect ${p}`}
              onClick={() => {
                if (on) {
                  edit(
                    (d) => void (d.connected = d.connected.filter((x) => x !== p)),
                    `Disconnected ${p}`,
                  );
                } else setPending(p);
              }}
            >
              {on && <Check {...ic} />}
              <span className="truncate">{p}</span>
            </Btn>
          );
        })}
      </div>
      {pending && (
        <div className="rounded-xl border border-mint/45 p-2.5">
          <p className="text-[13px] leading-snug">
            Approve {pending} for {agent.name}?{" "}
            <span className="text-offwhite/60">
              Design preview: the real login window is not connected yet.
            </span>
          </p>
          <div className="mt-2 flex gap-2">
            <Btn
              on
              onClick={() => {
                edit((d) => void d.connected.push(pending), `Connected ${pending}`);
                setPending(null);
              }}
            >
              Approve
            </Btn>
            <Btn onClick={() => setPending(null)}>Cancel</Btn>
          </div>
        </div>
      )}

      <Btn className="w-full" on={adding} aria-expanded={adding} onClick={() => setAdding(!adding)}>
        <Plus {...ic} /> Add Login
      </Btn>
      {adding && (
        <form onSubmit={save} className="space-y-2">
          <input
            className={FIELD}
            aria-label="Website"
            placeholder="Website"
            value={form.site}
            onChange={(e) => setForm({ ...form, site: e.target.value })}
          />
          <input
            className={FIELD}
            aria-label="ID"
            placeholder="ID"
            autoComplete="off"
            value={form.user}
            onChange={(e) => setForm({ ...form, user: e.target.value })}
          />
          <div className="flex gap-1">
            <input
              className={FIELD}
              aria-label="Password"
              placeholder="Password"
              autoComplete="new-password"
              type={shown.includes("new") ? "text" : "password"}
              value={form.pass}
              onChange={(e) => setForm({ ...form, pass: e.target.value })}
            />
            <IconBtn
              label={shown.includes("new") ? "Hide password" : "Show password"}
              className="size-9"
              onClick={() => flip("new")}
            >
              {shown.includes("new") ? <EyeOff {...ic} /> : <Eye {...ic} />}
            </IconBtn>
          </div>
          <Btn
            type="submit"
            on
            className="w-full"
            disabled={!form.site.trim() || !form.user.trim()}
          >
            Save Login
          </Btn>
        </form>
      )}

      <ul className="space-y-2">
        {desk.logins.map((l) => {
          const pass = passwords.get(l.id);
          const open = shown.includes(l.id);
          return (
            <li key={l.id} className="rounded-xl border border-offwhite/16 p-2">
              <div className="flex items-center gap-1">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{l.site}</p>
                  <p className="truncate text-xs text-offwhite/60">
                    {l.user} · {pass ? (open ? pass : "••••••••") : "password not kept"}
                  </p>
                </div>
                <IconBtn
                  label={open ? "Hide password" : "Show password"}
                  disabled={!pass}
                  onClick={() => flip(l.id)}
                >
                  {open ? <EyeOff {...ic} /> : <Eye {...ic} />}
                </IconBtn>
                <IconBtn
                  label={`Delete login for ${l.site}`}
                  onClick={() => {
                    passwords.delete(l.id);
                    edit(
                      (d) => void (d.logins = d.logins.filter((x) => x.id !== l.id)),
                      `Deleted login for ${l.site}`,
                    );
                  }}
                >
                  <Trash2 {...ic} />
                </IconBtn>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <Btn
                  className="h-7"
                  onClick={() => {
                    const line = `Test of ${l.site} waits for the login service to be connected`;
                    note(line);
                    toast(line);
                  }}
                >
                  Test Login
                </Btn>
                <span className="ml-auto text-xs text-offwhite/75">Auto-Approve</span>
                <Toggle
                  label={`Auto-approve ${l.site}`}
                  on={l.auto}
                  onChange={(on) =>
                    edit(
                      (d) => {
                        const x = d.logins.find((y) => y.id === l.id);
                        if (x) x.auto = on;
                      },
                      `Auto-approve ${on ? "on" : "off"} for ${l.site}`,
                    )
                  }
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function BrainTool({ agent }: Props) {
  const { desk, edit, note } = useDesk(agent.id);
  const [text, setText] = useState("");
  const [sure, setSure] = useState(false);
  const listening = useAyra((s) => s.mode === "listening");
  const add = (rule: string) => {
    const r = rule.trim();
    if (r) edit((d) => void d.rules.push(r), "Added a requirement");
  };

  return (
    <div className="space-y-2">
      <div role="radiogroup" aria-label="AI choice" className="grid grid-cols-5 gap-1">
        {AIS.map((a) => (
          <Btn
            key={a}
            role="radio"
            aria-checked={desk.ai === a}
            on={desk.ai === a}
            className="px-1 text-xs"
            onClick={() => edit((d) => void (d.ai = a), `${agent.name} now thinks with ${a}`)}
          >
            <span className="truncate">{a}</span>
          </Btn>
        ))}
      </div>
      <form
        className="flex gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          add(text);
          setText("");
        }}
      >
        <input
          className={FIELD}
          aria-label="Add requirement"
          placeholder="Add Requirement"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <IconBtn
          label={listening ? "Stop listening" : "Speak a requirement"}
          className={listening ? "size-9 text-mint" : "size-9"}
          onClick={() => (listening ? stopListening() : hear(add))}
        >
          <Mic {...ic} />
        </IconBtn>
        <IconBtn type="submit" label="Add requirement" className="size-9" disabled={!text.trim()}>
          <Plus {...ic} />
        </IconBtn>
      </form>
      <ul className="space-y-1">
        {desk.rules.map((r, i) => (
          <li
            key={`${i}-${r}`}
            className="flex items-center gap-1 rounded-xl border border-offwhite/16 py-0.5 pr-0.5 pl-2.5"
          >
            <span className="min-w-0 flex-1 text-[13px] leading-snug break-words">{r}</span>
            <IconBtn
              label="Remove requirement"
              onClick={() => edit((d) => void d.rules.splice(i, 1), "Removed a requirement")}
            >
              <X {...ic} />
            </IconBtn>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-2">
        <Btn
          on
          onClick={() => {
            note(`Brain saved: ${desk.ai}, ${desk.rules.length} requirements`);
            toast("Brain saved");
          }}
        >
          Save Brain
        </Btn>
        <Btn
          disabled={desk.rules.length === 0}
          onClick={() => {
            if (!sure) return setSure(true);
            edit((d) => void (d.rules = []), "Memory cleared");
            setSure(false);
          }}
          onBlur={() => setSure(false)}
        >
          {sure ? "Tap again to clear" : "Clear Memory"}
        </Btn>
      </div>
    </div>
  );
}

function isoDay(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

function when(t: DeskTask) {
  const day = t.day === isoDay(0) ? "Today" : t.day === isoDay(1) ? "Tomorrow" : t.day;
  return [day, t.time, t.repeat === "none" ? "" : t.repeat, t.paused ? "paused" : ""]
    .filter(Boolean)
    .join(" · ");
}

export function TaskTool({ agent }: Props) {
  const { desk, edit, note } = useDesk(agent.id);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [pick, setPick] = useState<"today" | "tomorrow" | "date">("today");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [repeat, setRepeat] = useState<DeskTask["repeat"]>("none");

  const save = (e: FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    const day = pick === "today" ? isoDay(0) : pick === "tomorrow" ? isoDay(1) : date;
    if (!name || !day) return;
    edit(
      (d) =>
        void d.tasks.push({
          id: crypto.randomUUID(),
          title: name,
          day,
          time,
          repeat,
          paused: false,
        }),
      `New task: ${name}`,
    );
    setTitle("");
    setAdding(false);
  };

  return (
    <div className="space-y-2">
      <Btn className="w-full" on={adding} aria-expanded={adding} onClick={() => setAdding(!adding)}>
        <Plus {...ic} /> New Task
      </Btn>
      {adding && (
        <form onSubmit={save} className="space-y-2">
          <input
            className={FIELD}
            aria-label="Task"
            placeholder={`What should ${agent.name} do?`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div role="radiogroup" aria-label="Day" className="grid grid-cols-3 gap-1">
            {(
              [
                ["today", "Today"],
                ["tomorrow", "Tomorrow"],
                ["date", "Pick Date"],
              ] as const
            ).map(([id, name]) => (
              <Btn
                key={id}
                role="radio"
                aria-checked={pick === id}
                on={pick === id}
                className="px-1"
                onClick={() => setPick(id)}
              >
                {name}
              </Btn>
            ))}
          </div>
          {pick === "date" && (
            <input
              type="date"
              className={FIELD}
              aria-label="Date"
              min={isoDay(0)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          )}
          <div role="group" aria-label="Repeat" className="grid grid-cols-3 gap-1">
            {REPEATS.map((r) => (
              <Btn
                key={r}
                aria-pressed={repeat === r}
                on={repeat === r}
                className="px-1 capitalize"
                onClick={() => setRepeat(repeat === r ? "none" : r)}
              >
                {r}
              </Btn>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <span className="shrink-0 text-offwhite/75">Set Time</span>
            <input
              type="time"
              className={FIELD}
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </label>
          <Btn
            type="submit"
            on
            className="w-full"
            disabled={!title.trim() || (pick === "date" && !date)}
          >
            Add Task
          </Btn>
        </form>
      )}
      <ul className="space-y-2">
        {desk.tasks.map((t) => (
          <li
            key={t.id}
            className="flex items-center gap-0.5 rounded-xl border border-offwhite/16 py-1 pr-1 pl-2.5"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{t.title}</p>
              <p className="truncate text-xs text-offwhite/60">{when(t)}</p>
            </div>
            <IconBtn
              label={`Run now: ${t.title}`}
              onClick={() => {
                const line = `Run now asked for "${t.title}". It runs when ${agent.name}'s working logic is connected`;
                note(line);
                toast(line);
              }}
            >
              <Play {...ic} />
            </IconBtn>
            <IconBtn
              label={`${t.paused ? "Resume" : "Pause"}: ${t.title}`}
              className={t.paused ? "text-mint" : undefined}
              onClick={() =>
                edit(
                  (d) => {
                    const x = d.tasks.find((y) => y.id === t.id);
                    if (x) x.paused = !t.paused;
                  },
                  `${t.paused ? "Resumed" : "Paused"} task: ${t.title}`,
                )
              }
            >
              <Pause {...ic} />
            </IconBtn>
            <IconBtn
              label={`Delete: ${t.title}`}
              onClick={() =>
                edit(
                  (d) => void (d.tasks = d.tasks.filter((x) => x.id !== t.id)),
                  `Deleted task: ${t.title}`,
                )
              }
            >
              <Trash2 {...ic} />
            </IconBtn>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MicTool({ agent, open }: Props) {
  const mode = useAyra((s) => s.mode);
  const heard = useAyra((s) => s.heard);
  const voice = useCeo((s) => s.prefs.voice);
  const quiet = useCeo((s) => s.quiet);
  const listening = mode === "listening";
  return (
    <div className="space-y-2">
      <Btn
        on={listening}
        className="h-10 w-full"
        onClick={() => (listening ? stopListening() : listen(open, agent.id))}
      >
        <Mic {...ic} />
        {listening ? "Listening" : "Tap to Speak"}
        {listening && (
          <span aria-hidden className="level flex h-3.5 items-center gap-[3px]">
            {[0, 140, 280].map((d) => (
              <span
                key={d}
                className="h-full w-[2px] rounded-full bg-lime"
                style={{ animationDelay: `${d}ms` }}
              />
            ))}
          </span>
        )}
      </Btn>
      {listening && heard && <p className="text-[13px] text-offwhite/75">{heard}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Btn
          disabled={mode === "idle"}
          onClick={() => {
            stopListening();
            hush();
          }}
        >
          <Square {...ic} /> Stop Voice
        </Btn>
        <Btn
          on={!voice}
          aria-pressed={!voice}
          onClick={() => {
            if (voice) hush();
            quiet((s) => void (s.prefs.voice = !voice));
          }}
        >
          {voice ? <Volume2 {...ic} /> : <VolumeX {...ic} />}
          {voice ? "Mute" : "Muted"}
        </Btn>
      </div>
    </div>
  );
}
