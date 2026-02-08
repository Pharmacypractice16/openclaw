import { describe, expect, it } from "vitest";
import type { OpenClawConfig } from "../../config/config.js";
import { resolveCompactionAgentDir } from "./compact.js";

describe("resolveCompactionAgentDir", () => {
  it("prefers the configured directory for the active agent", () => {
    const cfg = {
      agents: {
        list: [
          { id: "main", agentDir: "/tmp/agent-main" },
          { id: "support", agentDir: "/tmp/agent-support" },
        ],
      },
    } as OpenClawConfig;

    const agentDir = resolveCompactionAgentDir({
      config: cfg,
      sessionKey: "agent:support:main",
    });

    expect(agentDir).toBe("/tmp/agent-support");
  });

  it("respects an explicit agentDir override", () => {
    const cfg = {
      agents: {
        list: [
          { id: "main", agentDir: "/tmp/agent-main" },
          { id: "support", agentDir: "/tmp/agent-support" },
        ],
      },
    } as OpenClawConfig;

    const agentDir = resolveCompactionAgentDir({
      agentDir: "/tmp/custom",
      config: cfg,
      sessionKey: "agent:support:main",
    });

    expect(agentDir).toBe("/tmp/custom");
  });
});
