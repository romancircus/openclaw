import { describe, expect, it } from "vitest";
import type { MessageActionRunResult } from "../infra/outbound/message-action-runner.js";
import { buildMessageCliJson, formatMessageCliText } from "./message-format.js";

const dryRunSendResult: MessageActionRunResult = {
  kind: "send",
  action: "send",
  channel: "slack",
  to: "channel:C12345678",
  handledBy: "core",
  dryRun: true,
  payload: {
    channel: "slack",
    to: "channel:C12345678",
    via: "direct",
    mediaUrl: null,
    dryRun: true,
    resolvedTarget: {
      to: "channel:C12345678",
      kind: "group",
      display: "ops",
      source: "directory",
    },
    preview: {
      text: "Hello team",
      mediaUrl: "https://example.com/report.png",
      mediaUrls: ["https://example.com/report.png"],
    },
  },
  sendResult: {
    channel: "slack",
    to: "channel:C12345678",
    via: "direct",
    mediaUrl: null,
    dryRun: true,
    resolvedTarget: {
      to: "channel:C12345678",
      kind: "group",
      display: "ops",
      source: "directory",
    },
    preview: {
      text: "Hello team",
      mediaUrl: "https://example.com/report.png",
      mediaUrls: ["https://example.com/report.png"],
    },
  },
};

describe("message CLI formatting", () => {
  it("renders dry-run send review details", () => {
    const lines = formatMessageCliText(dryRunSendResult);
    const rendered = lines.join("\n");

    expect(rendered).toContain("[dry-run] would send via Slack to #ops");
    expect(rendered).toContain("Resolved as channel:C12345678 (group, directory)");
    expect(rendered).toContain("Message");
    expect(rendered).toContain("Hello team");
    expect(rendered).toContain("Media");
    expect(rendered).toContain("https://example.com/report.png");
  });

  it("preserves enriched payload fields in JSON output", () => {
    const json = buildMessageCliJson(dryRunSendResult);

    expect(json).toMatchObject({
      action: "send",
      channel: "slack",
      dryRun: true,
      handledBy: "core",
      payload: {
        resolvedTarget: {
          to: "channel:C12345678",
          kind: "group",
          display: "ops",
          source: "directory",
        },
        preview: {
          text: "Hello team",
          mediaUrl: "https://example.com/report.png",
          mediaUrls: ["https://example.com/report.png"],
        },
      },
    });
  });
});
