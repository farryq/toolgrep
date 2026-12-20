import { describe, expect, it } from "vitest";
import { DEMO_SNAPSHOT, formatGrepMarkdown, formatGrepText, grepTools, normalizeTools } from "../src/index.js";

describe("toolgrep", () => {
  it("filters MCP tools by query, param, readOnly, and destructive hints", () => {
    const items = normalizeTools(DEMO_SNAPSHOT);
    expect(grepTools(items, { readOnly: true })).toHaveLength(2);
    expect(grepTools(items, { destructive: true }).map((t) => t.name)).toEqual(["delete_branch"]);
    expect(grepTools(items, { param: "repo" })).toHaveLength(2);
    expect(grepTools(items, { query: "diff" }).map((t) => t.name)).toEqual(["get_pr_diff"]);
    expect(formatGrepText(items)).toContain("search_issues(query*, state)");
    expect(formatGrepMarkdown(items)).toContain("### toolgrep Matches (**3**)");
  });
});
