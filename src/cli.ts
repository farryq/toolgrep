import { readFileSync } from "node:fs";
import { DEMO_SNAPSHOT, formatGrepMarkdown, formatGrepText, grepTools, normalizeTools } from "./grep.js";

function usage(): string {
  return [
    "toolgrep — Zero-dependency MCP tools/list & A2A agent.json search CLI",
    "",
    "Usage:",
    "  toolgrep <tools.json|agent.json> [options]",
    "  toolgrep --demo [options]",
    "",
    "Options:",
    "  -q, --query <term>             Filter by name, description, or param",
    "  --param <name>                 Filter by parameter/tag name",
    "  --read-only                    Show only read-only tools",
    "  --destructive                  Show only destructive tools",
    "  --max-tokens <n>               Filter to tools <= n schema tokens",
    "  --format <text|json|markdown>  Output format (default: text)",
    "  --fail-on-match                Exit 1 if any match found (policy check)",
    "  --demo                         Run built-in demo snapshot",
    "  -h, --help                     Show this help",
  ].join("\n");
}

function main(): void {
  const args = process.argv.slice(2);
  let filePath: string | undefined;
  let query: string | undefined;
  let param: string | undefined;
  let readOnly = false;
  let destructive = false;
  let maxTokens: number | undefined;
  let format: "text" | "json" | "markdown" = "text";
  let failOnMatch = false;
  let demo = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-h" || a === "--help") {
      console.log(usage());
      return;
    } else if (a === "--demo") {
      demo = true;
    } else if (a === "--read-only") {
      readOnly = true;
    } else if (a === "--destructive") {
      destructive = true;
    } else if (a === "--fail-on-match") {
      failOnMatch = true;
    } else if (a === "-q" || a === "--query") {
      query = args[++i];
    } else if (a === "--param") {
      param = args[++i];
    } else if (a === "--max-tokens") {
      const n = Number(args[++i]);
      if (!Number.isInteger(n) || n < 1) throw new Error("Invalid --max-tokens");
      maxTokens = n;
    } else if (a === "--format") {
      const f = args[++i];
      if (f !== "text" && f !== "json" && f !== "markdown") {
        throw new Error(`Unsupported --format: ${f ?? "(missing)"}`);
      }
      format = f;
    } else if (a.startsWith("-")) {
      throw new Error(`Unknown flag: ${a}`);
    } else {
      filePath = a;
    }
  }

  if (!demo && !filePath) {
    console.error(usage());
    process.exit(1);
  }

  const parsed = demo ? DEMO_SNAPSHOT : JSON.parse(readFileSync(filePath!, "utf8"));
  const items = normalizeTools(parsed);
  const matches = grepTools(items, { query, param, readOnly, destructive, maxTokens });

  console.log(
    format === "json"
      ? JSON.stringify(matches, null, 2)
      : format === "markdown"
        ? formatGrepMarkdown(matches)
        : formatGrepText(matches),
  );

  if (failOnMatch && matches.length > 0) {
    process.exit(1);
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
