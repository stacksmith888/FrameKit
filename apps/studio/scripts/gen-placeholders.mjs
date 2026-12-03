// Writes the placeholder images used by the templates' sample props into public/templates/.
// They are fake product screenshots, avatars and a logo for "Acme Analytics"; replace them
// with your own files (or URLs) in the template props.
// Run: node scripts/gen-placeholders.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "../public/templates");
mkdirSync(out, { recursive: true });

const FONT = `font-family="Inter, 'Segoe UI', Arial, sans-serif"`;
const C = {
  bg: "#0b1020",
  panel: "#121a2e",
  border: "#1f2a44",
  text: "#e6eaf5",
  muted: "#8a94ad",
  primary: "#7c83ff",
  green: "#34d399",
  cyan: "#38bdf8",
  amber: "#fbbf24",
  pink: "#f472b6",
};

/** Deterministic pseudo-random sequence, so the files never change between runs. */
function seq(seed) {
  let s = seed;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}

function areaChart(x, y, w, h, values, color, id) {
  const max = Math.max(...values) * 1.1;
  const pts = values.map((v, i) => [x + (i / (values.length - 1)) * w, y + h - (v / max) * h]);
  const line = pts
    .map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`)
    .join(" ");
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="0.35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
<path d="${line} L${x + w} ${y + h} L${x} ${y + h} Z" fill="url(#${id})"/>
<path d="${line}" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`;
}

function dashboard() {
  const W = 1600;
  const H = 2000;
  const r = seq(7);
  const kpis = [
    ["Monthly revenue", "$84,210", "+14.2%", C.green],
    ["Active accounts", "3,482", "+6.8%", C.green],
    ["Avg. session", "12m 40s", "+1.9%", C.green],
    ["Churn", "1.8%", "-0.3 pts", C.green],
  ];
  const rev = Array.from({ length: 24 }, (_, i) => 40 + i * 2.4 + r() * 12);
  const rows = [
    ["Northwind Traders", "Team", "$1,240", "Active"],
    ["Globex Corporation", "Pro", "$890", "Active"],
    ["Initech", "Team", "$1,240", "Trial"],
    ["Umbrella Labs", "Pro", "$890", "Active"],
    ["Stark Industries", "Enterprise", "$4,800", "Active"],
    ["Wayne Analytics", "Pro", "$890", "Past due"],
    ["Hooli", "Team", "$1,240", "Active"],
    ["Vandelay Imports", "Personal", "$79", "Active"],
    ["Soylent Foods", "Pro", "$890", "Active"],
    ["Cyberdyne", "Enterprise", "$4,800", "Trial"],
  ];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT}>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<rect width="260" height="${H}" fill="${C.panel}"/><rect x="259" width="1" height="${H}" fill="${C.border}"/>
<rect x="32" y="34" width="34" height="34" rx="9" fill="${C.primary}"/>
<text x="80" y="59" font-size="22" font-weight="700" fill="${C.text}">Acme</text>`;
  ["Overview", "Revenue", "Customers", "Reports", "Integrations", "Settings"].forEach((l, i) => {
    const y = 120 + i * 52;
    if (i === 0)
      s += `<rect x="20" y="${y - 30}" width="220" height="44" rx="10" fill="${C.primary}" fill-opacity="0.16"/>`;
    s += `<text x="40" y="${y}" font-size="18" font-weight="${i === 0 ? 600 : 500}" fill="${i === 0 ? C.primary : C.muted}">${l}</text>`;
  });
  s += `<text x="300" y="70" font-size="32" font-weight="700" fill="${C.text}">Overview</text>
<text x="300" y="102" font-size="17" fill="${C.muted}">Last 30 days · All workspaces</text>
<rect x="1370" y="40" width="190" height="48" rx="12" fill="${C.primary}"/>
<text x="1465" y="71" font-size="17" font-weight="600" fill="#0b1020" text-anchor="middle">Export report</text>`;
  kpis.forEach(([label, value, delta, color], i) => {
    const x = 300 + i * 320;
    s += `<rect x="${x}" y="140" width="300" height="150" rx="16" fill="${C.panel}" stroke="${C.border}"/>
