#!/usr/bin/env node
// Collect one person's GitHub work into a ledger fragment. Read-only; needs an authenticated `gh`.
// node github.mjs --user LOGIN --repos owner/a,owner/b --from 2026-01-01 --to 2026-12-31 --out ledger/github.json [--tz 7]
//
// "commit" = authored by the user, on the default branch, not a merge commit, counted once.
// Repos split or imported from another repo carry a rewritten copy of its history: new SHAs, same
// author dates. Commits seen in an older repo are therefore dropped from the newer one.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import fs from 'node:fs';
const run = promisify(execFile);
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const user = arg('user'), from = arg('from'), to = arg('to'), out = arg('out', 'ledger/github.json'), tz = Number(arg('tz', 7));
const names = (arg('repos') ?? '').split(',').filter(Boolean);
if (!user || !from || !to || !names.length) { console.error('Need --user --repos --from --to'); process.exit(2); }
const gh = async (...a) => (await run('gh', a, {maxBuffer: 1 << 28})).stdout;
const lines = (s) => s.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const local = (iso) => new Date(Date.parse(iso) + tz * 3600e3).toISOString().slice(0, 10);
// Titles are text from elsewhere: drop control and invisible characters, which can hide instructions, and cap the length.
const clean = (s) => s.normalize('NFC').replace(/[\p{Cc}\p{Cf}]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
const inRange = (iso) => iso && local(iso) >= from && local(iso) <= to;

const repos = await Promise.all(names.map(async (full) => {
  const since = new Date(Date.parse(from) - 864e5).toISOString(), until = new Date(Date.parse(to) + 2 * 864e5).toISOString();
  // --state merged can silently miss merged PRs, so list all of them and filter on mergedAt.
  const [meta, commits, prs, reviewed] = await Promise.all([
    gh('api', `repos/${full}`, '--jq', '{private,created_at}').then(JSON.parse),
    gh('api', `repos/${full}/commits?author=${user}&since=${since}&until=${until}&per_page=100`, '--paginate', '--jq',
      '.[]|{d:.commit.author.date,m:(.commit.message|split("\\n")[0]),co:(.commit.message|test("co-authored-by:";"i"))}|tojson').then(lines),
    gh('pr', 'list', '-R', full, '--author', user, '--state', 'all', '--limit', '3000', '--json', 'number,title,url,mergedAt,additions,changedFiles').then(JSON.parse),
    gh('search', 'prs', '--repo', full, '--reviewed-by', user, '--created', `${from}..${to}`, '--limit', '1000', '--json', 'author').then(JSON.parse),
  ]);
  return {full, id: full.split('/')[1], ...meta, commits: commits.filter((c) => inRange(c.d)), prs: prs.filter((p) => inRange(p.mergedAt)), reviewed: reviewed.filter((p) => p.author.login !== user).length};
}));

const warnings = [], byAge = [...repos].sort((a, b) => a.created_at.localeCompare(b.created_at)), older = [];
let raw = 0, merges = 0, coAuthored = 0;
for (const r of byAge) {
  raw += r.commits.length;
  const own = r.commits.filter((c) => !/^Merge /.test(c.m)), seen = new Set(), dates = new Set(own.map((c) => c.d));
  merges += r.commits.length - own.length;
  const copiedFrom = older.filter((o) => [...dates].filter((d) => o.dates.has(d)).length >= 5);
  copiedFrom.forEach((o) => warnings.push(`${r.id} contains copied history from ${o.id}; those commits are counted once, under ${o.id}.`));
  r.kept = own.filter((c) => { const k = c.d + c.m; if (seen.has(k) || copiedFrom.some((o) => o.dates.has(c.d))) return false; seen.add(k); return true; });
  coAuthored += r.kept.filter((c) => c.co).length;
  older.push({id: r.id, dates});
  const combined = r.prs.filter((p) => /\bcombin/i.test(p.title));
  if (combined.length) warnings.push(`${r.id}: ${combined.length} merged PRs look like bundles of other people's work (${combined.slice(0, 5).map((p) => '#' + p.number).join(', ')}).`);
  const big = r.prs.filter((p) => p.additions > 10000);
  if (big.length) warnings.push(`${r.id}: ${big.length} PRs add over 10,000 lines each, so line counts would mislead. Do not headline them.`);
  if (r.reviewed === 1000) warnings.push(`${r.id}: review count hit the search limit of 1000; it is a lower bound.`);
}
if (coAuthored) warnings.push(`${coAuthored} counted commits carry a Co-authored-by line (a teammate or an AI tool). Be ready to say so.`);

const vis = (r) => (r.private ? 'internal' : 'public'), all = repos.some((r) => r.private) ? 'internal' : 'public';
const metrics = {}, activity = {}, items = [];
const add = (id, value, label, visibility, source) => { metrics[id] = {value, label, visibility, source}; };
for (const r of repos) {
  const src = `github.com/${r.full}, ${from} to ${to}`;
  add(`github.${r.id}.commits`, r.kept.length, 'commits', vis(r), src);
  add(`github.${r.id}.merged_prs`, r.prs.length, 'merged PRs', vis(r), src);
  add(`github.${r.id}.reviewed_prs`, r.reviewed, 'PRs reviewed', vis(r), src + ' (PRs created in the period)');
  for (const c of r.kept) { const d = (activity[local(c.d)] ??= {}); d[r.id] = (d[r.id] ?? 0) + 1; }
  for (const p of r.prs) items.push({id: `github.${r.id}#${p.number}`, title: clean(p.title), date: local(p.mergedAt), url: p.url, series: r.id, visibility: vis(r)});
}
const sum = (f) => repos.reduce((a, r) => a + f(r), 0), src = `${repos.length} GitHub repos, ${from} to ${to}`;
add('github.commits', sum((r) => r.kept.length), 'commits', all, src);
add('github.merged_prs', sum((r) => r.prs.length), 'merged PRs', all, src);
add('github.reviewed_prs', sum((r) => r.reviewed), 'PRs reviewed', all, src);
add('github.active_days', Object.keys(activity).length, 'active days', all, src);
add('github.raw_commits', raw, 'commits before cleaning', all, src);
add('github.merge_commits', merges, 'merge commits', all, src);
add('github.duplicate_commits', raw - merges - sum((r) => r.kept.length), 'duplicate commits', all, src);
fs.writeFileSync(out, JSON.stringify({source: 'github', period: {from, to}, series: repos.map((r) => ({id: r.id, label: r.id, visibility: vis(r)})), metrics, activity: {'github.commits': activity}, items, warnings}, null, 1));
console.log(`Wrote ${out}`); for (const [k, m] of Object.entries(metrics)) console.log(`  ${k} = ${m.value}`);
warnings.forEach((w) => console.log(`! ${w}`));
