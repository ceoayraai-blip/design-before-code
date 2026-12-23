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

/** Modules 31 to 45. All records are examples. */
export const C: Record<string, Page[]> = {
  voice: [
    page(
      "voices",
      "Voices",
      list(
        "Agent voices",
        [
          ["AYRA", "Calm, clear, Indian English", "Default", "lime"],
          ["Nova", "Warm, lively", "Active", "mint"],
          ["Halo", "Soft, patient", "Active", "mint"],
          ["Orbit", "No voice, text only", "Off", "plain"],
        ],
        { act: "Listen", mono: true },
      ),
    ),
    page(
      "speech",
      "Speech settings",
      [
        fields("How AYRA speaks", [
          ["Language", "English (India)"],
          ["Speed", "Normal"],
          ["Pitch", "Slightly high"],
        ]),
        switches("Listening", [
          ["Listen when the microphone is pressed", "Tap to talk", true],
          ["Wake word", "Start listening on 'AYRA'", false],
          ["Read replies aloud", "In AYRA's panel", true],
          ["Understand Hindi", "Mixed Hindi and English", true],
        ]),
      ],
    ),
    page(
      "transcripts",
      "Transcripts",
      log("Spoken instructions", [
        ["'Brief me'", "Boss", "Today, 9:02 AM", "info"],
        ["'Move the launch to Monday'", "Boss", "Today, 1:14 PM", "warn"],
        ["'Open Live Execution'", "Boss", "Today, 2:30 PM", "info"],
      ]),
    ),
  ],

  api: [
    page(
      "keys",
      "Keys",
      list(
        "API keys",
        [
          ["Website", "Read only, ends in 9c1e", "Active", "mint"],
          ["Mobile app", "Read and write, ends in 77ab", "Active", "mint"],
          ["Partner portal", "Read only, ends in 02fd", "Expires in 5 days", "lime"],
          ["Old dashboard", "Ends in e410", "Revoked", "plain"],
        ],
        { add: "Create key", act: "Revoke" },
      ),
    ),
    page(
      "endpoints",
      "Endpoints",
      terminal("Available endpoints", [
        "GET   /v1/agents            list agents",
        "POST  /v1/tasks             delegate a task",
        "GET   /v1/tasks/:id         read a task",
        "POST  /v1/messages          message an agent",
        "GET   /v1/reports/daily     daily report",
      ]),
    ),
    page(
      "usage",
      "Usage",
      stats(["Calls today", "12,480"], ["Errors", "0.4%"], ["Average time", "86ms"]),
      bars("Calls per hour", [
        ["9", 620],
        ["10", 940],
        ["11", 1280],
        ["12", 1100],
        ["13", 860],
        ["14", 1420],
        ["15", 1190],
      ]),
    ),
  ],

  scheduler: [
    page(
      "jobs",
      "Schedules",
      list(
        "Scheduled jobs",
        [
          ["Morning briefing for the Boss", "Every day, 9:00 AM", "On", "mint"],
          ["Weekly review meeting", "Mondays, 4:00 PM", "On", "mint"],
          ["Month-end close", "Last day of the month", "On", "mint"],
          ["Nightly backup", "Every day, 2:00 AM", "On", "mint"],
          ["Social posts", "Tuesdays and Fridays", "Paused", "plain"],
        ],
        { add: "New schedule", act: "Edit" },
      ),
    ),
    page(
      "automations",
      "Automations",
      switches("When this happens, do that", [
        ["A task fails twice", "Send it back to AYRA with the reason", true],
        ["A meeting ends", "Create its action items", true],
        ["An invoice is overdue", "Ask Nova to remind the client", true],
        ["A new client signs", "Start client onboarding", false],
      ]),
    ),
    page(
      "runs",
      "Run history",
      log("Latest runs", [
        ["Morning briefing delivered", "AYRA", "Today, 9:00 AM", "good"],
        ["Nightly backup completed", "System", "Today, 2:00 AM", "good"],
        ["Weekly review: 2 agents were busy, moved by 15 minutes", "Orbit", "16 Dec, 4:00 PM", "warn"],
      ]),
    ),
  ],

  queue: [
    page(
      "queues",
      "Queues",
      stats(["Waiting", "42"], ["Per minute", "118"], ["Failed", "3"], ["Oldest", "12s"]),
      meters("Queue depth", [
        ["Tasks", 35, "14 waiting"],
        ["Agent messages", 20, "8 waiting"],
        ["Emails to send", 45, "18 waiting"],
        ["Tool calls", 5, "2 waiting"],
      ]),
    ),
    page(
      "messages",
      "Messages",
      terminal("In the queue now", [
        "tasks      t-8841  delegate  Nova -> Pixel      waiting  2 s",
        "messages   m-2210  note      Forge -> AYRA      waiting  1 s",
        "emails     e-0931  send      Halo               waiting  12 s",
        "tools      c-5512  call      files.read_file    running",
      ]),
    ),
    page(
      "failed",
      "Failed",
      list(
        "Messages that could not be delivered",
        [
          ["Email to a client", "Halo, mail service did not answer", "3 tries", "red"],
          ["CRM update", "Nova, sign-in needed", "1 try", "red"],
          ["Sheet sync", "Ledger, file is locked", "2 tries", "lime"],
        ],
        { act: "Try again" },
      ),
    ),
  ],

  monitoring: [
    page(
      "health",
      "Live health",
      stats(["Uptime", "99.9%"], ["Agents healthy", "6 of 7"], ["Open alerts", "2"]),
      meters("Right now", [
        ["Processor", 41, "41%"],
        ["Memory", 63, "63%"],
        ["Storage", 48, "48%"],
        ["Model response time", 30, "2.1 s"],
      ]),
    ),
    page(
      "services",
      "Services",
      list("Services", [
        ["AI models", "Provider A", "Healthy", "mint"],
        ["Message queue", "118 per minute", "Healthy", "mint"],
        ["Mail service", "Slow since 9:48 AM", "Degraded", "lime"],
        ["Database", "All checks passed", "Healthy", "mint"],
        ["CRM server", "Sign-in needed", "Down", "red"],
      ]),
    ),
    page(
      "alerts",
      "Alerts",
      log("Alerts", [
        ["Mail service answers slowly", "System", "Today, 9:48 AM", "warn"],
        ["CRM server is not connected", "System", "Today, 2:22 PM", "critical"],
        ["Storage passed 45%", "System", "Yesterday, 8:10 PM", "info"],
      ]),
    ),
  ],

  logs: [
    page(
      "stream",
      "Log stream",
      terminal("All agents", [
        "14:32:03  INFO   forge   review requested from AYRA",
        "14:31:41  INFO   forge   tests: 48 passed",
        "14:29:48  INFO   orbit   meeting created: Launch check",
        "14:22:10  ERROR  nova    crm.find_contact: sign-in needed",
        "14:20:33  INFO   scout   search finished: 12 sources",
        "14:18:02  WARN   halo    mail service slow, retry 1 of 3",
      ]),
    ),
    page(
      "runs",
      "By task",
      list(
        "Task runs",
        [
          ["Fix sign-in on the client portal", "Forge, 9 steps, 14 minutes", "Running", "lime"],
          ["Summarise competitor pricing", "Scout, 22 steps, 31 minutes", "Finished", "mint"],
          ["Import contacts", "Nova, 6 steps, stopped", "Failed", "red"],
        ],
        { act: "Open log" },
      ),
    ),
    page(
      "errors",
      "Errors",
      log("Errors", [
        ["crm.find_contact: sign-in needed", "Nova", "Today, 2:22 PM", "critical"],
        ["Website build failed: missing image", "Pixel", "Today, 12:02 PM", "critical"],
        ["Mail service timed out", "Halo", "Today, 9:48 AM", "warn"],
      ]),
    ),
  ],

  history: [
    page(
      "timeline",
      "Timeline",
      log("Everything that changed", [
        ["Forge changed src/auth/session.ts in Client portal", "Forge", "Today, 2:31 PM", "info"],
        ["AYRA moved the launch to Monday", "AYRA", "Today, 1:15 PM", "warn"],
        ["Pixel uploaded the pricing design", "Pixel", "Today, 1:05 PM", "info"],
        ["Ledger finished the month-end numbers", "Ledger", "Today, 11:20 AM", "good"],
        ["Orbit created the launch plan", "Orbit", "Yesterday, 5:45 PM", "info"],
      ]),
    ),
    page(
      "byagent",
      "By agent",
      bars("Changes this week", [
        ["Forge", 86],
        ["Pixel", 54],
        ["Orbit", 41],
        ["Nova", 37],
        ["Ledger", 22],
        ["Halo", 18],
      ]),
    ),
    page(
      "sessions",
      "Sessions",
      list(
        "Work sessions",
        [
          ["Client portal", "Forge, today, 2 h 10 m", "Open", "lime"],
          ["Pricing update", "Pixel, today, 1 h 05 m", "Closed", "plain"],
          ["Launch plan", "Orbit, yesterday, 45 m", "Closed", "plain"],
        ],
        { act: "Replay" },
      ),
    ),
  ],

  snapshots: [
    page(
      "list",
      "Snapshots",
      list(
        "Saved states",
        [
          ["Before the sign-in fix", "Client portal, today, 2:28 PM", "Automatic", "plain"],
          ["Pricing page approved", "Website, today, 1:00 PM", "Manual", "mint"],
          ["Before month-end close", "Finance, yesterday, 6:00 PM", "Automatic", "plain"],
          ["Stable release 1.4", "Client portal, 12 Dec", "Pinned", "lime"],
        ],
        { add: "Take snapshot", act: "Roll back" },
      ),
    ),
    page(
      "compare",
      "Compare",
      terminal("Before the sign-in fix, compared with now", [
        "  src/auth/session.ts",
        "- refreshToken(afterExpiry)",
        "+ refreshToken(fiveMinutesBeforeExpiry)",
        "+ 3 new tests in session.test.ts",
        "  1 file changed, 12 lines added, 4 removed",
      ]),
    ),
    page(
      "rules",
      "Rules",
      switches("When snapshots are taken", [
        ["Before every risky change", "Deleting, publishing, large edits", true],
        ["Every hour while agents work", "Kept for 7 days", true],
        ["Roll back needs a decision", "Goes through Decision Management", true],
        ["Keep pinned snapshots forever", "Until someone unpins them", true],
      ]),
    ),
  ],

  backup: [
    page(
      "backups",
      "Backups",
      stats(["Last backup", "2:00 AM"], ["Size", "4.8 GB"], ["Kept", "30 days"]),
      list(
        "Backups",
        [
          ["Today, 2:00 AM", "Everything, 4.8 GB", "Complete", "mint"],
          ["Yesterday, 2:00 AM", "Everything, 4.7 GB", "Complete", "mint"],
          ["21 Dec, 2:00 AM", "Everything, 4.7 GB", "Complete", "mint"],
          ["20 Dec, 2:00 AM", "Memory only, 0.6 GB", "Partial", "lime"],
        ],
        { add: "Back up now", act: "Restore" },
      ),
    ),
    page(
      "plan",
      "Plan",
      fields("Backup plan", [
        ["How often", "Every night at 2:00 AM"],
        ["What", "Agents, memory, documents, settings"],
        ["Keep for", "30 days"],
        ["Second copy", "In another region"],
      ]),
    ),
    page(
      "recovery",
      "Recovery",
      list("If something goes wrong", [
        ["1. Stop every agent", "So nothing changes during recovery", "Step 1", "plain"],
        ["2. Choose a backup", "Usually the latest complete one", "Step 2", "plain"],
        ["3. Restore and check", "AYRA compares it with the snapshot", "Step 3", "plain"],
        ["4. Report to the Boss", "What was lost, what was saved", "Step 4", "plain"],
      ]),
    ),
  ],

  agentsettings: [
    page(
      "defaults",
      "Defaults",
      fields("For every new agent", [
        ["Model", "Fast everyday model"],
        ["Working hours", "9:00 AM to 7:00 PM"],
        ["Longest task", "2 hours"],
        ["Tries before giving up", "2"],
      ]),
    ),
    page(
      "limits",
      "Limits",
      switches("What agents may do on their own", [
        ["Send emails to clients", "Using approved templates", true],
        ["Spend money", "Never without a decision", false],
        ["Create helper agents", "Up to three at a time", true],
        ["Change their own settings", "Only AYRA may do this", false],
        ["Work outside working hours", "For urgent tasks only", true],
      ]),
    ),
    page(
      "peragent",
      "Per agent",
      list(
        "Settings that differ from the defaults",
        [
          ["Forge", "Large reasoning model, longest task 6 hours", "2 changes", "iris"],
          ["Halo", "Works all day and night", "1 change", "iris"],
          ["Scout", "May use paid databases", "1 change", "iris"],
        ],
        { act: "Edit", mono: true },
      ),
    ),
  ],

  integrations: [
    page(
      "connected",
      "Connected",
      list(
        "Integrations",
        [
          ["Email", "Sends and reads mail", "Connected", "mint"],
          ["Calendar", "Meetings and reminders", "Connected", "mint"],
          ["WhatsApp", "Client messages", "Connected", "mint"],
          ["Accounting", "Invoices and payments", "Sign-in needed", "lime"],
          ["CRM", "Contacts and deals", "Not connected", "plain"],
        ],
        { add: "Add integration", act: "Settings" },
      ),
    ),
    page(
      "settings",
      "Settings",
      [
        fields("Email", [
          ["Send from", "ayra@softwarevala.example"],
          ["Signature", "AYRA, AI CEO, Software Vala"],
          ["Daily limit", "500 emails"],
        ]),
        switches("Email rules", [
          ["Copy the Boss on client emails", "As a hidden copy", false],
          ["Hold emails with prices", "Until Ledger has checked them", true],
          ["Send only in working hours", "9:00 AM to 7:00 PM", true],
        ]),
      ],
    ),
    page(
      "webhooks",
      "Webhooks",
      terminal("Outgoing notifications", [
        "task.finished      https://example.com/hooks/tasks      ok",
        "decision.needed    https://example.com/hooks/decisions  ok",
        "agent.failed       https://example.com/hooks/alerts     2 failures",
      ]),
    ),
  ],

  analytics: [
    page(
      "overview",
      "Overview",
      stats(["Tasks done", "312", "this week"], ["Success rate", "94%"], ["Average time", "17m"], ["Cost per task", "3.20"]),
      bars("Tasks finished per day", [
        ["Mon", 48],
        ["Tue", 56],
        ["Wed", 44],
        ["Thu", 61],
        ["Fri", 58],
        ["Sat", 27],
        ["Sun", 18],
      ]),
    ),
    page(
      "agents",
      "By agent",
      meters("Success rate", [
        ["Ledger", 99, "99%"],
        ["Forge", 96, "96%"],
        ["Nova", 95, "95%"],
        ["Orbit", 93, "93%"],
        ["Pixel", 91, "91%"],
        ["Halo", 84, "84%"],
      ]),
    ),
    page(
      "trends",
      "Trends",
      [
        bars("Average task time, minutes", [
          ["W1", 24],
          ["W2", 22],
          ["W3", 20],
          ["W4", 19],
          ["W5", 17],
        ]),
        bars("Cost per task", [
          ["W1", 42],
          ["W2", 40],
          ["W3", 37],
          ["W4", 34],
          ["W5", 32],
        ]),
      ],
    ),
  ],

  reports: [
    page(
      "daily",
      "Daily reports",
      list(
        "Today's reports from agents",
        [
          ["Forge", "Sign-in fix in review, build passed, 3 tasks done", "Sent", "mint"],
          ["Nova", "Proposal ready, 2 calls booked, 4 tasks done", "Sent", "mint"],
          ["Ledger", "Month-end numbers finished, costs 6% under plan", "Sent", "mint"],
          ["Halo", "12 requests answered, mail service was slow", "Sent", "mint"],
          ["Pixel", "Pricing page design done", "Due 6:00 PM", "lime"],
        ],
        { act: "Read", mono: true },
      ),
    ),
    page(
      "weekly",
      "Weekly summary",
      stats(["Tasks done", "312"], ["Decisions", "9"], ["Meetings", "6"], ["Issues fixed", "11"]),
      list("Highlights", [
        ["Client portal is ready for launch on Monday", "Forge, Pixel, Orbit", "Good", "mint"],
        ["Costs are 6% under plan", "Ledger", "Good", "mint"],
        ["Support answers were slower on Thursday", "Halo", "Watch", "lime"],
      ]),
    ),
    page(
      "export",
      "Export",
      list(
        "Reports you can save",
        [
          ["Weekly summary", "PDF, 4 pages"],
          ["Agent performance", "Spreadsheet, 7 agents"],
          ["Decision record", "PDF, 9 decisions"],
          ["Execution log", "Text file, today"],
        ],
        { act: "Download" },
      ),
    ),
  ],

  decisions: [
    page(
      "pending",
      "Waiting",
      list(
        "Decisions waiting",
        [
          ["Move the launch to Monday", "From the Launch plan room, needs the Boss", "For the Boss", "lime"],
          ["10% first-year discount for Zenith Traders", "From Nova, checked by Ledger", "For AYRA", "mint"],
          ["Add a second support agent", "From Orbit", "For the Boss", "lime"],
        ],
        { act: "Decide" },
      ),
    ),
    page(
      "made",
      "Decided",
      log("Decision record", [
        ["Approved: release 1.4 of the client portal", "AYRA", "12 Dec, 4:10 PM", "good"],
        ["Rejected: paid research database for Scout", "Boss", "10 Dec, 11:30 AM", "critical"],
        ["Approved: hire helper agents for month-end", "AYRA", "8 Dec, 9:45 AM", "good"],
        ["Changes asked: new pricing table", "Boss", "5 Dec, 3:00 PM", "warn"],
      ]),
    ),
    page(
      "authority",
      "Authority",
      switches("What AYRA may decide alone", [
        ["Task priorities and owners", "Inside approved projects", true],
        ["Discounts up to 10%", "Above that goes to the Boss", true],
        ["Creating and switching off agents", "Reported in the daily report", true],
        ["Spending money", "Always goes to the Boss", false],
        ["Publishing to clients", "Always goes to the Boss", false],
      ]),
    ),
  ],

  boss: [
    page(
      "channel",
      "Channel",
      chat(
        "AYRA and the Boss",
        [
          ["AYRA", "Good morning. Six agents are on. Three decisions are waiting for you."],
          ["me", "What is the most urgent one?"],
          ["AYRA", "Moving the launch to Monday. The sign-in fix needs two more hours and a check."],
          ["me", "Approved. Tell the team."],
          ["AYRA", "Done. I have informed every agent and updated the calendar."],
        ],
        "Write to AYRA",
      ),
    ),
    page(
      "escalations",
      "Escalations",
      list(
        "Sent up to the Boss",
        [
          ["Move the launch to Monday", "Sent today, 1:15 PM", "Answered", "mint"],
          ["Add a second support agent", "Sent today, 11:40 AM", "Waiting", "lime"],
          ["Budget for paid research", "Sent 10 Dec", "Rejected", "red"],
        ],
        { act: "Open" },
      ),
    ),
    page(
      "briefings",
      "Briefings",
      [
        fields("How the Boss is briefed", [
          ["Morning briefing", "Every day, 9:00 AM"],
          ["Length", "Short, five lines"],
          ["Channel", "Voice and text"],
        ]),
        log("Sent briefings", [
          ["Morning briefing delivered", "AYRA", "Today, 9:00 AM", "good"],
          ["Evening summary delivered", "AYRA", "Yesterday, 7:00 PM", "good"],
          ["Urgent: mail service down", "AYRA", "Yesterday, 9:50 AM", "critical"],
        ]),
      ],
    ),
  ],
};
