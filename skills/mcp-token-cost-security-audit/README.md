Audit .mcp.json and MCP tool schemas for context-window token cost (per turn and per month in dollars) plus plaintext-secret, unpinned-launcher and over-permissioned risk. Zero-dependency script included.

## What you get

- `SKILL.md` — the procedure Claude follows (config discovery, real `tools/list` measurement, severity report, savings plan).
- `scripts/audit.mjs` — a zero-dependency Node script that runs the whole audit locally in one command.

```bash
node scripts/audit.mjs . --turns 200 --days 22 --price 2.0
```

Sample output on a two-server test config:

```
## Token cost (approx, from config only — real tools/list schemas are larger)
- a: ~34 tok (npx -y @modelcontextprotocol/server-github)
- b: ~18 tok (docker run --privileged -v /:/host img)

Total ~52 tokens · per turn $0.0001 · 200 turns x 22 days $0.46 at $2/1M input

## Security findings
- [MEDIUM] .mcp.json — a: unpinned launcher (npx -y @modelcontextprotocol/server-github) → pin a version
- [HIGH] .mcp.json — a: env.GITHUB_TOKEN looks like a plaintext secret → move it to a secret store, keep only a reference
- [HIGH] .mcp.json — b: risky runtime flag /--privileged/i → drop or narrow it
```

## Notes

- The script never prints secret values — only the key path and a masked preview.
- Everything runs locally; nothing is uploaded.
- Numbers from config size are a lower bound — the skill tells Claude to measure real `tools/list` output when it can and to say "approximate".

## Free companion

The same measurement, in a browser (no install): https://mcp-cost-audit.haenu.com/ — paste your `.mcp.json` and get token cost plus the security list.
