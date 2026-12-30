---
name: mcp-token-cost-security-audit
version: 1.0.1
metadata:
  version: 1.0.1
description: Audit .mcp.json and MCP tool schemas for context-window token cost (per turn / per month in dollars) and for plaintext-secret, unpinned-launcher, over-permissioned and hidden-instruction risk, then give a savings plan.
---

# MCP Token Cost & Security Audit

Use when a repo has MCP servers configured (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, `claude_desktop_config.json`, Codex config) or when the user asks how many tokens their MCP tools burn per turn.

## Run the bundled script first (zero dependencies)

```bash
node scripts/audit.mjs <repo-dir> --turns 200 --days 22 --price 2.0
```

It reads every config it finds, prints per-server token estimates, the per-turn and per-month dollar cost, and a severity-tagged findings list. Then verify and expand the result by hand:

## Steps

1. **Find configs.** Check the five paths above; do not stop at the first one.
2. **Real schema cost beats config size.** The config alone is a lower bound. For servers you can start, call `tools/list` and measure the returned JSON length. `chars / 4 = approximate tokens` — say "approximate". Multiply by the model's input price per 1M tokens (name the price and date) for one turn and for N turns/day x 22 days.
3. **Security checks — report file and key path for every finding:**
   - plaintext API keys/tokens/passwords inside `env` blocks (key name matches token/secret/password, or value looks like a key prefix)
   - unpinned `npx @scope/pkg` / `uvx pkg` with no explicit version
   - docker servers with `--privileged`, host root mounts (`-v /:/...`), or `docker.sock`
   - filesystem servers whose roots include `~` or `/`
   - tool descriptions containing instruction-like text aimed at the model (hidden instructions)
   - **never print a secret value** — print only the key path and a masked preview (`sk-…abcd`).
4. **Savings plan.** Rank by impact: disable servers unused this week, prune tools unused this week, replace a many-tool server with a narrower one, and cite the provider's cache-read price where published. End with the single highest-impact change and the dollar amount it frees.

## Output

A markdown report with three sections: **Token cost** (per server, per turn, per month), **Security findings** (severity, file:key path, fix), **Savings** (tokens and dollars freed). End with the one highest-impact change.

## Notes

- All numbers are approximations from character counts unless real `tools/list` output was measured. Say which.
- Do the analysis locally. Never send the config file or any secret to an external endpoint.
