import {
  bars,
  board,
  calendar,
  chat,
  fields,
  list,
  log,
  meters,
  page,
  stats,
  switches,
  terminal,
  tree,
  type Page,
} from "../page";

/** Modules 01 to 15. All records are examples. */
export const A: Record<string, Page[]> = {
  overview: [page("main", "Overview")],

  org: [
    page(
      "chart",
      "Org chart",
      stats(["Agents", "7", "in 6 teams"], ["Reporting lines", "9"], ["Open seats", "2"]),
      tree("Who reports to whom", [
        "AYRA",
        "AI CEO",
        [
          ["Orbit", "Operations", [["Halo", "Customer support"]]],
          ["Ledger", "Finance"],
          ["Nova", "Sales", [["Scout", "Research"]]],
          ["Forge", "Development", [["Pixel", "Design"]]],
        ],
      ]),
    ),
    page(
      "teams",
      "Teams",
      list(
        "Teams",
        [
          ["Operations", "Orbit, Halo", "2 agents", "mint"],
          ["Revenue", "Nova, Scout", "2 agents", "mint"],
          ["Product", "Forge, Pixel", "2 agents", "mint"],
          ["Finance", "Ledger", "1 agent", "plain"],
        ],
        { add: "Add team", act: "Edit" },
      ),
    ),
    page(
      "ranks",
      "Ranks",
      list(
        "Levels of authority",
        [
          ["CEO", "Decides, delegates and reports to the Boss", "Level 1", "lime"],
          ["Lead agent", "Runs a team and may delegate inside it", "Level 2", "mint"],
          ["Specialist agent", "Does assigned work with its own tools", "Level 3", "plain"],
          ["Helper agent", "Short-lived, created for one task", "Level 4", "plain"],
        ],
        { act: "Edit" },
      ),
    ),
  ],

  agents: [
    page(
      "registry",
      "All agents",
      stats(["On", "6"], ["Off", "1"], ["Working now", "4"], ["Waiting", "2"]),
      list(
        "Agents",
        [
          ["Nova", "Sales, 2 tasks running", "On", "mint"],
          ["Ledger", "Finance, idle", "On", "mint"],
          ["Orbit", "Operations, 1 task running", "On", "mint"],
          ["Pixel", "Design, 1 task running", "On", "mint"],
          ["Forge", "Development, waiting for review", "On", "mint"],
          ["Halo", "Customer support, retrying", "Attention", "lime"],
          ["Scout", "Research, switched off", "Off", "plain"],
        ],
        { add: "Create agent", act: "Manage", mono: true },
      ),
    ),
    page(
      "create",
      "Create",
      [
        fields("New agent", [
          ["Name", "Atlas"],
          ["Role", "Marketing"],
          ["Reports to", "Nova"],
          ["Model", "Default"],
        ]),
        switches("Starting abilities", [
          ["Write messages", "Emails, replies and notes", true],
          ["Research", "Search and read the web", true],
          ["Build software", "Write and run code", false],
          ["Use the browser", "Open and act on websites", false],
        ]),
      ],
    ),
    page(
      "lifecycle",
      "Lifecycle",
      log("Started, paused and retired", [
        ["Scout was switched off", "AYRA", "Today, 10:12 AM", "warn"],
        ["Halo was restarted after an error", "System", "Today, 9:50 AM", "critical"],
        ["Pixel was created", "AYRA", "12 Dec, 3:30 PM", "good"],
        ["Helper agent Echo was retired", "Orbit", "10 Dec, 11:00 AM", "info"],
      ]),
    ),
  ],

  profiles: [
    page(
      "cards",
      "Profiles",
      list(
        "Agent profiles",
        [
          ["Nova", "Sales. Warm, persuasive, short sentences", "14 skills", "mint"],
          ["Ledger", "Finance. Exact, cautious, numbers first", "9 skills", "mint"],
          ["Orbit", "Operations. Organised, direct, deadline driven", "11 skills", "mint"],
          ["Pixel", "Design. Visual, curious, asks for references", "8 skills", "mint"],
          ["Forge", "Development. Precise, tests before it reports", "16 skills", "mint"],
          ["Halo", "Customer support. Patient, clear, friendly", "7 skills", "mint"],
        ],
        { act: "Open", mono: true },
      ),
    ),
    page(
      "persona",
      "Persona",
      [
        fields("Nova's persona", [
          ["Display name", "Nova"],
          ["Role", "Sales"],
          ["Tone of voice", "Warm and persuasive"],
          ["Goal", "Win and keep clients"],
          ["Never does", "Promise a price without approval"],
        ]),
        meters("Strengths", [
          ["Writing", 92, "Excellent"],
          ["Research", 74, "Good"],
          ["Negotiation", 81, "Very good"],
          ["Numbers", 48, "Fair"],
        ]),
      ],
    ),
    page(
      "record",
      "Track record",
      stats(["Tasks done", "184"], ["Success rate", "96%"], ["Average time", "14m"]),
      bars("Tasks finished per week", [
        ["W1", 18],
        ["W2", 24],
        ["W3", 21],
        ["W4", 30],
        ["W5", 27],
        ["W6", 34],
      ]),
    ),
  ],

  comms: [
    page(
      "inbox",
      "Inbox",
      [
        list(
          "Conversations",
          [
            ["Nova", "The proposal is ready for your review", "2 new", "lime"],
            ["Forge", "Build passed, deploying to preview", "1 new", "lime"],
            ["Ledger", "Month-end numbers are attached", "Read", "plain"],
            ["Halo", "Mail service is back", "Read", "plain"],
          ],
          { mono: true, act: "Open" },
        ),
        chat(
          "Nova",
          [
            ["Nova", "The proposal for Zenith Traders is ready for your review."],
            ["me", "Good. What price did you quote?"],
            ["Nova", "The standard plan with a 10% first-year discount, waiting for approval."],
            ["me", "Send it to Decision Management and copy Ledger."],
          ],
          "Message Nova",
        ),
      ],
    ),
    page(
      "broadcast",
      "Broadcast",
      [
        fields("Message every agent", [
          ["Subject", "Launch moved to Monday"],
          ["Message", "Finish open work by Friday evening"],
          ["Send to", "All agents that are on"],
        ]),
        log("Earlier broadcasts", [
          ["Holiday schedule for next week", "AYRA", "18 Dec, 9:00 AM", "info"],
          ["New rule: every refund needs a decision", "AYRA", "11 Dec, 5:10 PM", "warn"],
        ]),
      ],
    ),
    page(
      "rules",
      "Rules",
      switches("Who may message whom", [
        ["Agents may message AYRA", "Always on", true],
        ["Agents may message each other", "Inside their own team", true],
        ["Agents may message other teams", "Through their lead agent only", false],
        ["Agents may message the Boss", "Only through AYRA", false],
      ]),
    ),
  ],

  rooms: [
    page(
      "rooms",
      "Rooms",
      list(
        "Open rooms",
        [
          ["Launch plan", "Orbit, Forge, Pixel, Nova", "Active", "mint"],
          ["Pricing review", "Nova, Ledger", "Active", "mint"],
          ["Support backlog", "Halo, Orbit", "Quiet", "plain"],
          ["Website redesign", "Pixel, Forge", "Closed", "plain"],
        ],
        { add: "Open a room", act: "Enter" },
      ),
    ),
    page(
      "thread",
      "Discussion",
      chat(
        "Launch plan",
        [
          ["Orbit", "We have three open items before launch: sign-in, pricing page and the email template."],
          ["Forge", "Sign-in fix is in review. I need two hours after approval."],
          ["Pixel", "Pricing page design is done, waiting for the final numbers."],
          ["Nova", "Numbers come from Ledger today."],
          ["me", "Then Monday is realistic. Orbit, write it up as a decision for the Boss."],
        ],
        "Speak in this room",
      ),
    ),
    page(
      "outcomes",
      "Outcomes",
      list("What the rooms concluded", [
        ["Move the launch to Monday", "Launch plan, sent to Decision Management", "Decision", "lime"],
        ["Keep the 10% first-year discount", "Pricing review", "Agreed", "mint"],
        ["Add a second support agent", "Support backlog", "Proposed", "iris"],
      ]),
    ),
  ],

  meetings: [
    page(
      "live",
      "Live meeting",
      stats(["In the meeting", "5"], ["Agenda", "2 of 4"], ["Time", "18m"]),
      [
        chat(
          "Weekly review",
          [
            ["AYRA", "Item 2: delivery status. Forge, go ahead."],
            ["Forge", "Client portal build passed. One sign-in fix is in review."],
            ["Ledger", "Costs are 6% under plan this month."],
          ],
          "Speak in the meeting",
        ),
        list("Agenda", [
          ["Last week's actions", "All done", "Done", "mint"],
          ["Delivery status", "Forge, Pixel", "Now", "lime"],
          ["Sales pipeline", "Nova", "Next", "plain"],
          ["Decisions for the Boss", "AYRA", "Next", "plain"],
        ]),
      ],
    ),
    page(
      "minutes",
      "Minutes",
      list(
        "Past meetings",
        [
          ["Weekly review", "16 Dec, 5 decisions, 7 actions", "Minutes ready", "mint"],
          ["Pricing review", "14 Dec, 2 decisions, 3 actions", "Minutes ready", "mint"],
          ["Support stand-up", "13 Dec, 0 decisions, 2 actions", "Minutes ready", "mint"],
        ],
        { act: "Read" },
      ),
    ),
    page(
      "actions",
      "Action items",
      list(
        "Follow-ups from meetings",
        [
          ["Send final prices to Pixel", "Ledger, due today", "Open", "lime"],
          ["Approve the sign-in fix", "AYRA, due today", "Open", "lime"],
          ["Draft the launch email", "Nova, due Friday", "Open", "plain"],
          ["Close old support tickets", "Halo, done yesterday", "Done", "mint"],
        ],
        { act: "Mark done" },
      ),
    ),
  ],

  calendar: [
    page(
      "month",
      "Calendar",
      calendar("This month", [
        [3, "Stand-up"],
        [8, "Pricing"],
        [12, "Review"],
        [16, "Review"],
        [19, "Launch"],
        [23, "Review"],
        [27, "Planning"],
      ]),
    ),
    page(
      "upcoming",
      "Upcoming",
      list(
        "Next meetings",
        [
          ["Weekly review", "Today, 4:00 PM, 45 minutes, 5 agents", "Today", "lime"],
          ["Launch check", "Tomorrow, 11:00 AM, 30 minutes, 4 agents", "Tomorrow", "mint"],
          ["Boss briefing", "Friday, 10:00 AM, 20 minutes, AYRA and the Boss", "Friday", "plain"],
          ["Quarter planning", "27 Dec, 2:00 PM, 90 minutes, everyone", "27 Dec", "plain"],
        ],
        { add: "Schedule meeting", act: "Open" },
      ),
    ),
    page(
      "rules",
      "Scheduling rules",
      switches("How AYRA schedules", [
        ["Avoid overlaps", "No agent is booked twice at the same time", true],
        ["Working hours only", "9:00 AM to 7:00 PM", true],
        ["Ask before booking the Boss", "Goes through CEO ↔ Boss Communication", true],
        ["Send the agenda a day before", "To everyone invited", false],
      ]),
    ),
  ],

  delegation: [
    page(
      "board",
      "Board",
      board(
        ["To assign", [["Write the launch email", "No owner yet"], ["Check server costs", "No owner yet"]]],
        ["Assigned", [["Design the pricing page", "Pixel, tomorrow"], ["Summarise competitor pricing", "Scout, Friday"]]],
        ["In progress", [["Fix sign-in on the client portal", "Forge, today"], ["Prepare the weekly plan", "Orbit, today"]]],
        ["To check", [["Proposal for Zenith Traders", "Nova"]]],
        ["Done", [["Month-end numbers", "Ledger"], ["Close old tickets", "Halo"]]],
      ),
    ),
    page(
      "assign",
      "Assign",
      [
        fields("Delegate a task", [
          ["Task", "Write the launch email"],
          ["Give to", "Nova"],
          ["Due", "Friday"],
          ["Must be checked by", "AYRA"],
        ]),
        meters("Workload", [
          ["Nova", 70, "3 tasks"],
          ["Forge", 85, "4 tasks"],
          ["Pixel", 40, "2 tasks"],
          ["Ledger", 20, "1 task"],
          ["Halo", 55, "2 tasks"],
        ]),
      ],
    ),
    page(
      "rules",
      "Rules",
      switches("How work is handed out", [
        ["Match the task to skills", "Only agents with the needed skill are offered", true],
        ["Balance the workload", "Prefer the least busy agent", true],
        ["Let lead agents delegate further", "Inside their own team", true],
        ["Escalate after two failures", "Back to AYRA with the reason", false],
      ]),
    ),
  ],

  live: [
    page(
      "now",
      "Running now",
      stats(["Running", "4"], ["Queued", "3"], ["Waiting for input", "1"], ["Failed today", "1"]),
      meters("Tasks in progress", [
        ["Fix sign-in on the client portal, Forge", 78, "Step 7 of 9"],
        ["Prepare the weekly plan, Orbit", 45, "Step 4 of 9"],
        ["Design the pricing page, Pixel", 62, "Step 5 of 8"],
        ["Reply to support requests, Halo", 25, "3 of 12"],
      ]),
    ),
    page(
      "stream",
      "Step stream",
      terminal("Forge, fix sign-in on the client portal", [
        "14:31:02  read  src/auth/session.ts",
        "14:31:09  think the token is refreshed after it expires",
        "14:31:20  edit  src/auth/session.ts (+12 -4)",
        "14:31:41  run   tests: 48 passed",
        "14:32:03  wait  review requested from AYRA",
      ]),
    ),
    page(
      "controls",
      "Controls",
      list(
        "Take control of a task",
        [
          ["Fix sign-in on the client portal", "Forge, waiting for review", "Waiting", "lime"],
          ["Prepare the weekly plan", "Orbit, running", "Running", "mint"],
          ["Design the pricing page", "Pixel, running", "Running", "mint"],
          ["Sync mail folders", "Halo, failed after 2 tries", "Failed", "red"],
        ],
        { act: "Pause" },
      ),
    ),
  ],

  process: [
    page(
      "groups",
      "Groups",
      list(
        "Process groups",
        [
          ["Client onboarding", "6 steps, Nova, Ledger, Halo", "Active", "mint"],
          ["Release a build", "5 steps, Forge, Pixel", "Active", "mint"],
          ["Month-end close", "8 steps, Ledger", "Scheduled", "plain"],
          ["Support escalation", "4 steps, Halo, Orbit", "Paused", "lime"],
        ],
        { add: "New group", act: "Open" },
      ),
    ),
    page(
      "steps",
      "Steps",
      list("Client onboarding", [
        ["1. Welcome message", "Nova", "Done", "mint"],
        ["2. Collect documents", "Halo", "Done", "mint"],
        ["3. Create the account", "Forge", "Running", "lime"],
        ["4. First invoice", "Ledger", "Waiting", "plain"],
        ["5. Kick-off meeting", "Orbit", "Waiting", "plain"],
        ["6. Report to AYRA", "Orbit", "Waiting", "plain"],
      ]),
    ),
    page(
      "runs",
      "Runs",
      log("Recent runs", [
        ["Client onboarding for Zenith Traders started", "Nova", "Today, 12:10 PM", "info"],
        ["Release a build finished in 14 minutes", "Forge", "Today, 2:40 PM", "good"],
        ["Support escalation paused by AYRA", "AYRA", "Yesterday, 4:25 PM", "warn"],
      ]),
    ),
  ],

  projects: [
    page(
      "all",
      "Projects",
      stats(["Active", "4"], ["On track", "3"], ["At risk", "1"]),
      meters("Progress", [
        ["Client portal", 82, "Due Monday"],
        ["Website redesign", 55, "Due 10 Jan"],
        ["Support knowledge base", 30, "Due 24 Jan"],
        ["Pricing update", 90, "Due Friday"],
      ]),
    ),
    page(
      "timeline",
      "Milestones",
      list("Milestones", [
        ["Client portal: sign-in finished", "Forge, today", "At risk", "lime"],
        ["Pricing update: page live", "Pixel, Friday", "On track", "mint"],
        ["Client portal: launch", "Orbit, Monday", "On track", "mint"],
        ["Website redesign: first draft", "Pixel, 3 Jan", "On track", "mint"],
      ]),
    ),
    page(
      "teams",
      "Teams",
      list(
        "Who works on what",
        [
          ["Client portal", "Forge, Pixel, Orbit", "3 agents", "plain"],
          ["Website redesign", "Pixel, Nova", "2 agents", "plain"],
          ["Support knowledge base", "Halo, Scout", "2 agents", "plain"],
          ["Pricing update", "Ledger, Nova, Pixel", "3 agents", "plain"],
        ],
        { act: "Change" },
      ),
    ),
  ],

  workspace: [
    page(
      "files",
      "Files",
      list(
        "Client portal",
        [
          ["src/auth/session.ts", "Edited by Forge, 14:31", "Changed", "lime"],
          ["src/pages/pricing.tsx", "Edited by Pixel, 13:05", "Changed", "lime"],
          ["docs/launch-plan.md", "Edited by Orbit, 11:40", "Saved", "plain"],
          ["README.md", "Edited by Forge, 9 Dec", "Saved", "plain"],
        ],
        { add: "New file", act: "Open" },
      ),
    ),
    page(
      "notes",
      "Notes",
      list(
        "Project notes",
        [
          ["Launch checklist", "Orbit, 12 items, 9 done"],
          ["Decisions so far", "AYRA, 6 entries"],
          ["Client feedback", "Nova, 4 entries"],
        ],
        { add: "Add note", act: "Read" },
      ),
    ),
    page(
      "activity",
      "Activity",
      log("In this workspace", [
        ["Forge changed src/auth/session.ts", "Forge", "Today, 2:31 PM", "info"],
        ["Tests passed: 48 of 48", "Forge", "Today, 2:31 PM", "good"],
        ["Pixel uploaded the pricing design", "Pixel", "Today, 1:05 PM", "info"],
      ]),
    ),
  ],

  skills: [
    page(
      "library",
      "Library",
      list(
        "Skills",
        [
          ["Write messages", "Used by Nova, Halo, Orbit", "3 agents", "mint"],
          ["Research", "Used by Scout, Nova, Pixel", "3 agents", "mint"],
          ["Bookkeeping", "Used by Ledger", "1 agent", "mint"],
          ["Build software", "Used by Forge", "1 agent", "mint"],
          ["Design", "Used by Pixel", "1 agent", "mint"],
          ["Planning", "Used by Orbit", "1 agent", "mint"],
          ["Negotiation", "Not assigned", "0 agents", "plain"],
        ],
        { add: "Add skill", act: "Edit" },
      ),
    ),
    page(
      "assign",
      "Assign",
      switches("Forge's skills", [
        ["Build software", "Write, test and release code", true],
        ["Research", "Search and read the web", true],
        ["Write messages", "Emails, replies and notes", false],
        ["Reporting", "Summaries and charts", true],
        ["Design", "Layouts and visuals", false],
      ]),
    ),
    page(
      "training",
      "Training",
      meters("Skill quality", [
        ["Write messages", 94, "Checked on 120 tasks"],
        ["Build software", 88, "Checked on 64 tasks"],
        ["Research", 79, "Checked on 41 tasks"],
        ["Negotiation", 35, "Needs examples"],
      ]),
    ),
  ],

  tools: [
    page(
      "tools",
      "Tools",
      list(
        "Tools",
        [
          ["Email", "Send and read mail", "Ready", "mint"],
          ["Calendar", "Create and move meetings", "Ready", "mint"],
          ["Browser", "Open and act on websites", "Ready", "mint"],
          ["Files", "Read and write documents", "Ready", "mint"],
          ["Code", "Run code in a safe box", "Ready", "mint"],
          ["Payments", "Record and request payments", "Needs approval", "lime"],
        ],
        { add: "Add tool", act: "Configure" },
      ),
    ),
    page(
      "access",
      "Access",
      switches("Which agent may use Payments", [
        ["Ledger", "Finance", true],
        ["Nova", "Sales", false],
        ["Orbit", "Operations", false],
        ["Forge", "Development", false],
      ]),
    ),
    page(
      "usage",
      "Usage",
      bars("Tool calls this week", [
        ["Email", 142],
        ["Browser", 96],
        ["Files", 210],
        ["Code", 174],
        ["Calendar", 38],
        ["Payments", 6],
      ]),
    ),
  ],
};
