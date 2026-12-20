# toolgrep

[![npm version](https://img.shields.io/npm/v/@farryq/toolgrep)](https://www.npmjs.com/package/@farryq/toolgrep)
[![CI](https://github.com/farryq/toolgrep/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/toolgrep/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency MCP `tools/list` & A2A `agent.json` search CLI. Query tools by keyword, parameter name, `read-only` / `destructive` annotations, or schema token cap — and assert policies with `--fail-on-match`.

## Install

```bash
npx @farryq/toolgrep --demo
# or globally
npm install -g @farryq/toolgrep
```

## Usage

```bash
# Search by keyword or parameter
toolgrep tools.json --query diff
toolgrep tools.json --param repo

# Policy assertion: fail CI if any destructive tool is exposed
toolgrep readonly-tools.json --destructive --fail-on-match
```

## GitHub Action

```yaml
- uses: farryq/toolgrep@v0.2.0
  with:
    file: tools.json
    read-only: "true"
```

## Related Tools

- [`@farryq/mcpfilter`](https://github.com/farryq/mcpfilter) — MCP `tools/list` filter & schema budget slicer
- [`@farryq/mcpdoc`](https://github.com/farryq/mcpdoc) — MCP & A2A Markdown doc generator
- [`@farryq/toolschema`](https://github.com/farryq/toolschema) — Tool JSON Schema linter
- [`@farryq/toolbudget`](https://github.com/farryq/toolbudget) — MCP tool-count & schema token budget gate

## License

MIT © farryq
