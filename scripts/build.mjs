// Draws every image in the profile README. No dependencies, no third-party stats server.
//   node scripts/build.mjs           fetch live data from GitHub, then draw
//   node scripts/build.mjs --blank   draw the stats panel empty (before the first sync)
//   node scripts/build.mjs --mock    draw with made-up data, for checking the layout
//   node scripts/build.mjs --projects draw project images without fetching stats
import { writeFileSync, mkdirSync } from 'node:fs';

const USER = process.env.PROFILE_USER || 'mrneelpatel';
const ORG = 'NPATELGROUP-LTD';
const OUT = process.env.OUT_DIR || 'assets';
const EXCLUDE = ['mailflare']; // imported code, would skew the language split

// ---- Edit your projects here -------------------------------------------------
// state: 'live' or 'building'. Add `check` to light the LED from a real request.
const PROJECTS = [
  { id: 'setu', name: 'SETU', stack: 'Java', state: 'building',
    desc: 'Modular ERP for schools, replacing tools they pay for separately' },
  { id: 'trresses', name: 'The Trresses', stack: 'TypeScript', state: 'live',
    desc: 'Website and management portal for a salon and academy', 
    check: 'https://thetrresses.com' },
  { id: 'enzo', name: 'Enzo Interiors', stack: 'TypeScript', state: 'Live',
    desc: 'Website with CRM and Quote system',
    check: 'https://enzointeriors.co.uk' },
  { id: 'uptime', name: 'Uptime Monitor', stack: 'JavaScript', state: 'live',
    desc: 'Checks every client site and feeds public status pages',
    check: 'https://status.npatelgroup.ltd' },
  { id: 'portfolio', name: 'Portfolio', stack: 'TypeScript', state: 'live',
    desc: 'Case studies, lab notes and documentation',
    check: 'https://www.mrneelpatel.site' },
];
// ------------------------------------------------------------------------------

const C = { bg: '#0f1216', rail: '#1a1e25', hole: '#0a0c0f', plate: '#252b35', edge: '#3a4250',
  text: '#f1f4f8', muted: '#aeb8c6', green: '#3ddc84', amber: '#ffb42e', blue: '#6aa8ff' };
