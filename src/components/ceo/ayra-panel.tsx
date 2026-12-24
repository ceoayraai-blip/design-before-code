import type { ReactNode } from "react";

import { AgentSidebar } from "@/components/agent/sidebar";
import { useGo } from "@/lib/ceo/nav";

import { AyraFigure } from "./ayra-figure";

const AYRA = { id: "ayra", name: "AYRA" };

/** AYRA's sidebar: the shared agent sidebar with her name and her living portrait. */
export function AyraPanel({ phone = false, corner }: { phone?: boolean; corner?: ReactNode }) {
  const go = useGo();
  return (
    <AgentSidebar
      agent={AYRA}
      avatar={<AyraFigure className="avatar-zone size-full" />}
      corner={corner}
      // On a phone the sidebar stays in front; a reply offers the page as a link instead.
      {...(phone ? {} : { open: go })}
    />
  );
}