<text x="${x + 24}" y="184" font-size="17" fill="${C.muted}">${label}</text>
<text x="${x + 24}" y="236" font-size="38" font-weight="700" fill="${C.text}">${value}</text>
<text x="${x + 24}" y="268" font-size="16" font-weight="600" fill="${color}">${delta}</text>`;
  });
  s += `<rect x="300" y="320" width="1260" height="520" rx="16" fill="${C.panel}" stroke="${C.border}"/>
<text x="330" y="370" font-size="22" font-weight="600" fill="${C.text}">Revenue</text>
<text x="330" y="400" font-size="16" fill="${C.muted}">Daily, in USD</text>`;
  for (let i = 0; i < 5; i++)
    s += `<rect x="330" y="${440 + i * 85}" width="1200" height="1" fill="${C.border}"/>`;
  s += areaChart(330, 440, 1200, 360, rev, C.primary, "rev");
  s += `<rect x="300" y="870" width="620" height="420" rx="16" fill="${C.panel}" stroke="${C.border}"/>
<text x="330" y="920" font-size="22" font-weight="600" fill="${C.text}">Signups by channel</text>`;
  [
    ["Organic", 0.82, C.primary],
    ["Referral", 0.61, C.cyan],
    ["Paid search", 0.44, C.green],
    ["Social", 0.3, C.amber],
    ["Partners", 0.18, C.pink],
  ].forEach(([l, v, c], i) => {
    const y = 970 + i * 60;
    s += `<text x="330" y="${y + 22}" font-size="17" fill="${C.muted}">${l}</text>
<rect x="470" y="${y}" width="420" height="30" rx="8" fill="${C.border}"/>
<rect x="470" y="${y}" width="${(420 * v).toFixed(0)}" height="30" rx="8" fill="${c}"/>`;
  });
  s += `<rect x="940" y="870" width="620" height="420" rx="16" fill="${C.panel}" stroke="${C.border}"/>
<text x="970" y="920" font-size="22" font-weight="600" fill="${C.text}">Plan mix</text>
<circle cx="1110" cy="1100" r="120" fill="none" stroke="${C.border}" stroke-width="40"/>
<circle cx="1110" cy="1100" r="120" fill="none" stroke="${C.primary}" stroke-width="40" stroke-dasharray="380 754" transform="rotate(-90 1110 1100)"/>
<circle cx="1110" cy="1100" r="120" fill="none" stroke="${C.cyan}" stroke-width="40" stroke-dasharray="210 754" stroke-dashoffset="-380" transform="rotate(-90 1110 1100)"/>
<circle cx="1110" cy="1100" r="120" fill="none" stroke="${C.green}" stroke-width="40" stroke-dasharray="120 754" stroke-dashoffset="-590" transform="rotate(-90 1110 1100)"/>`;
  [
    ["Pro", "50%", C.primary],
    ["Team", "28%", C.cyan],
    ["Personal", "16%", C.green],
  ].forEach(([l, v, c], i) => {
    const y = 1040 + i * 50;
    s += `<circle cx="1300" cy="${y - 6}" r="8" fill="${c}"/><text x="1320" y="${y}" font-size="18" fill="${C.text}">${l}</text><text x="1520" y="${y}" font-size="18" fill="${C.muted}" text-anchor="end">${v}</text>`;
  });
  s += `<rect x="300" y="1320" width="1260" height="640" rx="16" fill="${C.panel}" stroke="${C.border}"/>
<text x="330" y="1370" font-size="22" font-weight="600" fill="${C.text}">Recent accounts</text>`;
  ["Account", "Plan", "MRR", "Status"].forEach((h, i) => {
    s += `<text x="${330 + [0, 520, 820, 1060][i]}" y="1420" font-size="15" font-weight="600" fill="${C.muted}">${h.toUpperCase()}</text>`;
  });
  rows.forEach(([a, p, m, st], i) => {
    const y = 1470 + i * 48;
    const sc = st === "Active" ? C.green : st === "Trial" ? C.cyan : C.amber;
    s += `<rect x="330" y="${y - 32}" width="1200" height="1" fill="${C.border}"/>
