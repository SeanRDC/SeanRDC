// Builds the patent-style README art: assets/patent/{header,fig1}-{light,dark}.svg
// Fonts are subset through Google Fonts (text=) and embedded as base64, because
// GitHub renders README SVGs as <img>, which cannot load external fonts.
// Run: node scripts/build-patent.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";

const OUT = new URL("../assets/patent/", import.meta.url);

const THEMES = {
  light: { paper: "#eef1f3", ink: "#1c2a44", faint: "#56606f", rule: "#b9c1cc", mark: "#b4372c", texture: false },
  dark:  { paper: "#173a6b", ink: "#eaf2ff", faint: "#9fb6d8", rule: "#4f6f9c", mark: "#ffd27a", texture: true },
};

const SERIF = `'Libre Caslon Text', 'Times New Roman', Georgia, serif`;
const MONO = `'Courier Prime', 'Courier New', Courier, monospace`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- content ----------
const ABSTRACT = [
  "A developer configured to receive everyday problems and return working software. The",
  "developer comprises a Python core, an automation layer built on n8n, and a design layer",
  "trained under Google’s UX certificate. Certified by IBM as an AI developer. Operates from",
  "the Philippines in UTC+8.",
];

function texture(t, w, h) {
  if (!t.texture) return "";
  return `<pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#ffffff" opacity=".07"/></pattern>
  <rect width="${w}" height="${h}" rx="6" fill="url(#dots)"/>`;
}

