import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CeoShell } from "@/components/ceo/shell";

const title = "AYRA AI CEO | Software Vala";
const description =
  "AYRA's command workspace: 45 modules to organise agents, meetings, tasks, projects, tools, memory and reporting to the Boss.";

export const Route = createFileRoute("/")({
  // v: the open page. On a phone, no v means AYRA fills the screen. split: the page beside it.
  validateSearch: z.object({
    v: z.string().optional().catch(undefined),
    split: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CeoShell,
});
