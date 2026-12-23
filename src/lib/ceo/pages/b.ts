import {
  bars,
  chat,
  fields,
  list,
  log,
  meters,
  page,
  stats,
  switches,
  terminal,
  type Page,
} from "../page";

/** Modules 16 to 30. All records are examples. */
export const B: Record<string, Page[]> = {
  extensions: [
    page(
      "installed",
      "Installed",
      switches("Extensions", [
        ["Spell and tone check", "Checks every message before it is sent", true],
        ["Auto summary", "Adds a short summary to long reports", true],
        ["Translation", "Hindi, English and Gujarati", true],
        ["Screenshot reader", "Reads text and tables from pictures", false],
        ["Cost guard", "Stops a task that passes its budget", true],
      ]),
    ),
    page(
      "store",
      "Find more",
      list(
        "Available extensions",
        [
          ["PDF reader", "Reads long PDF files page by page", "Free", "mint"],
          ["Spreadsheet helper", "Reads and writes sheets", "Free", "mint"],
          ["Image maker", "Creates pictures from a description", "Paid", "lime"],
          ["Voice notes", "Turns recordings into text", "Free", "mint"],
        ],
        { act: "Install" },
      ),
    ),
    page(
      "updates",
      "Updates",
      log("Extension changes", [
        ["Translation updated to version 2.4", "System", "Today, 6:00 AM", "good"],
        ["Screenshot reader switched off by AYRA", "AYRA", "Yesterday, 3:15 PM", "warn"],
        ["Cost guard installed", "AYRA", "9 Dec, 10:30 AM", "info"],
      ]),
    ),
  ],

  plugins: [
    page(
      "hub",
      "Hub",
      stats(["Installed", "8"], ["Running", "6"], ["Need an update", "2"]),
      list(
        "Plugins",
        [
          ["WhatsApp sender", "Messages to clients", "Running", "mint"],
          ["Invoice maker", "Creates PDF invoices", "Running", "mint"],
          ["Lead finder", "Finds new business contacts", "Update ready", "lime"],
          ["Sheet sync", "Keeps a spreadsheet in step", "Running", "mint"],
          ["Social poster", "Posts to social accounts", "Stopped", "plain"],
        ],
        { add: "Add plugin", act: "Open" },
      ),
    ),
    page(
      "permissions",
      "Permissions",
      switches("What WhatsApp sender may do", [
        ["Read contacts", "Names and numbers only", true],
        ["Send messages", "Only to approved clients", true],
        ["Send files", "Invoices and reports", false],
        ["Start conversations", "Without a request from an agent", false],
      ]),
    ),
    page(
      "activity",
      "Activity",
      bars("Plugin runs this week", [
        ["Mon", 42],
        ["Tue", 58],
        ["Wed", 51],
        ["Thu", 73],
        ["Fri", 64],
        ["Sat", 20],
        ["Sun", 8],
      ]),
    ),
  ],

  mcp: [
    page(
      "servers",
      "Servers",
      list(
        "MCP servers",
        [
          ["Files server", "12 tools, local", "Connected", "mint"],
          ["Calendar server", "6 tools, hosted", "Connected", "mint"],
          ["CRM server", "18 tools, hosted", "Sign-in needed", "lime"],
          ["Database server", "9 tools, hosted", "Offline", "red"],
        ],
        { add: "Add server", act: "Manage" },
      ),
    ),
    page(
      "tools",
      "Tools",
      switches("Tools from the Files server", [
        ["read_file", "Read a document", true],
        ["write_file", "Create or change a document", true],
        ["delete_file", "Remove a document", false],
        ["search_files", "Find documents by words", true],
      ]),
    ),
    page(
      "calls",
      "Calls",
      terminal("Latest tool calls", [
        "14:31:02  files.read_file      Forge   ok     42 ms",
        "14:31:20  files.write_file     Forge   ok     61 ms",
        "14:29:48  calendar.create      Orbit   ok    118 ms",
        "14:22:10  crm.find_contact     Nova    fail  sign-in needed",
        "14:20:33  files.search_files   Scout   ok     87 ms",
      ]),
    ),
  ],

  a2a: [
    page(
      "links",
      "Links",
      list(
        "Agent to agent links",
        [
          ["Nova ↔ Ledger", "Prices and invoices", "Open", "mint"],
          ["Forge ↔ Pixel", "Designs and builds", "Open", "mint"],
          ["Orbit ↔ everyone", "Plans and deadlines", "Open", "mint"],
          ["Halo ↔ Forge", "Bug reports", "Open", "mint"],
          ["Scout ↔ Ledger", "Not linked", "Closed", "plain"],
        ],
        { add: "Link two agents", act: "Change" },
      ),
    ),
    page(
      "messages",
      "Messages",
      chat(
        "Forge and Pixel",
        [
          ["Pixel", "Pricing page design is uploaded. Three plans, the middle one highlighted."],
          ["Forge", "Received. Do the plan names come from Ledger?"],
          ["Pixel", "Yes, final numbers arrive today."],
          ["Forge", "Then I build the layout now and fill the numbers in later."],
        ],
        "Step in as AYRA",
      ),
    ),
    page(
      "protocol",
      "Protocol",
      switches("How agents talk to each other", [
        ["Every hand-off names the next owner", "No work without an owner", true],
        ["Copy AYRA on hand-offs", "A short line, not the whole thread", true],
        ["Allow agents to ask for help", "From any linked agent", true],
        ["Allow agents to refuse work", "With a reason sent to AYRA", false],
      ]),
    ),
  ],

  brain: [
    page(
      "memory",
      "Memories",
      stats(["Memories", "248"], ["Shared", "61"], ["Added today", "7"]),
      list(
        "What AYRA remembers",
        [
          ["The Boss prefers short morning briefings", "AYRA, saved 2 Dec", "Pinned", "lime"],
          ["Zenith Traders pays on the 5th of each month", "Shared with Ledger and Nova", "Shared", "mint"],
          ["Launches happen on Mondays", "AYRA, saved 16 Dec"],
          ["Refunds always need a decision", "Shared with every agent", "Shared", "mint"],
        ],
        { add: "Add memory", act: "Edit" },
      ),
    ),
    page(
      "agents",
      "By agent",
      meters("How much each agent remembers", [
        ["AYRA", 90, "248 memories"],
        ["Nova", 45, "112 memories"],
        ["Forge", 60, "151 memories"],
        ["Ledger", 30, "74 memories"],
        ["Halo", 22, "53 memories"],
      ]),
    ),
    page(
      "rules",
      "Rules",
      switches("How BRAIN works", [
        ["Save new facts automatically", "From meetings, tasks and messages", true],
        ["Ask before saving personal details", "About clients or staff", true],
        ["Forget after 12 months", "Unless a memory is pinned", false],
        ["Share team memories", "Inside each team", true],
      ]),
    ),
  ],

  knowledge: [
    page(
      "library",
      "Library",
      list(
        "Collections",
        [
          ["Company handbook", "42 articles, updated 14 Dec", "Published", "mint"],
          ["Product guides", "118 articles, updated today", "Published", "mint"],
          ["Client answers", "76 articles, updated 11 Dec", "Published", "mint"],
          ["Pricing rules", "9 articles, updated yesterday", "Draft", "lime"],
        ],
        { add: "New collection", act: "Open" },
      ),
    ),
    page(
      "sources",
      "Sources",
      list(
        "Where knowledge comes from",
        [
          ["Uploaded documents", "312 files", "Synced", "mint"],
          ["Website pages", "64 pages, checked daily", "Synced", "mint"],
          ["Meeting minutes", "From AI Meetings", "Synced", "mint"],
          ["Shared drive", "Sign-in needed", "Paused", "lime"],
        ],
        { add: "Add source", act: "Sync" },
      ),
    ),
    page(
      "gaps",
      "Gaps",
      list("Questions agents could not answer", [
        ["What is the refund period for yearly plans?", "Asked 6 times by Halo", "No article", "red"],
        ["Which clients have a custom contract?", "Asked 3 times by Nova", "No article", "red"],
        ["How do we name release versions?", "Asked 2 times by Forge", "Out of date", "lime"],
      ]),
    ),
  ],

  browser: [
    page(
      "sessions",
      "Sessions",
      list(
        "Open browser sessions",
        [
          ["Scout", "Comparing prices on 4 websites", "Working", "mint"],
          ["Nova", "Filling a supplier form", "Waiting for you", "lime"],
          ["Halo", "Checking the help centre", "Working", "mint"],
        ],
        { add: "New session", act: "Watch", mono: true },
      ),
    ),
    page(
      "live",
      "Live view",
      terminal("Scout's browser", [
        "open   https://example.com/pricing",
        "read   3 plans found: Basic, Pro, Business",
        "click  'Compare all features'",
        "read   table with 24 rows copied",
        "open   https://example.org/plans",
      ]),
    ),
    page(
      "rules",
      "Rules",
      switches("What agents may do in a browser", [
        ["Open any public website", "Reading only", true],
        ["Sign in to saved accounts", "Only accounts registered in KEY", true],
        ["Submit forms", "Asks AYRA first", false],
        ["Download files", "Scanned before use", true],
        ["Make payments", "Never without a decision", false],
      ]),
    ),
  ],

  computer: [
    page(
      "machines",
      "Machines",
      list(
        "Virtual computers",
        [
          ["Workstation 1", "Forge, 4 cores, 8 GB", "Running", "mint"],
          ["Workstation 2", "Pixel, 2 cores, 4 GB", "Running", "mint"],
          ["Research box", "Scout, 2 cores, 4 GB", "Sleeping", "plain"],
          ["Build server", "Shared, 8 cores, 16 GB", "Running", "mint"],
        ],
        { add: "New computer", act: "Open" },
      ),
    ),
    page(
      "usage",
      "Usage",
      meters("Workstation 1", [
        ["Processor", 46, "46%"],
        ["Memory", 71, "5.7 of 8 GB"],
        ["Disk", 38, "19 of 50 GB"],
        ["Network", 12, "Low"],
      ]),
    ),
    page(
      "screen",
      "Screen",
      terminal("Workstation 1, what Forge sees", [
        "window  Code editor: session.ts",
        "window  Terminal: tests running",
        "window  Browser: preview of the client portal",
        "pointer idle for 4 seconds",
      ]),
    ),
  ],

  terminal: [
    page(
      "shell",
      "Shell",
      terminal(
        "Workstation 1",
        [
          "forge@workstation-1:~/client-portal$ git status",
          "On branch fix/sign-in",
          "  modified:   src/auth/session.ts",
          "forge@workstation-1:~/client-portal$ npm test",
          "  48 passed, 0 failed (6.2 s)",
        ],
        "Type a command",
      ),
    ),
    page(
      "sessions",
      "Sessions",
      list(
        "Terminal sessions",
        [
          ["client-portal", "Forge, Workstation 1", "Active", "mint"],
          ["website", "Pixel, Workstation 2", "Idle", "plain"],
          ["build", "Shared, Build server", "Active", "mint"],
        ],
        { add: "New session", act: "Attach" },
      ),
    ),
    page(
      "safety",
      "Safety",
      switches("Commands that need AYRA", [
        ["Deleting folders", "Anything that removes many files", true],
        ["Installing software", "New packages and programs", false],
        ["Changing access rights", "Users and permissions", true],
        ["Publishing a release", "Goes through Decision Management", true],
      ]),
    ),
  ],

  code: [
    page(
      "run",
      "Run",
      [
        terminal(
          "Script",
          [
            "const orders = await load('orders.csv');",
            "const total = orders.reduce((n, o) => n + o.amount, 0);",
            "console.log(`Orders: ${orders.length}, total: ${total}`);",
          ],
          "Describe what to run",
        ),
        terminal("Result", ["Orders: 128, total: 412600", "Finished in 0.4 s, memory 38 MB"]),
      ],
    ),
    page(
      "runs",
      "History",
      list(
        "Recent runs",
        [
          ["Sum of December orders", "Ledger, 0.4 s", "Passed", "mint"],
          ["Resize 40 product pictures", "Pixel, 12 s", "Passed", "mint"],
          ["Import contacts", "Nova, stopped at row 212", "Failed", "red"],
          ["Client portal tests", "Forge, 6.2 s", "Passed", "mint"],
        ],
        { act: "Run again" },
      ),
    ),
    page(
      "limits",
      "Limits",
      fields("Safe box limits", [
        ["Longest run", "5 minutes"],
        ["Memory", "512 MB"],
        ["Internet access", "Off"],
        ["Languages", "JavaScript, Python"],
      ]),
    ),
  ],

  debug: [
    page(
      "issues",
      "Issues",
      stats(["Open", "5"], ["Fixed this week", "11"], ["Critical", "1"]),
      list(
        "Open issues",
        [
          ["Sign-in fails after one hour", "Client portal, Forge", "Critical", "red"],
          ["Pricing page is slow on phones", "Website, Pixel", "Medium", "lime"],
          ["Wrong date on invoices", "Invoice maker, Ledger", "Medium", "lime"],
          ["Typo in the welcome email", "Nova", "Low", "plain"],
        ],
        { add: "Report issue", act: "Open" },
      ),
    ),
    page(
      "trace",
      "Trace",
      terminal("Sign-in fails after one hour", [
        "error  TokenExpired at session.refresh (session.ts:48)",
        "  at  auth.guard (guard.ts:17)",
        "  at  router.load (router.ts:92)",
        "cause  the token is refreshed after it expires",
        "fix    refresh five minutes before expiry (in review)",
      ]),
    ),
    page(
      "builds",
      "Builds",
      log("Builds and tests", [
        ["Client portal build passed, 48 tests", "Forge", "Today, 2:40 PM", "good"],
        ["Website build failed: missing image", "Pixel", "Today, 12:02 PM", "critical"],
        ["Client portal build passed, 46 tests", "Forge", "Yesterday, 5:10 PM", "good"],
      ]),
    ),
  ],

  documents: [
    page(
      "files",
      "Documents",
      list(
        "All documents",
        [
          ["Proposal, Zenith Traders.pdf", "Nova, 1.2 MB, today", "Draft", "lime"],
          ["Launch plan.docx", "Orbit, 340 KB, today", "Final", "mint"],
          ["Month-end report.xlsx", "Ledger, 88 KB, yesterday", "Final", "mint"],
          ["Brand guide.pdf", "Pixel, 4.6 MB, 2 Dec", "Final", "mint"],
        ],
        { add: "Upload", act: "Open" },
      ),
    ),
    page(
      "folders",
      "Folders",
      list(
        "Folders",
        [
          ["Clients", "64 documents"],
          ["Finance", "112 documents"],
          ["Projects", "208 documents"],
          ["Templates", "17 documents"],
        ],
        { add: "New folder", act: "Open" },
      ),
    ),
    page(
      "versions",
      "Versions",
      log("Proposal, Zenith Traders.pdf", [
        ["Version 4: discount changed to 10%", "Nova", "Today, 1:10 PM", "info"],
        ["Version 3: checked by Ledger", "Ledger", "Today, 11:30 AM", "good"],
        ["Version 2: design applied", "Pixel", "Yesterday, 4:00 PM", "info"],
        ["Version 1: first draft", "Nova", "Yesterday, 10:15 AM", "info"],
      ]),
    ),
  ],

  research: [
    page(
      "search",
      "Search",
      [
        fields("Ask a research question", [
          ["Question", "What do competitors charge per user?"],
          ["Give to", "Scout"],
          ["Depth", "Thorough"],
        ]),
        list("Results", [
          ["Competitor A pricing", "example.com, three plans from 499 to 2,999", "Source", "iris"],
          ["Competitor B pricing", "example.org, per-user price, yearly discount", "Source", "iris"],
          ["Industry price report", "example.net, average price rose 8%", "Source", "iris"],
        ]),
      ],
    ),
    page(
      "reports",
      "Reports",
      list(
        "Finished research",
        [
          ["Competitor pricing", "Scout, 12 sources", "Ready", "mint"],
          ["Best time to send emails", "Scout, 7 sources", "Ready", "mint"],
          ["Payment gateways compared", "Ledger, 9 sources", "In progress", "lime"],
        ],
        { act: "Read" },
      ),
    ),
    page(
      "sources",
      "Sources",
      switches("Where agents may search", [
        ["The open web", "Any public page", true],
        ["News", "Last 30 days first", true],
        ["Our Knowledge Base", "Always searched first", true],
        ["Paid databases", "Costs per search", false],
      ]),
    ),
  ],

  models: [
    page(
      "models",
      "Models",
      list(
        "AI models in use",
        [
          ["Large reasoning model", "AYRA, Forge", "Default", "lime"],
          ["Fast everyday model", "Nova, Halo, Orbit", "Active", "mint"],
          ["Vision model", "Pixel", "Active", "mint"],
          ["Small low-cost model", "Helper agents", "Active", "mint"],
        ],
        { add: "Add model", act: "Settings" },
      ),
    ),
    page(
      "routing",
      "Routing",
      fields("Which model does which work", [
        ["Planning and decisions", "Large reasoning model"],
        ["Messages and replies", "Fast everyday model"],
        ["Pictures and screenshots", "Vision model"],
        ["If a model fails", "Try the next one"],
      ]),
    ),
    page(
      "cost",
      "Usage and cost",
      stats(["Requests today", "1,842"], ["Tokens today", "3.6M"], ["Average reply", "2.1s"]),
      bars("Requests by model", [
        ["Large", 320],
        ["Fast", 1180],
        ["Vision", 96],
        ["Small", 246],
      ]),
    ),
  ],

  providers: [
    page(
      "providers",
      "Providers",
      list(
        "AI providers",
        [
          ["Provider A", "4 models, primary", "Connected", "mint"],
          ["Provider B", "3 models, backup", "Connected", "mint"],
          ["Provider C", "2 models", "Key missing", "lime"],
          ["Local models", "On the build server", "Offline", "red"],
        ],
        { add: "Add provider", act: "Manage" },
      ),
    ),
    page(
      "keys",
      "Keys and limits",
      fields("Provider A", [
        ["Key", "Saved, ends in 4f2a"],
        ["Monthly budget", "25,000"],
        ["Requests per minute", "600"],
        ["Alert at", "80% of budget"],
      ]),
    ),
    page(
      "health",
      "Health",
      meters("Today", [
        ["Provider A, uptime", 99, "99.9%"],
        ["Provider B, uptime", 97, "97.4%"],
        ["Budget used", 62, "15,500 of 25,000"],
        ["Rate limit used", 34, "204 of 600 per minute"],
      ]),
    ),
  ],
};
