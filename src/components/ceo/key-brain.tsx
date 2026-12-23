import { Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCeo } from "@/lib/ceo/store";

import { soon } from "./blocks";
import { Monogram, Pill, Row, SwitchRow } from "./kit";

// Example records until KEY and BRAIN are connected.
const ACCOUNTS: [string, string, string][] = [
  ["Company email", "ayra@softwarevala.example", "Nova, Halo"],
  ["Accounting", "accounts@softwarevala.example", "Ledger"],
  ["Code hosting", "dev@softwarevala.example", "Forge"],
];
const MEMORIES: [string, string][] = [
  ["The Boss prefers short morning briefings", "Saved 2 Dec"],
  ["Launches happen on Mondays", "Saved 16 Dec"],
  ["Refunds always need a decision", "Shared with every agent"],
  ["Zenith Traders pays on the 5th of each month", "Shared with Ledger and Nova"],
];

export function KeyPanel() {
  const { keyOn, quiet } = useCeo();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
      <ul>
        <SwitchRow
          title="KEY"
          detail={keyOn ? "Chosen agents may use these accounts" : "No agent may use any account"}
          on={keyOn}
          onChange={(on) => quiet((s) => void (s.keyOn = on))}
        />
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">
        The accounts AYRA and her agents may sign in to. Passwords need secure storage connected
        first.
      </p>
      <Button size="sm" className="mt-4" onClick={soon}>
        Add account
      </Button>
      <ul className="mt-4">
        {ACCOUNTS.map(([label, login, access]) => (
          <Row
            key={label}
            lead={<Monogram name={label} on={keyOn} />}
            title={label}
            detail={
              <>
                {login}
                <br />
                Used by {access}
              </>
            }
            tag={<Pill tone="iris">Example</Pill>}
          />
        ))}
      </ul>
    </div>
  );
}

export function BrainPanel() {
  const { brainOn, quiet } = useCeo();
  const [q, setQ] = useState("");
  const hits = MEMORIES.filter((m) => m[0].toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
      <ul>
        <SwitchRow
          title="BRAIN"
          detail={brainOn ? "AYRA saves and uses memories" : "Memories are kept but not used"}
          on={brainOn}
          onChange={(on) => quiet((s) => void (s.brainOn = on))}
        />
      </ul>
      <div className="mt-4 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search memories"
            placeholder="Search memories"
            className="pl-9"
          />
        </div>
        <Button onClick={soon}>Add</Button>
      </div>
      {hits.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">No memory matches that.</p>
      )}
      <ul className="mt-4">
        {hits.map(([text, note]) => (
          <Row key={text} title={text} detail={note} tag={<Pill tone="iris">Example</Pill>} />
        ))}
      </ul>
    </div>
  );
}
