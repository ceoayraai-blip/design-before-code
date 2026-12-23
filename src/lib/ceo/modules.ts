import { PAGES } from "./pages";

/** The 3D icon of each module, by module id. */
const ICONS = import.meta.glob<string>("../../assets/icon-*.webp.asset.json", {
  eager: true,
  import: "url",
});
const iconOf = (id: string) => ICONS[`../../assets/icon-${id}.webp.asset.json`] ?? "";

export type CeoModule = {
  id: string;
  n: string;
  name: string;
  short: string;
  icon: string;
  subs: { id: string; name: string }[];
};

/** The 45 modules of the AYRA AI CEO role, in the Boss's order: id, name, short name. */
const LIST: [string, string, string][] = [
  ["overview", "CEO Overview", "Overview"],
  ["org", "Agent Organization", "Organization"],
  ["agents", "Agent Management", "Agents"],
  ["profiles", "Agent Profiles", "Profiles"],
  ["comms", "Agent Communication", "Messages"],
  ["rooms", "Discussion Rooms", "Rooms"],
  ["meetings", "AI Meetings", "Meetings"],
  ["calendar", "Meeting Calendar", "Calendar"],
  ["delegation", "Task Delegation", "Delegation"],
  ["live", "Live Execution", "Live"],
  ["process", "Process Groups", "Processes"],
  ["projects", "Project Management", "Projects"],
  ["workspace", "Project Workspace", "Workspace"],
  ["skills", "Skills Management", "Skills"],
  ["tools", "Tools Management", "Tools"],
  ["extensions", "Extensions", "Extensions"],
  ["plugins", "Plugin Hub", "Plugins"],
  ["mcp", "MCP Integration", "MCP"],
  ["a2a", "A2A Communication", "A2A"],
  ["brain", "BRAIN & Memory", "BRAIN"],
  ["knowledge", "Knowledge Base", "Knowledge"],
  ["browser", "Browser Control", "Browser"],
  ["computer", "Virtual Computer", "Computer"],
  ["terminal", "Terminal", "Terminal"],
  ["code", "Code Execution", "Code"],
  ["debug", "Development & Debugging", "Debugging"],
  ["documents", "Document Management", "Documents"],
  ["research", "Research & Web Search", "Research"],
  ["models", "Model Management", "Models"],
  ["providers", "AI Provider Management", "Providers"],
  ["voice", "Voice & Speech", "Voice"],
  ["api", "API Management", "API"],
  ["scheduler", "Scheduler & Automation", "Scheduler"],
  ["queue", "Message Queue", "Queue"],
  ["monitoring", "System Monitoring", "Monitoring"],
  ["logs", "Execution Logs", "Logs"],
  ["history", "Workspace History", "History"],
  ["snapshots", "Snapshots & Rollback", "Snapshots"],
  ["backup", "Backup & Recovery", "Backup"],
  ["agentsettings", "Agent Settings", "Agent settings"],
  ["integrations", "Integration Settings", "Integrations"],
  ["analytics", "Performance Analytics", "Analytics"],
  ["reports", "Agent Reports", "Reports"],
  ["decisions", "Decision Management", "Decisions"],
  ["boss", "CEO ↔ Boss Communication", "Boss"],
];

export const MODULES: CeoModule[] = LIST.map(([id, name, short], i) => ({
  id,
  n: String(i + 1).padStart(2, "0"),
  name,
  short,
  icon: iconOf(id),
  subs: (PAGES[id] ?? []).map((p) => ({ id: p.id, name: p.name })),
}));

export const HOME = "overview";
export const moduleById = (id: string) => MODULES.find((m) => m.id === id);

type ViewInfo = {
  view: string;
  module: CeoModule | undefined;
  sub: { id: string; name: string } | undefined;
};

/** A view is "preferences" or "<module>/<page>"; anything else is the CEO Overview. */
export function readView(view: string): ViewInfo {
  if (view === "preferences") return { view, module: undefined, sub: undefined };
  const [id = "", subId] = view.split("/");
  const module = moduleById(id) ?? moduleById(HOME);
  const sub = module?.subs.find((s) => s.id === subId) ?? module?.subs[0];
  return { view: sub ? `${module?.id}/${sub.id}` : (module?.id ?? HOME), module, sub };
}

export function viewTitle(view: string) {
  const v = readView(view);
  if (!v.module) return "Preferences";
  return v.sub && v.module.subs.length > 1 ? `${v.module.short}: ${v.sub.name}` : v.module.name;
}
