# mcp-cost-audit

Public benchmark + calculator for **how many tokens MCP server tool schemas cost** every turn.

Live: https://mcp-cost-audit.haenu.com/

## What it measures

Six public MCP servers (78 tools total) were loaded and their `tools/list` JSON schemas counted:

| server | version | tools | chars | ~tokens |
|---|---|---|---|---|
| server-everything | 2.5.1 | 16 | 25,711 | 6,428 |
| server-memory | 2.2.4 | 9 | 15,730 | 3,933 |
| server-sequential-thinking | 2.2.2 | 1 | 2,801 | 701 |
| server-filesystem | 2.6.0 | 18 | 22,758 | 5,690 |
| server-github | 0.6.2 | 26 | 15,854 | 3,964 |
| server-slack | 1.0.0 | 8 | 3,116 | 779 |

Total ≈ 21,494 tokens per turn, and that is *before* any message.

## Per-model cost pages

- [Claude Sonnet 5.6](https://mcp-cost-audit.haenu.com/pricing/claude-sonnet-5-6/)
- [Claude Opus 5.6](https://mcp-cost-audit.haenu.com/pricing/claude-opus-5-6/)
- [Claude Haiku 5.5](https://mcp-cost-audit.haenu.com/pricing/claude-haiku-5-5/)
- [GPT-6.2 Sol](https://mcp-cost-audit.haenu.com/pricing/gpt-6-2-sol/)
- [GPT-6.1 Terra](https://mcp-cost-audit.haenu.com/pricing/gpt-6-1-terra/)
- [GPT-6 Luna](https://mcp-cost-audit.haenu.com/pricing/gpt-6-luna/)

Monthly figures use 200 turns × 22 working days. Token counts are estimated as chars ÷ 4.

## Calculator

The root page is a client-side calculator: paste your own `tools/list` JSON and get its token cost, per-turn and monthly, for the same model price table. Nothing is uploaded.

## Claude skill (free)

- [skills/mcp-token-cost-security-audit](./skills/mcp-token-cost-security-audit/) — audits `.mcp.json` for token cost and plaintext-secret / unpinned-launcher / over-permissioned risk, with a zero-dependency Node script.

```bash
npx skills add dokdo2013/mcp-cost-audit
```

Paid ready-made skill bundle: https://skillhq.dev/skills/user_382f61e7/mcp-token-cost-security-audit

## Notes

Prices are list prices read from vendor price pages on 2026-12-30. Re-check them before budgeting.
