import { useState } from "react";

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MODULES } from "@/lib/ceo/modules";
import { useGo, useTell } from "@/lib/ceo/nav";

type Hit = { id: string; name: string; note: string; view: string; icon: string };

/** Search across modules and their pages, and hand anything else to AYRA. */
export function CommandCenter({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [q, setQ] = useState("");
  const go = useGo();
  const tell = useTell();
  const done = (fn: () => void) => {
    onOpenChange(false);
    setQ("");
    fn();
  };
  const modules: Hit[] = MODULES.map((m) => ({
    id: m.id,
    name: m.name,
    note: `Module ${m.n}`,
    view: m.id,
    icon: m.icon,
  }));
  const pages: Hit[] = MODULES.flatMap((m) =>
    m.subs.length > 1
      ? m.subs.map((x) => ({
          id: `${m.id}/${x.id}`,
          name: x.name,
          note: m.name,
          view: `${m.id}/${x.id}`,
          icon: m.icon,
        }))
      : [],
  );
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (h: Hit) => words.every((w) => `${h.name} ${h.note}`.toLowerCase().includes(w));
  const foundModules = modules.filter(match).slice(0, q ? 6 : 9);
  const foundPages = q ? pages.filter(match).slice(0, 8) : [];
  const row = (h: Hit) => (
    <CommandItem
      key={h.id}
      value={h.id}
      onSelect={() => done(() => go(h.view))}
      className="gap-3 rounded-lg px-3 py-2.5"
    >
      <img src={h.icon} alt="" className="size-7 object-contain" />
      <span className="min-w-0 truncate font-medium">{h.name}</span>
      <span className="ml-auto shrink-0 text-sm text-muted-foreground">{h.note}</span>
    </CommandItem>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-xl translate-y-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Search or give an instruction</DialogTitle>
        <DialogDescription className="sr-only">
          Find a module or page, or tell AYRA what to do.
        </DialogDescription>
        <Command shouldFilter={false}>
          <CommandInput
            value={q}
            onValueChange={setQ}
            placeholder="Search or give an instruction"
            className="h-14 text-base"
          />
          <CommandList className="max-h-[60dvh] p-2">
            {foundModules.length > 0 && (
              <CommandGroup heading="Modules">{foundModules.map(row)}</CommandGroup>
            )}
            {foundPages.length > 0 && (
              <CommandGroup heading="Pages">{foundPages.map(row)}</CommandGroup>
            )}
            {q.trim() && (
              <CommandGroup heading="AYRA">
                <CommandItem
                  value="ask-ayra"
                  onSelect={() => done(() => tell(q))}
                  className="rounded-lg px-3 py-2.5 font-medium"
                >
                  Tell AYRA: "{q.trim()}"
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