const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
<style>
text{font-family:${SANS};fill:${C.text}}.m{font-family:${MONO}}.d{fill:${C.muted}}
.b{animation:b 2.4s steps(1) infinite}@keyframes b{0%,100%{opacity:1}45%{opacity:.25}60%{opacity:1}75%{opacity:.4}}
@media (prefers-reduced-motion:reduce){.b{animation:none}}
</style>
${body}
</svg>\n`;
const text = (x, y, size, s, { cls = '', weight = 400, anchor = 'start', fill = '' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" class="${cls}"${fill ? ` style="fill:${fill}"` : ''}>${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const led = (x, y, color, r = 6) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="${color}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const wrap = (s, n) => s.split(' ').reduce((a, w) => {
  const l = a[a.length - 1]; (l + ' ' + w).trim().length <= n ? a[a.length - 1] = (l + ' ' + w).trim() : a.push(w); return a; }, ['']);
const save = (name, s) => writeFileSync(`${OUT}/${name}.svg`, s);

function hero(small) {
  const W = small ? 480 : 840, H = small ? 316 : 296, pad = small ? 24 : 40;
  const lines = wrap('I build web platforms for small businesses, then host them on a server I run myself.', small ? 38 : 60);
  let b = rect(0, 0, W, H, C.bg, 'rx="12"');
  b += text(pad - 3, small ? 72 : 88, small ? 54 : 68, 'Neel Patel', { weight: 700 });
  lines.forEach((l, i) => b += text(pad, (small ? 112 : 128) + i * (small ? 27 : 29), small ? 20 : 22, l, { cls: 'd' }));
  // the server: one rack unit, front panel
  const y = H - 108, sh = 76, n = small ? 6 : 10, sx = pad, sw = W - pad * 2;
  b += rect(sx, y, sw, sh, C.plate, `rx="5" stroke="${C.edge}"`);
  const lcd = small ? 112 : 152;
  b += rect(sx + 12, y + 14, lcd, 48, '#0b2a4a', 'rx="3"');
  b += text(sx + 22, y + 34, small ? 13 : 15, 'PowerEdge', { cls: 'm', fill: '#bcd9ff' }) + text(sx + 22, y + 53, small ? 13 : 15, small ? 'R620' : 'R620 Proxmox', { cls: 'm', fill: '#bcd9ff' });
  const bx = sx + lcd + 24, bw = (sw - lcd - 36) / n;
  for (let i = 0; i < n; i++) {
    const x = bx + i * bw, w = bw - 6;
    b += rect(x.toFixed(1), y + 14, w.toFixed(1), 48, '#171b21', `rx="2" stroke="${C.edge}"`);
    for (let k = 0; k < 4; k++) b += rect((x + 7).toFixed(1), y + 32 + k * 6, (w - 14).toFixed(1), 2, '#343c49');
    b += `<circle class="b" style="animation-delay:-${((i * 7) % 10) / 4}s;animation-duration:${2 + (i % 4) * .7}s" cx="${(x + 10).toFixed(1)}" cy="${y + 23}" r="3" fill="${C.green}"/>`;
  }
  return svg(W, H, 'Neel Patel. I build web platforms for small businesses, then host them on a server I run myself.', b);
}

function unit(p, i, total, small) {
  const W = small ? 480 : 840, H = small ? 116 : 88, R = small ? 30 : 44;
  const state = p.down ? 'no reply' : p.state, color = state.toLowerCase() === 'live' ? C.green : C.amber;
  let b = rect(0, 0, W, H, C.bg);
  for (const x of [0, W - R]) {
    b += rect(x, 0, R, H, C.rail);
    for (const y of [12, H - 24]) b += rect(x + R / 2 - 6, y, 12, 12, C.hole, 'rx="2"');
    b += text(x + R / 2, H / 2 + 5, 13, String(total - i).padStart(2, '0'), { cls: 'm d', anchor: 'middle' });
  }
  b += rect(R + 3, 3, W - R * 2 - 6, H - 6, C.plate, `rx="4" stroke="${C.edge}"`);
  const x = R + (small ? 24 : 34), tx = x + (small ? 20 : 28), end = W - R - (small ? 16 : 24);
  b += led(x, small ? 32 : H / 2, color, 6);
  b += text(tx, small ? 40 : 39, 24, p.name, { weight: 650 });
  b += text(end, small ? 38 : 38, small ? 15 : 16, state, { cls: 'm', anchor: 'end', fill: color });
  if (small) wrap(p.desc, 40).forEach((l, k) => b += text(tx, 66 + k * 23, 17, l, { cls: 'd' }));
  else b += text(tx, 65, 17, p.desc, { cls: 'd' }) + text(end, 64, 15, p.stack, { cls: 'm d', anchor: 'end' });
  return svg(W, H, `${p.name}: ${p.desc}. ${p.stack}. Status: ${state}.`, b);
}

const LANG = { TypeScript: '#5b9dff', JavaScript: '#f3d54e', Java: '#f08c3a', Python: '#7cc4a0', CSS: '#b18cff', HTML: '#ff7d5c' };
function stats(d, small) {
  const W = small ? 480 : 840, pad = small ? 20 : 32, weeks = small ? 27 : 53;
  const step = (W - pad * 2 + 4) / weeks, cell = step - 4, gy = small ? 168 : 112;
  const gh = 7 * step, ly = gy + gh + 30, H = Math.round(ly + (small ? 66 : 42));
  const n = v => v == null ? '–' : v.toLocaleString('en-GB');
  const dayCount = v => v == null ? '–' : `${n(v)} ${v === 1 ? 'day' : 'days'}`;
  let b = rect(0, 0, W, H, C.plate, `rx="8" stroke="${C.edge}"`);
  const items = [['contributions, past year', n(d.year)], ['all time', n(d.total)], ['current streak', dayCount(d.current)], ['longest streak', dayCount(d.longest)]];
  items.forEach(([k, v], i) => {
    const x = pad + (small ? (i % 2) * 230 : [0, 232, 400, 600][i]), y = small ? 46 + Math.floor(i / 2) * 64 : 50;
    b += text(x, y, 32, v, { weight: 700 }) + text(x, y + 23, 16, k, { cls: 'd' });
  });
  // contribution calendar drawn as a patch panel: one port per day, lit on days with contributions
  const days = d.days.slice(-(weeks * 7 - (6 - d.lastDow)));
  const max = Math.max(4, ...days), shade = ['#171b21', '#1d5c3c', '#27925a', '#31b86f', C.green];
  for (let w = 0; w < weeks; w++) for (let r = 0; r < 7; r++) {
    const i = w * 7 + r; if (i >= days.length && days.length) continue;
    const c = days[i] || 0, lv = c ? Math.min(4, 1 + Math.floor((Math.sqrt(c / max)) * 3.99)) : 0;
    b += rect((pad + w * step).toFixed(1), (gy + r * step).toFixed(1), cell.toFixed(1), cell.toFixed(1), shade[lv], 'rx="2"');
  }
  if (d.langs.length) {
    let x = pad, legend = pad; const full = W - pad * 2;
    d.langs.forEach(([l, p], i) => { const w = full * p; b += rect(x.toFixed(1), ly - 14, Math.max(1, w - 2).toFixed(1), 8, LANG[l] || '#8f9aab'); x += w;
      const col = small ? i % 3 : i, row = small ? Math.floor(i / 3) : 0, lx = small ? pad + col * (full / 3) : legend, yy = ly + 18 + row * 22;
      b += `<circle cx="${(lx + 5).toFixed(1)}" cy="${yy - 5}" r="5" fill="${LANG[l] || '#8f9aab'}"/>` + text((lx + 16).toFixed(1), yy, small ? 14 : 14, `${l} ${Math.round(p * 100)}%`, { cls: 'd' });
      legend += 46 + (l.length + 4) * 7.4; });
  } else {
    b += text(pad, ly + 4, 16, d.updated ? 'Each port is one day. Lit means I contributed.' : 'Waiting for the first sync.', { cls: 'd' });
    if (d.updated) b += text(small ? pad : W - pad, small ? ly + 30 : ly + 4, 16, `synced ${d.updated}`, { cls: 'd m', anchor: small ? 'start' : 'end' });
  }
  return svg(W, H, d.updated ? `GitHub activity: ${n(d.year)} contributions in the past year, ${n(d.total)} all time, longest streak ${d.longest} days.` : 'GitHub activity, waiting for the first sync.', b);
}

async function api(url, token, body) {
  const r = await fetch(url, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body),
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': USER } });
  if (!r.ok) throw new Error(`GitHub answered ${r.status} for ${new URL(url).pathname}`);
  const j = await r.json();
  if (j.errors) throw new Error(j.errors.map(e => e.message).join('; '));
  return j;
}

export function summarise(map, today) {
  const keys = [...map.keys()].filter(k => k <= today).sort();
  const all = keys.map(k => map.get(k));
  let longest = 0, run = 0;
  for (const c of all) { run = c ? run + 1 : 0; longest = Math.max(longest, run); }
  let i = all.length - 1, current = 0;
  if (i >= 0 && !all[i]) i--;            // today isn't over yet, so it can't break a streak
  while (i >= 0 && all[i]) { current++; i--; }
  return { total: all.reduce((a, c) => a + c, 0), longest, current, days: all.slice(-371), lastDow: new Date(today + 'T00:00Z').getUTCDay() };
}

async function contributions(token) {
  const gql = async query => (await api('https://api.github.com/graphql', token, { query, variables: { u: USER } })).data.user;
  const cal = 'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}';
  const first = await gql(`query($u:String!){user(login:$u){contributionsCollection{contributionYears ${cal}}}}`);
  const years = first.contributionsCollection.contributionYears;
  const map = new Map();
  const add = c => c.contributionCalendar.weeks.forEach(w => w.contributionDays.forEach(x => map.set(x.date, x.contributionCount)));
  if (years.length) Object.values(await gql(`query($u:String!){user(login:$u){${years.map(y => `y${y}:contributionsCollection(from:"${y}-01-01T00:00:00Z",to:"${y}-12-31T23:59:59Z"){${cal}}`).join(' ')}}}`)).forEach(add);
  add(first.contributionsCollection);
  return { year: first.contributionsCollection.contributionCalendar.totalContributions, ...summarise(map, new Date().toISOString().slice(0, 10)) };
}

async function languages() {
  const sources = [[process.env.STATS_TOKEN, 'https://api.github.com/user/repos?affiliation=owner&per_page=100'],
    [process.env.ORG_STATS_TOKEN, `https://api.github.com/orgs/${ORG}/repos?per_page=100`]].filter(([t]) => t);
  const sum = {};
  for (const [token, url] of sources) {
    try {
      for (const repo of await api(url, token)) {
        if (repo.fork || EXCLUDE.includes(repo.name.toLowerCase())) continue;
        for (const [l, n] of Object.entries(await api(repo.languages_url, token))) sum[l] = (sum[l] || 0) + n;
      }
    } catch (e) { console.warn(`Languages skipped for one source: ${e.message}`); } // repo names are never logged
  }
  const all = Object.values(sum).reduce((a, b) => a + b, 0);
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l, n]) => [l, n / all]);
}

