import { describe, expect, it } from "vitest";

import { deskStatus } from "@/lib/ceo/store";

describe("agent status dot", () => {
  it("is ready in auto mode while nothing runs", () => {
    expect(deskStatus({ mode: "auto", running: false })).toBe("ready");
  });
  it("is auto working while it runs in auto mode", () => {
    expect(deskStatus({ mode: "auto", running: true })).toBe("working");
  });
  it("is paused in manual mode or when the agent is off", () => {
    expect(deskStatus({ mode: "manual", running: true })).toBe("paused");
    expect(deskStatus({ mode: "auto", running: true }, false)).toBe("paused");
  });
});