<text x="330" y="${y}" font-size="18" fill="${C.text}">${a}</text>
<text x="850" y="${y}" font-size="18" fill="${C.muted}">${p}</text>
<text x="1150" y="${y}" font-size="18" fill="${C.text}">${m}</text>
<rect x="1390" y="${y - 22}" width="${st.length * 10 + 28}" height="30" rx="15" fill="${sc}" fill-opacity="0.15"/>
<text x="1404" y="${y - 1}" font-size="15" font-weight="600" fill="${sc}">${st}</text>`;
  });
  return s + "</svg>\n";
}

function phoneScreen() {
  const W = 780;
  const H = 1900;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${FONT}>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<text x="48" y="110" font-size="56" font-weight="800" fill="${C.text}">Insights</text>
<text x="48" y="160" font-size="28" fill="${C.muted}">Generated from your last 30 days</text>`;
  const cards = [
    ["Revenue is up 14%", "Driven by Team plan upgrades in the EU.", C.primary],
    ["Churn risk: 3 accounts", "Usage dropped by more than 40% this week.", C.amber],
    ["Best channel: Referral", "Converts 2.3x better than paid search.", C.green],
    ["Forecast: $96k MRR", "Expected by the end of next quarter.", C.cyan],
    ["Activation improved", "Median time to first report is now 4 min.", C.pink],
  ];
  cards.forEach(([t, d, c], i) => {
    const y = 220 + i * 320;
    s += `<rect x="40" y="${y}" width="700" height="290" rx="36" fill="${C.panel}" stroke="${C.border}" stroke-width="2"/>
<rect x="80" y="${y + 40}" width="72" height="72" rx="20" fill="${c}" fill-opacity="0.18"/>
<circle cx="116" cy="${y + 76}" r="14" fill="${c}"/>
<text x="80" y="${y + 172}" font-size="38" font-weight="700" fill="${C.text}">${t}</text>
<text x="80" y="${y + 222}" font-size="27" fill="${C.muted}">${d}</text>`;
  });
  return s + "</svg>\n";
}

const phoneHead = (
  title,
  sub,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1900" viewBox="0 0 780 1900" ${FONT}>
<rect width="780" height="1900" fill="${C.bg}"/>
<text x="48" y="110" font-size="56" font-weight="800" fill="${C.text}">${title}</text>
<text x="48" y="160" font-size="28" fill="${C.muted}">${sub}</text>
`;
const phoneCard = (y, h) =>
  `<rect x="40" y="${y}" width="700" height="${h}" rx="36" fill="${C.panel}" stroke="${C.border}" stroke-width="2"/>\n`;

/** Goals with progress rings (AppPreview). */
function phoneGoals() {
  let s = phoneHead("Goals", "This quarter · 3 of 4 on track");
  const goals = [
    ["MRR $100k", 0.84, C.primary, "$84.2k so far"],
    ["2,000 new accounts", 0.62, C.green, "1,240 so far"],
    ["Churn under 2%", 0.95, C.cyan, "1.8% this month"],
    ["NPS 50", 0.48, C.amber, "Now 24, needs work"],
  ];
  goals.forEach(([name, p, c, sub], i) => {
    const y = 220 + i * 330;
    const [cx, cy, r] = [160, y + 150, 78];
    const L = 2 * Math.PI * r;
    s += phoneCard(y, 300);
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.border}" stroke-width="22"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${(L * p).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>
<text x="${cx}" y="${cy + 13}" font-size="36" font-weight="800" fill="${C.text}" text-anchor="middle">${Math.round(p * 100)}%</text>
<text x="290" y="${y + 140}" font-size="36" font-weight="700" fill="${C.text}">${name}</text>
<text x="290" y="${y + 190}" font-size="26" fill="${C.muted}">${sub}</text>
`;
  });
  return s + "</svg>\n";
}