function header(t) {
  const W = 1000, H = 520;
  const inid = (n) => `<tspan fill="${t.faint}">(${n})</tspan> `;
  return {
    W, H,
    label: "Patent application front page. Pub. No. SRDC 2026/0021 A1, Nov. 28, 2026. Title: Autonomous agent for full-stack automation, and method of building it. Inventor: Sean Rhani Dela Cruz, Philippines. Assignee: Flyrank AI (backend AI intern). Abstract: " + ABSTRACT.join(" "),
    css: `
      .mono{font-family:${MONO};font-size:17px;fill:${t.ink}}
      .b{font-weight:700}
      .title{font-family:${SERIF};font-weight:700;font-size:37px;fill:${t.ink}}
      .body{font-family:${SERIF};font-size:18px;fill:${t.ink}}
      .in{opacity:0;animation:in .7s ease forwards;animation-delay:var(--d)}
      @keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
      @media (prefers-reduced-motion:reduce){.in{animation:none;opacity:1}}`,
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <g class="mono">
    <text x="44" y="52">${inid(12)}<tspan class="b">Patent Application Publication</tspan></text>
    <text x="44" y="78">Dela Cruz</text>
    <text x="956" y="52" text-anchor="end">${inid(10)}Pub. No.: <tspan class="b">SRDC 2026/0021 A1</tspan></text>
    <text x="956" y="78" text-anchor="end">${inid(43)}Pub. Date: Nov. 28, 2026</text>
  </g>
  <line x1="44" x2="956" y1="100" y2="100" stroke="${t.ink}" stroke-width="1.5"/>
  <line x1="44" x2="956" y1="105" y2="105" stroke="${t.ink}" stroke-width="1.5"/>
  <g class="in" style="--d:.1s">
    <text class="mono" x="44" y="140" fill="${t.faint}">(54)</text>
    <text class="title" x="44" y="186">Autonomous agent for full-stack automation,</text>
    <text class="title" x="44" y="234">and method of building it</text>
  </g>
  <g class="mono in" style="--d:.35s">
    <text x="44" y="282">${inid(72)}Inventor: Sean Rhani Dela Cruz, Philippines</text>
    <text x="44" y="308">${inid(22)}Filed: age 21, BS Computer Science</text>
    <text x="580" y="282">${inid(73)}Assignee: Flyrank AI</text>
    <text x="580" y="308">${inid(51)}Int. Cl.: G06N 3/00, G06F 8/00</text>
  </g>
  <line x1="44" x2="956" y1="334" y2="334" stroke="${t.rule}" stroke-width="1"/>
  <g class="in" style="--d:.6s">
    <text class="mono" x="44" y="368">${inid(57)}<tspan class="b">Abstract</tspan></text>
    ${ABSTRACT.map((l, i) => `<text class="body" x="${i === 0 ? 80 : 44}" y="${404 + i * 28}">${esc(l)}</text>`).join("\n    ")}
  </g>`,
  };
}

function fig1(t) {
  const W = 760, H = 440;
  const box = (x, y, w, h, d) => `<rect class="ln" pathLength="1" x="${x}" y="${y}" width="${w}" height="${h}" style="--d:${d}s"/>`;
  const wire = (d, delay) => `<path class="ln" pathLength="1" d="${d}" marker-end="url(#arw)" style="--d:${delay}s"/>`;
  const ref = (path, n, x, y) => `<path class="lt" d="${path}"/><text class="num" x="${x}" y="${y}">${n}</text>`;
  return {
    W, H,
    label: "FIG. 1: the inventor, reference 10, receives six subsystems: languages 12, frontend 14, backend 16, data and cloud 18, devops 20 and design 22, and outputs 12 verified badges, reference 24.",
    css: `
      text{font-family:${MONO};font-size:13px;fill:${t.ink}}
      .num{font-weight:700}
      .cap{font-family:${SERIF};font-style:italic;font-size:21px}
      .ln{fill:none;stroke:${t.ink};stroke-width:1.6;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.4s cubic-bezier(.4,.1,.2,1) forwards;animation-delay:var(--d)}
      .lt{fill:none;stroke:${t.ink};stroke-width:1}
      .out{stroke:${t.mark}}
      .fade{opacity:0;animation:fade .6s ease forwards;animation-delay:var(--d)}
      @keyframes draw{to{stroke-dashoffset:0}}
      @keyframes fade{to{opacity:1}}
      @media (prefers-reduced-motion:reduce){.ln{animation:none;stroke-dashoffset:0}.fade{animation:none;opacity:1}}`,
    defs: `
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${t.ink}" stroke-width="1"/></pattern>
    <marker id="arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10" fill="none" stroke="${t.ink}" stroke-width="1.4"/></marker>`,
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <g transform="translate(0 6)">
  ${box(290, 150, 180, 120, 0)}
  <rect x="298" y="158" width="164" height="104" fill="url(#hatch)" opacity=".28" class="fade" style="--d:.9s"/>
  <rect x="318" y="186" width="124" height="48" fill="${t.paper}" stroke="${t.ink}" stroke-width="1" class="fade" style="--d:1s"/>
  <text x="380" y="215" text-anchor="middle" class="fade" style="--d:1.1s">SEAN</text>
  ${box(40, 40, 150, 56, .3)}${box(305, 30, 150, 56, .4)}${box(570, 40, 150, 56, .5)}
  ${box(40, 324, 150, 56, .6)}${box(305, 334, 150, 56, .7)}${box(570, 324, 150, 56, .8)}
  <g class="fade" style="--d:1.2s" text-anchor="middle">
    <text x="115" y="73">languages</text><text x="380" y="63">frontend</text><text x="645" y="73">backend</text>
    <text x="115" y="357">data + cloud</text><text x="380" y="367">devops</text><text x="645" y="357">design</text>
  </g>
  ${wire("M190 80 L290 170", .9)}${wire("M380 86 L380 150", 1)}${wire("M570 80 L470 170", 1.1)}
  ${wire("M190 340 L290 250", 1.2)}${wire("M380 334 L380 270", 1.3)}${wire("M570 340 L470 250", 1.4)}
  <path class="lt fade" d="M470 210 L594 210" stroke-dasharray="4 4" marker-end="url(#arw)" style="--d:1.6s"/>
  <circle class="ln out" pathLength="1" cx="640" cy="210" r="42" style="--d:1.5s"/>
  <text x="640" y="206" text-anchor="middle" class="fade num" style="--d:2s;font-size:18px">12</text>
  <text x="640" y="224" text-anchor="middle" class="fade" style="--d:2s;font-size:10px">badges</text>
  <g class="fade" style="--d:1.8s">
    ${ref("M470 150 q22 -18 40 -10", 10, 514, 146)}
    ${ref("M40 50 q-14 -8 -10 -22", 12, 20, 22)}
    ${ref("M455 40 q16 -10 30 -6", 14, 490, 40)}
    ${ref("M720 50 q14 -10 10 -24", 16, 724, 22)}
    ${ref("M40 370 q-14 10 -10 26", 18, 20, 412)}
    ${ref("M455 380 q16 10 30 8", 20, 490, 396)}
    ${ref("M720 370 q14 10 10 26", 22, 724, 412)}
    ${ref("M670 245 q16 16 34 14", 24, 708, 264)}
  </g>
  <text class="cap fade" x="40" y="225" style="--d:2.1s">FIG. 1</text>
  </g>`,
  };
}

