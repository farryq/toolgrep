export interface ToolItem {
  name: string;
  description: string;
  params: string[];
  required: string[];
  readOnly: boolean;
  destructive: boolean;
  tokens: number;
  source: "mcp" | "a2a";
}

export interface GrepOptions {
  query?: string;
  param?: string;
  readOnly?: boolean;
  destructive?: boolean;
  maxTokens?: number;
}

export function normalizeTools(parsed: unknown): ToolItem[] {
  const est = (obj: unknown) => Math.max(1, Math.ceil(JSON.stringify(obj).length / 4));

  let mcpList: Record<string, unknown>[] | null = null;
  if (Array.isArray(parsed)) {
    mcpList = parsed as Record<string, unknown>[];
  } else if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.tools)) {
      mcpList = obj.tools as Record<string, unknown>[];
    } else if (obj.result && typeof obj.result === "object" && Array.isArray((obj.result as Record<string, unknown>).tools)) {
      mcpList = (obj.result as Record<string, unknown>).tools as Record<string, unknown>[];
    } else if (Array.isArray(obj.skills)) {
      return (obj.skills as Record<string, unknown>[]).map((s) => ({
        name: String(s.id ?? s.name ?? "unnamed"),
        description: String(s.description ?? ""),
        params: Array.isArray(s.tags) ? s.tags.map(String) : [],
        required: [],
        readOnly: false,
        destructive: false,
        tokens: est(s),
        source: "a2a",
      }));
    }
  }

  if (!mcpList) {
    throw new Error("Input JSON must be an MCP tools/list snapshot or A2A agent.json");
  }

  return mcpList.map((t) => {
    const schema = (t.inputSchema && typeof t.inputSchema === "object" ? t.inputSchema : {}) as Record<string, unknown>;
    const props = (schema.properties && typeof schema.properties === "object" ? schema.properties : {}) as Record<string, unknown>;
    const required = Array.isArray(schema.required) ? schema.required.map(String) : [];
    const ann = (t.annotations && typeof t.annotations === "object" ? t.annotations : {}) as Record<string, unknown>;
    return {
      name: String(t.name ?? "unnamed"),
      description: String(t.description ?? ""),
      params: Object.keys(props),
      required,
      readOnly: ann.readOnlyHint === true,
      destructive: ann.destructiveHint === true,
      tokens: est(t),
      source: "mcp",
    };
  });
}

export function grepTools(items: ToolItem[], options: GrepOptions = {}): ToolItem[] {
  const q = options.query?.trim().toLowerCase();
  const p = options.param?.trim().toLowerCase();

  return items.filter((item) => {
    if (options.readOnly && !item.readOnly) return false;
    if (options.destructive && !item.destructive) return false;
    if (options.maxTokens !== undefined && item.tokens > options.maxTokens) return false;
    if (p && !item.params.some((k) => k.toLowerCase().includes(p))) return false;
    if (q) {
      const hay = `${item.name} ${item.description} ${item.params.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function formatGrepText(matches: ToolItem[]): string {
  if (matches.length === 0) return "No matching tools found.";
  const lines: string[] = [];
  for (const m of matches) {
    const sig = m.params
      .map((k) => (m.required.includes(k) ? `${k}*` : k))
      .join(", ");
    const flags = [m.readOnly ? "RO" : "", m.destructive ? "DESTRUCTIVE" : ""].filter(Boolean).join(",");
    lines.push(`${m.name}(${sig})${flags ? ` [${flags}]` : ""} — ${m.tokens} tok`);
    if (m.description) lines.push(`  ${m.description}`);
  }
  return lines.join("\n");
}

export function formatGrepMarkdown(matches: ToolItem[]): string {
  const lines: string[] = [];
  lines.push(`### toolgrep Matches (**${matches.length}**)`);
  lines.push("");
  if (matches.length === 0) {
    lines.push("_No matching tools found._");
    return lines.join("\n");
  }
  lines.push("| Tool | Parameters | Flags | Est. Tokens |");
  lines.push("| --- | --- | --- | ---: |");
  for (const m of matches) {
    const sig = m.params.map((k) => (m.required.includes(k) ? `\`${k}*\`` : `\`${k}\``)).join(", ") || "-";
    const flags = [m.readOnly ? "read-only" : "", m.destructive ? "destructive" : ""].filter(Boolean).join(", ") || "-";
    lines.push(`| \`${m.name}\` | ${sig} | ${flags} | ${m.tokens} |`);
  }
  return lines.join("\n");
}

export const DEMO_SNAPSHOT = {
  tools: [
    {
      name: "search_issues",
      description: "Search GitHub issues by query and state.",
      annotations: { readOnlyHint: true },
      inputSchema: { properties: { query: { type: "string" }, state: { type: "string" } }, required: ["query"] },
    },
    {
      name: "get_pr_diff",
      description: "Fetch unified diff for a pull request.",
      annotations: { readOnlyHint: true },
      inputSchema: { properties: { repo: { type: "string" }, pr: { type: "integer" } }, required: ["repo", "pr"] },
    },
    {
      name: "delete_branch",
      description: "Permanently delete a remote branch.",
      annotations: { destructiveHint: true },
      inputSchema: { properties: { repo: { type: "string" }, branch: { type: "string" } }, required: ["repo", "branch"] },
    },
  ],
};
