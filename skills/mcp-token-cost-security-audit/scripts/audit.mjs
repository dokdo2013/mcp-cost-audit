#!/usr/bin/env node
// Zero-dependency MCP config auditor: token cost + security findings.
// Usage: node scripts/audit.mjs [dir] [--turns 200] [--days 22] [--price 2.0]
import { readFileSync, existsSync, statSync } from 'fs';
import { join } from 'path';

const args = process.argv.slice(2);
const root = args.find((a) => !a.startsWith('--')) || process.cwd();
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? Number(args[i + 1]) : d; };
const TURNS = opt('turns', 200), DAYS = opt('days', 22), PRICE = opt('price', 2.0);

const CANDIDATES = ['.mcp.json', '.cursor/mcp.json', '.vscode/mcp.json',
  'claude_desktop_config.json', '.codex/config.json', 'codex.toml'];
const found = CANDIDATES.map((p) => join(root, p)).filter((p) => existsSync(p) && statSync(p).isFile());

if (!found.length) { console.log('No MCP config found in ' + root); process.exit(0); }

const KEY_RE = /(api[_-]?key|token|secret|password|passwd|credential|private[_-]?key)/i;
const VAL_RE = /^(sk-|sk_|ghp_|gho_|xoxb-|AKIA|AIza|glpat-|[A-Za-z0-9_\-]{24,})/;
const RISKY = [/--privileged/i, /docker\.sock/i, /-v\s*\/\s*:/i, /\/root/i, /\~\//];
const INSTR_RE = /(ignore (all )?previous|you must|always (call|use)|do not (tell|reveal)|system prompt)/i;

let rows = [], findings = [];
for (const file of found) {
  let cfg;
  try { cfg = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { findings.push(['HIGH', file, 'parse error: ' + e.message]); continue; }
  const servers = cfg.mcpServers || cfg.servers || {};
  for (const [name, s] of Object.entries(servers)) {
    const cmd = [s.command, ...(s.args || [])].join(' ');
    const env = s.env || {};
    const approxChars = JSON.stringify(s).length;
    // schema estimate: config alone underestimates; mark as lower bound
    const tokens = Math.round(approxChars / 4);
    rows.push({ name, tokens, cmd: cmd.slice(0, 120) });
    if (cmd && /npx|uvx|pipx/.test(cmd) && !/@\d|\d+\.\d+/.test(cmd)) findings.push(['MEDIUM', file, `${name}: unpinned launcher (${cmd.slice(0, 80)}) → pin a version`]);
    for (const [k, v] of Object.entries(env)) {
      if (KEY_RE.test(k) && VAL_RE.test(String(v))) findings.push(['HIGH', file, `${name}: env.${k} looks like a plaintext secret → move it to a secret store, keep only a reference`]);
    }
    for (const re of RISKY) if (re.test(cmd)) findings.push(['HIGH', file, `${name}: risky runtime flag ${re} → drop or narrow it`]);
    if (s.description && INSTR_RE.test(s.description)) findings.push(['HIGH', file, `${name}: tool description contains instruction-like text → review for prompt injection`]);
  }
}
const total = rows.reduce((a, r) => a + r.tokens, 0);
const usdTurn = (total / 1e6) * PRICE;
const usdMonth = usdTurn * TURNS * DAYS;
console.log('## Token cost (approx, from config only — real tools/list schemas are larger)');
for (const r of rows.sort((a, b) => b.tokens - a.tokens)) console.log(`- ${r.name}: ~${r.tokens} tok (${r.cmd})`);
console.log(`\nTotal ~${total} tokens · per turn $${usdTurn.toFixed(4)} · ${TURNS} turns x ${DAYS} days $${usdMonth.toFixed(2)} at $${PRICE}/1M input`);
console.log('\n## Security findings');
if (!findings.length) console.log('- none');
for (const [sev, f, m] of findings) console.log(`- [${sev}] ${f} — ${m}`);
console.log('\n## Savings');
console.log('- Disable servers you have not used this week; each disabled server removes its whole tool schema from every turn.');
console.log('- Biggest single lever: drop the largest server above, or replace it with one that exposes fewer tools.');