// {n} marks a bold reference numeral, rendered as "(n)".
const CLAIMS = [
  "An agent {10}, comprising: a language layer {12} of Python, JavaScript, TypeScript, Java, Dart, HTML5, CSS3 and PowerShell.",
  "The agent of claim 1, further comprising a frontend and mobile layer {14} of React, Next.js, Vue, React Native, Flutter, Electron, Tailwind CSS, Three.js and WebGL, with React Query, React Router, React Hook Form, Semantic UI React and jQuery.",
  "The agent of claim 1, wherein a backend layer {16} consists of Node.js, Express, Django, Flask and OpenAPI.",
  "The agent of claim 3, persisting state in MongoDB, PostgreSQL, MySQL, SQLite or Firebase, and deployed {18} to AWS, Vercel, Render or Apache.",
  "The agent of claim 4, built and shipped {20} with Docker, Git, GitHub, GitLab, GitHub Actions, GitLab CI, Vite, Webpack, npm, Nodemon, Cisco and Windows Terminal.",
  "The agent of claim 1, wherein interfaces are designed {22} in Figma, Photoshop, After Effects, Canva and Notion.",
];
const plain = (s) => s.replace(/\{(\d+)\}/g, "($1)");

function wrapWords(s, max) {
  const lines = [];
  let cur = "";
  for (const w of s.split(" ")) {
    const next = cur ? cur + " " + w : w;
    if (plain(next).length > max && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
const richLine = (l, t) =>
  esc(l).replace(/\{(\d+)\}/g, `<tspan font-weight="700" fill="${t.ink}">($1)</tspan>`);

function stripCss(t) {
  return `
      .lab{font-family:${MONO};font-size:17px;fill:${t.ink};font-weight:700}
      .sub{font-family:${MONO};font-size:14px;fill:${t.mark}}
      .inid{fill:${t.faint};font-weight:400}`;
}

function claims(t) {
  const W = 1000, LH = 28, GAP = 14;
  let y = 104;
  const blocks = CLAIMS.map((c, i) => {
    const lines = wrapWords(c, 92);
    const top = y;
    y += lines.length * LH + GAP;
    return `<g class="in" style="--d:${(0.15 + i * 0.12).toFixed(2)}s">
    <text class="cn" x="44" y="${top}">${i + 1}.</text>
    ${lines.map((l, j) => `<text class="ct" x="84" y="${top + j * LH}">${richLine(l, t)}</text>`).join("\n    ")}
  </g>`;
  });
  const H = y + 14;
  return {
    W, H,
    label: "What is claimed is: " + CLAIMS.map((c, i) => `${i + 1}. ${plain(c)}`).join(" "),
    css: stripCss(t) + `
      .cn{font-family:${MONO};font-size:17px;font-weight:700;fill:${t.ink}}
      .ct{font-family:${SERIF};font-size:18px;fill:${t.ink}}
      .in{opacity:0;animation:in .6s ease forwards;animation-delay:var(--d)}
      @keyframes in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
      @media (prefers-reduced-motion:reduce){.in{animation:none;opacity:1}}`,
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <text class="lab" x="44" y="46">What is claimed is:</text>
  <line x1="44" x2="956" y1="62" y2="62" stroke="${t.rule}" stroke-width="1"/>
  ${blocks.join("\n  ")}`,
  };
}

// Section title strip that matches the paper sheets.
function strip(t, { inid, title, sub }) {
  const W = 1000, H = 64;
  return {
    W, H,
    label: `${inid ? `(${inid}) ` : ""}${title}${sub ? `, ${sub}` : ""}`,
    css: stripCss(t),
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <text class="lab" x="44" y="40">${inid ? `<tspan class="inid">(${inid})</tspan> ` : ""}${esc(title)}</text>
  ${sub ? `<text class="sub" x="956" y="40" text-anchor="end">${esc(sub)}</text>` : ""}`,
  };
}
const STRIPS = {
  exhibits: { title: "Exhibits (24)", sub: "verified, 12 of 12" },
  correspondence: { inid: 74, title: "Correspondence", sub: "contact the inventor" },
};

// ---------- exhibits (one card per badge, so each stays its own link) ----------
export const EXHIBITS = [
  ["ibm-badge.png", "IBM AI Developer"],
  ["python-for-app-badge.png", "Python for GenAI"],
  ["genai-sofdev-badge.png", "GenAI for Software Dev"],
  ["python-essentials-2-badge.png", "Python Essentials 2"],
  ["java-essentials-2.png", "JavaScript Essentials"],
  ["intro-modern.png", "Intro to Modern AI"],
  ["python-badge.png", "HackerRank Python"],
  ["30-days-badge.png", "HackerRank 30 Days"],
  ["prompt-badge.png", "Prompt Engineering"],
  ["ux-design-badge.png", "Google UX Design"],
  ["networks-badge.png", "Networks"],
  ["java-bronze.png", "HackerRank Java Bronze"],
];

function exhibit(t, i, png) {
  const [, name] = EXHIBITS[i];
  const W = 240, H = 300;
  return {
    W, H, span: 1 / 6,
    label: `Exhibit ${i + 1}: ${name}`,
    css: `
      .ex{font-family:${MONO};font-size:17px;font-weight:700;fill:${t.ink}}
      .nm{font-family:${MONO};font-size:13px;fill:${t.faint}}`,
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${t.rule}" stroke-width="1"/>
  <image x="35" y="26" width="170" height="170" preserveAspectRatio="xMidYMid meet" href="data:image/png;base64,${png.toString("base64")}"/>
  <line x1="30" x2="${W - 30}" y1="214" y2="214" stroke="${t.rule}" stroke-width="1"/>
  <text class="ex" x="${W / 2}" y="244" text-anchor="middle">EX. ${i + 1}</text>
  <text class="nm" x="${W / 2}" y="268" text-anchor="middle">${esc(name)}</text>`,
  };
}

// ---------- correspondence (one card per link, five across; the links live in README.md) ----------
export const CONTACTS = [
  ["LinkedIn", "in/sean-rhani-dela-cruz"],
  ["CodePen", "SEAN-RHANI-DELA-CRUZ"],
  ["Facebook", "SrJarin.DelaCruz"],
  ["Email", "send a message"],
  ["Credly", "all badges"],
];

function contact(t, i) {
  const [name, handle] = CONTACTS[i];
  const W = 200, H = 84;
  return {
    W, H, span: 1 / 5,
    label: `${name}: ${handle}`,
    css: `
      .k{font-family:${MONO};font-size:13px;fill:${t.faint}}
      .n{font-family:${MONO};font-size:18px;font-weight:700;fill:${t.ink}}
      .h{font-family:${MONO};font-size:11px;fill:${t.mark}}`,
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <text class="k" x="20" y="34">(${String.fromCharCode(97 + i)})</text>
  <text class="n" x="48" y="34">${esc(name)}</text>
  <text class="h" x="20" y="60">${esc(handle)} ↗</text>`,
  };
}

// ---------- live figures (redrawn daily by .github/workflows/patent-figures.yml) ----------
const USER = "SeanRDC";
const GH_HEADERS = { "User-Agent": "patent-figures", Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };

async function getLanguages() {
  const repos = await (await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`, { headers: GH_HEADERS })).json();
  if (!Array.isArray(repos)) throw new Error("repos: " + JSON.stringify(repos).slice(0, 200));
  const own = repos.filter((r) => !r.fork);
  const totals = {};
  for (const r of own) {
    const langs = await (await fetch(r.languages_url, { headers: GH_HEADERS })).json();
    for (const [k, v] of Object.entries(langs)) totals[k] = (totals[k] || 0) + v;
  }
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 6).map(([k, v]) => [k, (v / sum) * 100]);
  const rest = sorted.slice(6).reduce((a, [, v]) => a + v, 0);
  if (rest) top.push(["Other", (rest / sum) * 100]);
  return { repos: own.length, top };
}

async function getCalendar() {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: { "User-Agent": "patent-figures" } })).text();
  const days = {};
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="contribution-day-component-(\d+)-(\d+)"\s+data-level="(\d)"/g))
    days[`${m[2]}-${m[3]}`] = { date: m[1], dow: +m[2], week: +m[3], level: +m[4], count: 0 };
  for (const m of html.matchAll(/for="contribution-day-component-(\d+)-(\d+)"[^>]*>(\d+|No) contribution/g))
    if (days[`${m[1]}-${m[2]}`]) days[`${m[1]}-${m[2]}`].count = m[3] === "No" ? 0 : +m[3];
  const list = Object.values(days).sort((a, b) => a.date.localeCompare(b.date));
  if (list.length < 300) throw new Error(`calendar: only ${list.length} days parsed`);
  let longest = 0, run = 0;
  for (const d of list) { run = d.count ? run + 1 : 0; longest = Math.max(longest, run); }
  let current = 0, i = list.length - 1;
  if (!list[i].count) i--; // today may simply not have started yet
  for (; i >= 0 && list[i].count; i--) current++;
  return { list, total: list.reduce((a, d) => a + d.count, 0), longest, current };
}

function hatchDefs(t) {
  const p = (id, w, rot, extra = "") =>
    `<pattern id="${id}" width="${w}" height="${w}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><line x1="0" y1="0" x2="0" y2="${w}" stroke="${t.ink}" stroke-width="1.1"/>${extra}</pattern>`;
  return [
    p("p0", 6, 45), p("p1", 6, -45), p("p2", 5, 0), p("p3", 5, 90),
    p("p4", 6, 45, `<line x1="0" y1="0" x2="${6}" y2="0" stroke="${t.ink}" stroke-width="1.1"/>`),
    `<pattern id="p5" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="${t.ink}"/></pattern>`,
    p("p6", 9, 30),
    // calendar density: sparse, dense, cross, solid
    p("l1", 6, 45), p("l2", 3.2, 45),
    p("l3", 4, 45, `<line x1="0" y1="0" x2="4" y2="0" stroke="${t.ink}" stroke-width="1.1"/>`),
  ].join("\n    ");
}

const figCss = (t) => `
      text{font-family:${MONO};fill:${t.ink}}
      .cap{font-family:${SERIF};font-style:italic;font-size:22px}
      .sub{font-size:14px;fill:${t.faint}}
      .lbl{font-size:15px}
      .val{font-size:15px;font-weight:700}
      .tick{font-size:12px;fill:${t.faint}}
      .big{font-size:30px;font-weight:700}
      .grow{transform-box:fill-box;transform-origin:left center;transform:scaleX(0);animation:grow 1.1s cubic-bezier(.3,.1,.2,1) forwards;animation-delay:var(--d)}
      .fade{opacity:0;animation:fade .5s ease forwards;animation-delay:var(--d)}
      @keyframes grow{to{transform:scaleX(1)}}
      @keyframes fade{to{opacity:1}}
      @media (prefers-reduced-motion:reduce){.grow{animation:none;transform:none}.fade{animation:none;opacity:1}}`;

function fig2(t, data) {
  const W = 1000, X0 = 230, XW = 600, ROW = 40, TOP = 96;
  const H = TOP + data.top.length * ROW + 40;
  const max = Math.max(...data.top.map(([, v]) => v));
  const step = max > 50 ? 25 : 10;
  const axisMax = Math.ceil(max / step) * step;
  const x = (v) => X0 + (v / axisMax) * XW;
  const ticks = [];
  for (let v = 0; v <= axisMax; v += step) ticks.push(v);
  const yEnd = TOP + data.top.length * ROW - 8;
  return {
    W, H,
    label: `FIG. 2: language distribution by bytes across ${data.repos} public repositories. ` + data.top.map(([k, v]) => `${k} ${v.toFixed(1)}%`).join(", "),
    css: figCss(t),
    defs: hatchDefs(t),
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <text class="cap" x="44" y="52">FIG. 2</text>
  <text class="sub" x="956" y="50" text-anchor="end">Language distribution, by bytes, ${data.repos} public repositories</text>
  <line x1="44" x2="956" y1="68" y2="68" stroke="${t.rule}"/>
  ${ticks.map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="${TOP - 14}" y2="${yEnd}" stroke="${t.rule}" stroke-dasharray="${v ? "2 4" : "0"}"/>
  <text class="tick" x="${x(v)}" y="${yEnd + 20}" text-anchor="middle">${v}%</text>`).join("\n  ")}
  ${data.top.map(([k, v], i) => {
    const y = TOP + i * ROW, w = Math.max(2, x(v) - X0);
    return `<text class="lbl" x="${X0 - 16}" y="${y + 13}" text-anchor="end">${esc(k)}</text>
  <g class="grow" style="--d:${(0.1 + i * 0.1).toFixed(2)}s"><rect x="${X0}" y="${y - 4}" width="${w}" height="22" fill="${t.paper}"/><rect x="${X0}" y="${y - 4}" width="${w}" height="22" fill="url(#p${i})" stroke="${t.ink}" stroke-width="1.4"/></g>
  <text class="val fade" x="${X0 + w + 10}" y="${y + 13}" style="--d:${(0.9 + i * 0.1).toFixed(2)}s">${v.toFixed(1)}%</text>`;
  }).join("\n  ")}`,
  };
}

function fig3(t, cal) {
  const W = 1000, C = 13, G = 3, X0 = 70, Y0 = 178;
  const weeks = Math.max(...cal.list.map((d) => d.week)) + 1;
  const H = Y0 + 7 * (C + G) + 62;
  const fill = ["none", "url(#l1)", "url(#l2)", "url(#l3)", t.ink];
  const months = [];
  let last = "";
  for (const d of cal.list) {
    if (d.dow !== 0) continue;
    const m = new Date(d.date + "T00:00:00Z").toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    if (m !== last) { months.push([d.week, m]); last = m; }
  }
  const cell = (d) => `<rect x="${X0 + d.week * (C + G)}" y="${Y0 + d.dow * (C + G)}" width="${C}" height="${C}" fill="${fill[d.level] === "none" ? t.paper : fill[d.level]}" stroke="${d.level ? t.ink : t.rule}" stroke-width="1"/>`;
  const byWeek = {};
  for (const d of cal.list) (byWeek[d.week] ||= []).push(d);
  const stat = (x, n, label) => `<text class="big" x="${x}" y="108">${n}</text><text class="sub" x="${x}" y="128">${label}</text>`;
  const legendX = 956 - 5 * (C + G) - 40;
  return {
    W, H,
    label: `FIG. 3: contribution record for the past year. ${cal.total} contributions, current streak ${cal.current} days, longest streak ${cal.longest} days.`,
    css: figCss(t),
    defs: hatchDefs(t),
    body: `
  <rect width="${W}" height="${H}" rx="6" fill="${t.paper}"/>
  ${texture(t, W, H)}
  <text class="cap" x="44" y="52">FIG. 3</text>
  <text class="sub" x="956" y="50" text-anchor="end">Contribution record, past 12 months</text>
  <line x1="44" x2="956" y1="68" y2="68" stroke="${t.rule}"/>
  ${stat(44, cal.total.toLocaleString("en-US"), "contributions")}${stat(300, cal.current + (cal.current === 1 ? " day" : " days"), "current streak")}${stat(556, cal.longest + (cal.longest === 1 ? " day" : " days"), "longest streak")}
  ${months.filter(([w], i) => w < weeks - 1 && !(months[i + 1] && months[i + 1][0] - w < 3)).map(([w, m]) => `<text class="tick" x="${X0 + w * (C + G)}" y="${Y0 - 8}">${m}</text>`).join("")}
  <text class="tick" x="${X0 - 10}" y="${Y0 + 1 * (C + G) + 10}" text-anchor="end">Mon</text>
  <text class="tick" x="${X0 - 10}" y="${Y0 + 3 * (C + G) + 10}" text-anchor="end">Wed</text>
  <text class="tick" x="${X0 - 10}" y="${Y0 + 5 * (C + G) + 10}" text-anchor="end">Fri</text>
  ${Object.entries(byWeek).map(([w, ds]) => `<g class="fade" style="--d:${(w * 0.018).toFixed(3)}s">${ds.map(cell).join("")}</g>`).join("\n  ")}
  <text class="tick" x="${legendX - 8}" y="${H - 26}" text-anchor="end">less</text>
  ${[0, 1, 2, 3, 4].map((l) => `<rect x="${legendX + l * (C + G)}" y="${H - 36}" width="${C}" height="${C}" fill="${l ? fill[l] : t.paper}" stroke="${l ? t.ink : t.rule}"/>`).join("")}
  <text class="tick" x="${legendX + 5 * (C + G) + 4}" y="${H - 26}">more</text>`,
  };
}

// ---------- fonts ----------
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function fontFaces(family, axes, text) {
  const url = `https://fonts.googleapis.com/css2?family=${family}:${axes}&text=${encodeURIComponent(text)}&display=swap`;
  const css = await (await fetch(url, { headers: { "User-Agent": UA } })).text();
  const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map((m) => m[1]);
  if (!faces.length) throw new Error(`No faces returned for ${family}:\n${css.slice(0, 400)}`);
  const out = [];
  for (const f of faces) {
    const name = f.match(/font-family:\s*'([^']+)'/)[1];
    const style = f.match(/font-style:\s*(\w+)/)[1];
    const weight = f.match(/font-weight:\s*(\d+)/)[1];
    const src = f.match(/url\(([^)]+)\)/)[1];
    const buf = Buffer.from(await (await fetch(src, { headers: { "User-Agent": UA } })).arrayBuffer());
    out.push(`@font-face{font-family:'${name}';font-style:${style};font-weight:${weight};src:url(data:font/woff2;base64,${buf.toString("base64")}) format('woff2')}`);
  }
  return out.join("\n");
}

const textOf = (svg) =>
  [...svg.matchAll(/>([^<>]+)</g)].map((m) => m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")).join("");

// Every sheet is inset by the same fraction of the README width (0.4% per side),
// so full-width sheets, 1/6-width exhibit cards and 1/5-width contact cards line
// up on the same edges and leave equal gaps when they sit side by side.
const INSET = 0.004;
function wrap({ W, H, label, css, defs = "", body, span = 1 }, fonts) {
  const m = +(INSET * W / span).toFixed(2);
  body = body.replaceAll(`<rect width="${W}" height="${H}" rx="6"`, `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" rx="5"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label).replace(/"/g, "&quot;")}">
  <title>${esc(label)}</title>
  <style>
${fonts}
${css}
  </style>
  <defs>${defs}</defs>
${body}
</svg>
`;
}

// ---------- build ----------
const parts = [];
for (const [name, t] of Object.entries(THEMES)) {
  parts.push([`header-${name}.svg`, header(t)], [`fig1-${name}.svg`, fig1(t)], [`claims-${name}.svg`, claims(t)]);
  for (const [key, s] of Object.entries(STRIPS)) parts.push([`strip-${key}-${name}.svg`, strip(t, s)]);
}
for (const [i, [file]] of EXHIBITS.entries()) {
  const png = await readFile(new URL(`badges/${file}`, OUT));
  for (const [name, t] of Object.entries(THEMES)) parts.push([`exhibit-${i + 1}-${name}.svg`, exhibit(t, i, png)]);
}
for (const [i] of CONTACTS.entries())
  for (const [name, t] of Object.entries(THEMES)) parts.push([`contact-${i + 1}-${name}.svg`, contact(t, i)]);
// Live data: if GitHub is unreachable, keep the last committed figures.
try {
  const [langs, cal] = await Promise.all([getLanguages(), getCalendar()]);
  for (const [name, t] of Object.entries(THEMES)) parts.push([`fig2-${name}.svg`, fig2(t, langs)], [`fig3-${name}.svg`, fig3(t, cal)]);
} catch (e) {
  console.warn("Skipping FIG. 2 and FIG. 3:", e.message);
}
await mkdir(OUT, { recursive: true });
for (const [file, p] of parts) {
  // Subset per file: only the characters this SVG draws, only the families it uses.
  const text = [...new Set(textOf(p.body))].join("");
  const fonts = [
    p.css.includes("Libre Caslon") ? await fontFaces("Libre+Caslon+Text", "ital,wght@0,400;0,700;1,400", text) : "",
    p.css.includes("Courier Prime") ? await fontFaces("Courier+Prime", "wght@400;700", text) : "",
  ].join("\n");
  const svg = wrap(p, fonts);
  await writeFile(new URL(file, OUT), svg);
  console.log(`${file}  ${(svg.length / 1024).toFixed(1)} KB`);
}