async function ping(p) {
  if (!p.check) return;
  for (let i = 0; i < 2; i++) {
    try { if ((await fetch(p.check, { signal: AbortSignal.timeout(15000) })).status < 500) return; } catch {}
  }
  p.down = true;
}

const mode = process.argv[2];
mkdirSync(OUT, { recursive: true });
let data;
if (mode !== '--projects') {
  if (mode === '--blank') data = { days: [], lastDow: 6, langs: [] };
  else if (mode === '--mock') {
    const map = new Map(); let s = 7;
    for (let i = 0; i < 700; i++) { s = (s * 16807) % 2147483647; map.set(new Date(Date.UTC(2026, 11, 18) - i * 864e5).toISOString().slice(0, 10), s % 10 < 4 ? 0 : s % 13); }
    data = { year: 1204, ...summarise(map, '2026-12-18'), updated: '18 Dec 2026', langs: process.argv[3] ? [['TypeScript', .61], ['JavaScript', .16], ['Java', .12], ['CSS', .06], ['Python', .03], ['HTML', .02]] : [] };
  } else {
    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN is missing');
    data = { ...(await contributions(token)), langs: await languages(), updated: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) };
    await Promise.all(PROJECTS.map(ping));
  }
}
for (const small of [false, true]) {
  const s = small ? '-sm' : '';
  if (mode !== '--projects') save(`hero${s}`, hero(small));
  PROJECTS.forEach((p, i) => save(`${p.id}${s}`, unit(p, i, PROJECTS.length, small)));
  if (mode !== '--projects') save(`stats${s}`, stats(data, small));
}
console.log(`Drew ${2 * (PROJECTS.length + (mode === '--projects' ? 0 : 2))} images.`);