/** Revenue total, a 30-day area chart and revenue by plan (AppPreview). */
function phoneRevenue() {
  let s = phoneHead("Revenue", "Last 30 days");
  s += phoneCard(220, 620);
  s += `<text x="80" y="320" font-size="72" font-weight="800" fill="${C.text}">$84,210</text>
<text x="80" y="372" font-size="28" font-weight="600" fill="${C.green}">+14.2% vs last month</text>
`;
  const pts = Array.from({ length: 30 }, (_, i) => [
    80 + (i * 620) / 29,
    760 - (150 + 120 * Math.sin(i / 4) * 0.6 + i * 7),
  ]);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  s += `<polygon points="80,800 ${line} 700,800" fill="${C.primary}" fill-opacity="0.22"/>
<polyline points="${line}" fill="none" stroke="${C.primary}" stroke-width="6" stroke-linejoin="round"/>
`;
  const rows = [
    ["Team plan", "$41,900", "+22%"],
    ["Starter", "$23,480", "+9%"],
    ["Enterprise", "$15,600", "+6%"],
    ["Add-ons", "$3,230", "+3%"],
  ];
  rows.forEach(([n, v, ch], i) => {
    const y = 880 + i * 200;
    s += phoneCard(y, 170);
    s += `<text x="80" y="${y + 75}" font-size="34" font-weight="700" fill="${C.text}">${n}</text>
<text x="80" y="${y + 120}" font-size="26" fill="${C.green}">${ch}</text>
<text x="700" y="${y + 100}" font-size="38" font-weight="700" fill="${C.text}" text-anchor="end">${v}</text>
`;
  });
  return s + "</svg>\n";
}

function avatar(initials, a, b) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" ${FONT}>
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="256" height="256" fill="url(#g)"/>
<text x="128" y="152" font-size="88" font-weight="700" fill="#fff" fill-opacity="0.92" text-anchor="middle">${initials}</text>
</svg>\n`;
}

const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 48 48">
<rect width="48" height="48" rx="12" fill="#7c83ff"/>
<path d="M13 34 L24 13 L35 34" fill="none" stroke="#0b1020" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M18 26 H30" stroke="#0b1020" stroke-width="5" stroke-linecap="round"/>
</svg>\n`;

/** The same dashboard in a plain, dated light style: the "before" image for comparisons. */
function legacyDashboard() {
  const swap = {
    [C.bg]: "#e5e7eb",
    [C.panel]: "#ffffff",
    [C.border]: "#c4c8d0",
    [C.text]: "#1f2937",
    [C.muted]: "#6b7280",
    [C.primary]: "#6b7280",
    [C.green]: "#4b5563",
    [C.cyan]: "#9ca3af",
    [C.amber]: "#9ca3af",
    [C.pink]: "#9ca3af",
  };
  return dashboard()
    .replace(/#[0-9a-f]{6}/gi, (hex) => swap[hex.toLowerCase()] ?? hex)
    .replaceAll(FONT, `font-family="Georgia, 'Times New Roman', serif"`);
}

const files = {
  "dashboard.svg": dashboard(),
  "dashboard-legacy.svg": legacyDashboard(),
  "phone-insights.svg": phoneScreen(),
  "phone-goals.svg": phoneGoals(),
  "phone-revenue.svg": phoneRevenue(),
  "avatar-ada.svg": avatar("AP", "#7c83ff", "#38bdf8"),
  "avatar-marcus.svg": avatar("MO", "#f472b6", "#fbbf24"),
  "avatar-lin.svg": avatar("LW", "#34d399", "#38bdf8"),
  "logo.svg": logo,
};
for (const [name, svg] of Object.entries(files)) writeFileSync(join(out, name), svg);
console.log(`wrote ${Object.keys(files).length} files to ${out}`);
