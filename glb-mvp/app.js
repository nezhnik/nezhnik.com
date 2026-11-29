const GOAL = 4_000_000;

const ANNUAL_MULTIPLIER = 8.5;
// Historical records retain their original term; new offers are always annual.
const LEGACY_TERM_LABELS = new Map([
  ["1", "1 месяц"], ["3", "3 месяца"], ["6", "6 месяцев"],
  ["12", "1 год"], ["forever", "Навсегда"],
]);

// One canonical side image; historical left/right booking IDs stay independent.
// Только окрашенный металл, куда реально клеится плёнка: по панелям, не через щели.
// Не окна, не фары, не диски, не хром, не звезда, не номер, не диффузор.
const ZONES = {
  hood: { title: "Передний бампер", base: 45000, grid: [1, 1], box: [82.8, 49, 8, 11.5], sides: ["left", "right"] },
  rear: { title: "Задний угол", base: 28000, grid: [1, 2], box: [9.2, 46.5, 6.5, 10.5], sides: ["left", "right"] },
  "fender-l": { title: "Крыло справа", base: 14000, grid: [1, 1], box: [61.2, 43.2, 8, 10.5], sides: ["right"] },
  "door-fl": { title: "Передняя дверь справа", base: 25000, grid: [3, 2], box: [44.6, 43.2, 15.4, 12.6], sides: ["right"] },
  "door-rl": { title: "Задняя дверь справа", base: 22000, grid: [3, 2], box: [29.2, 43.2, 14.8, 12.6], sides: ["right"] },
  "quarter-l": { title: "Заднее крыло справа", base: 16000, grid: [2, 2], box: [18.4, 41.8, 9.6, 11.6], sides: ["right"] },
  "rocker-l": { title: "Порог справа", base: 9000, grid: [4, 1], box: [31.2, 56.6, 28, 3.6], sides: ["right"] },
  "rocker-l2": { title: "Порог 2 справа", base: 8000, grid: [4, 1], box: [31.2, 60.4, 28, 2.4], sides: ["right"] },
  "pillar-l": { title: "Задняя стойка справа", base: 12000, grid: [1, 2], box: [43.8, 42, 2.2, 14], sides: ["right"] },
  "rails-l": { title: "Под рейлингами справа", base: 10000, grid: [2, 1], box: [14, 26.5, 48, 14.5], sides: ["right"] },
  "fender-r": { title: "Крыло слева", base: 14000, grid: [1, 1], box: [61.2, 43.2, 8, 10.5], sides: ["left"] },
  "door-fr": { title: "Передняя дверь слева", base: 25000, grid: [3, 2], box: [44.6, 43.2, 15.4, 12.6], sides: ["left"] },
  "door-rr": { title: "Задняя дверь слева", base: 22000, grid: [3, 2], box: [29.2, 43.2, 14.8, 12.6], sides: ["left"] },
  "quarter-r": { title: "Заднее крыло слева", base: 16000, grid: [2, 2], box: [18.4, 41.8, 9.6, 11.6], sides: ["left"] },
  "rocker-r": { title: "Порог слева", base: 9000, grid: [4, 1], box: [31.2, 56.6, 28, 3.6], sides: ["left"] },
  "rocker-r2": { title: "Порог 2 слева", base: 8000, grid: [4, 1], box: [31.2, 60.4, 28, 2.4], sides: ["left"] },
  "pillar-r": { title: "Задняя стойка слева", base: 12000, grid: [1, 2], box: [43.8, 42, 2.2, 14], sides: ["left"] },
  "rails-r": { title: "Под рейлингами слева", base: 10000, grid: [2, 1], box: [14, 26.5, 48, 14.5], sides: ["left"] },
  "back-strip-l": { title: "Под стеклом слева", base: 14000, grid: [1, 1], box: [39.1, 40.4, 8.8, 2.4], sides: ["back"] },
  "back-strip-r": { title: "Под стеклом справа", base: 14000, grid: [1, 1], box: [52.1, 40.4, 8.8, 2.4], sides: ["back"] },
  "back-gate-l": { title: "Пятая дверь слева", base: 28000, grid: [1, 1], box: [34.8, 47.4, 8.4, 7.2], sides: ["back"] },
  "back-gate-r": { title: "Пятая дверь справа", base: 28000, grid: [1, 1], box: [56.8, 47.4, 8.4, 7.2], sides: ["back"] },
  "back-below-l": { title: "Багажник слева", base: 18000, grid: [1, 1], box: [34.8, 56.6, 7.6, 4.2], sides: ["back"] },
  "back-plate": { title: "Под номером", base: 22000, grid: [1, 1], box: [42.8, 56.6, 14.4, 4.2], sides: ["back"] },
  "back-below-r": { title: "Багажник справа", base: 18000, grid: [1, 1], box: [57.6, 56.6, 7.6, 4.2], sides: ["back"] },
  "back-bumper-l": { title: "Бампер слева", base: 16000, grid: [1, 1], box: [33, 63.6, 8, 2.8], sides: ["back"] },
  "back-bumper-r": { title: "Бампер справа", base: 16000, grid: [1, 1], box: [59, 63.6, 8, 2.8], sides: ["back"] },
  "back-quarter-l": { title: "Крыло слева, корма", base: 18000, grid: [1, 1], box: [31.3, 46.8, 3.2, 9.4], sides: ["back"] },
  "back-quarter-r": { title: "Крыло справа, корма", base: 18000, grid: [1, 1], box: [65.5, 46.8, 3.2, 9.4], sides: ["back"] },
  "top-hood": { title: "Капот", base: 40000, grid: [4, 2], box: [16.1, 32.6, 14.2, 30.3], sides: ["top"] },
  "top-over-ws": { title: "Над лобовым", base: 18000, grid: [1, 1], box: [41.1, 31.4, 5.4, 32.6], sides: ["top"] },
  "top-roof": { title: "Крыша", base: 8000, grid: [5, 2], box: [47, 30.8, 20.8, 33.8], sides: ["top"] },
  "top-hatch": { title: "Крышка багажника", base: 20000, grid: [2, 2], box: [74.9, 33.5, 10.7, 28.5], sides: ["top"] },
};

function ptsFromBox([x, y, w, h]) {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}
function validQuad(pts) {
  if (!Array.isArray(pts) || pts.length !== 4 || !pts.every((p) =>
    Array.isArray(p) && p.length === 2 && p.every((n) => Number.isFinite(n) && n >= 0 && n <= 100))) return false;
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4], c = pts[(i + 2) % 4];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(cross) < 1e-6 || (sign && Math.sign(cross) !== sign)) return false;
    sign = Math.sign(cross);
  }
  return true;
}
for (const [id, z] of Object.entries(ZONES)) {
  const points = typeof CAR_ZONE_POINTS !== "undefined" ? CAR_ZONE_POINTS[id] : null;
  z.pts = validQuad(points) ? points.map((p) => p.slice()) : ptsFromBox(z.box);
}

const SIDE_PAIRS = [
  ["fender-l", "fender-r"],
  ["door-fl", "door-fr"],
  ["door-rl", "door-rr"],
  ["quarter-l", "quarter-r"],
  ["rocker-l", "rocker-r"],
  ["rocker-l2", "rocker-r2"],
  ["pillar-l", "pillar-r"],
  ["rails-l", "rails-r"],
];
const SIDE_SRC = Object.fromEntries(SIDE_PAIRS.map(([a, b]) => [b, a]));
const VIEWS = ["right", "left", "back", "top"];

// Geometry is edited once in the source image's coordinates.
function viewPoints(points, view = side) {
  return points.map(([x, y]) => [view === "left" ? 100 - x : x, y]);
}

function syncMirror() {
  for (const [from, to] of SIDE_PAIRS) {
    ZONES[to].pts = ZONES[from].pts.map((p) => p.slice());
  }
}
syncMirror();

const $ = (id) => document.getElementById(id);
const money = (n) => new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " ₽";

function lerp(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function quadPt(pts, u, v) {
  return lerp(lerp(pts[0], pts[1], u), lerp(pts[3], pts[2], u), v);
}
function cellQuad(p, cols, rows, c, r) {
  const u0 = (c + 0.14) / cols, u1 = (c + 0.86) / cols;
  const v0 = (r + 0.16) / rows, v1 = (r + 0.84) / rows;
  return [quadPt(p, u0, v0), quadPt(p, u1, v0), quadPt(p, u1, v1), quadPt(p, u0, v1)];
}
function insetPoly(poly, t) {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  return poly.map(([x, y]) => [x + (cx - x) * t, y + (cy - y) * t]);
}
function inConvex(poly, p) {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (Math.abs(c) < 1e-8) continue;
    const s = c > 0 ? 1 : -1;
    if (!sign) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}
function rectIn(poly, { x, y, w, h }) {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].every((p) => inConvex(poly, p));
}
function logoFrame(poly, aspect = 1) {
  const inner = insetPoly(poly, 0.1);
  const b = bounds(inner);
  const ar = aspect > 0 ? aspect : 1;
  const k = ar * 5 / 8;
  let w, h;
  if (b.w / b.h > k) { h = b.h; w = k * h; }
  else { w = b.w; h = w / k; }
  let x = b.x + (b.w - w) / 2, y = b.y + (b.h - h) / 2;
  for (let i = 0; i < 16; i++) {
    if (rectIn(inner, { x, y, w, h })) break;
    w *= 0.9;
    h *= 0.9;
    x = b.x + (b.w - w) / 2;
    y = b.y + (b.h - h) / 2;
  }
  return { x, y, w, h };
}
function fitPose(poly, pose, aspect) {
  const base = logoFrame(poly, aspect);
  if (!validPose(pose)) return base;
  const pa = (pose.w * 8) / (pose.h * 5);
  if (Math.abs(pa - aspect) / Math.max(aspect, 0.01) < 0.12 && poseFits(poly, pose, aspect)) return pose;
  const mid = {
    x: pose.x + pose.w / 2 - base.w / 2,
    y: pose.y + pose.h / 2 - base.h / 2,
    w: base.w,
    h: base.h,
  };
  return poseFits(poly, mid, aspect) ? mid : base;
}
function poseFits(poly, pose, aspect) {
  if (!validPose(pose)) return false;
  const base = logoFrame(poly, aspect || (pose.w * 8) / (pose.h * 5));
  if (pose.w < base.w * 0.35 || pose.h < base.h * 0.35) return false;
  return rectIn(insetPoly(poly, 0.1), pose);
}
function validPose(pose) {
  return pose && [pose.x, pose.y, pose.w, pose.h].every(Number.isFinite) && pose.w > 0 && pose.h > 0;
}
function bookingPose(cell, booked) {
  let pose = booked?.pose;
  if (!validPose(pose)) return null;
  if (cell.physicalSide === "left" && booked.poseSpace !== "canonical") {
    pose = { ...pose, x: 100 - pose.x - pose.w };
  }
  return side === "left" ? { ...pose, x: 100 - pose.x - pose.w } : pose;
}
function bounds(poly) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function buildCells() {
  const cells = [];
  for (const [zoneId, zone] of Object.entries(ZONES)) {
    const [cols, rows] = zone.grid;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const canonical = cellQuad(zone.pts, cols, rows, c, r);
        for (const view of zone.sides) {
          // Shared legacy bumper IDs stay on the right; the left gets new IDs.
          const extraLeft = zone.sides.length > 1 && view === "left";
          const id = `${zoneId}${extraLeft ? "-left" : ""}-${r}-${c}`;
          const physicalSide = ["right", "left"].includes(view) ? view : null;
          cells.push({ id, zoneId, physicalSide, views: { [view]: viewPoints(canonical, view) } });
        }
      }
    }
  }
  return cells;
}

function crownEl() {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("class", "crown");
  s.setAttribute("viewBox", "0 0 16 16");
  s.setAttribute("aria-hidden", "true");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("fill", "currentColor");
  p.setAttribute("d", "M2 13h12v1.4H2V13Zm.6-7.2 2.6 2.8L8 3.4l2.8 5.2 2.6-2.8V11H2.6V5.8Z");
  s.appendChild(p);
  return s;
}

let CELLS = buildCells();
const STORE = "glb-mvp-v1";
const ZONE_STORE = "glb-mvp-zones-v2";
let side = "right";
let ready = false;
let editing = false;
let selected = null;
let previewImg = null;
let previewImgSrc = "";
let previewRevision = 0;
let bookings = {};
try {
  const stored = JSON.parse(localStorage.getItem(STORE) || "{}");
  if (stored && typeof stored === "object" && !Array.isArray(stored)) bookings = stored;
} catch {
  // Existing data is read-only; malformed or unavailable storage is never rewritten.
}

function safePublicUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

const content = typeof DREAMCAR_CONTENT !== "undefined" ? DREAMCAR_CONTENT : {};
// Public records override the same local prototype ID only in memory.
for (const [id, entry] of Object.entries(content.placements || {})) {
  if (entry?.confirmed === true && CELLS.some((cell) => cell.id === id)
    && Number.isFinite(entry.price) && entry.price > 0) {
    bookings[id] = { termId: "12", ...entry };
  }
}
const donationIds = new Set();
const donations = (Array.isArray(content.donations) ? content.donations : []).filter((entry) => {
  if (!entry || entry.confirmed !== true || typeof entry.id !== "string" || !entry.id.trim()
    || !Number.isFinite(entry.amount) || entry.amount <= 0 || donationIds.has(entry.id)) return false;
  donationIds.add(entry.id);
  return true;
});

function renderSupport() {
  const donationUrl = safePublicUrl(content.donationUrl);
  const contact = $("supportContact");
  if (donationUrl) {
    contact.href = donationUrl;
    contact.textContent = "Поддержать через CloudTips";
    document.querySelectorAll("[data-donate-link]").forEach((link) => { link.href = donationUrl; });
    $("supportNote").textContent = "Сумму укажешь на странице оплаты.";
  }
  $("supportersEmpty").hidden = donations.length > 0;
  const list = $("supportersList");
  list.replaceChildren();
  list.hidden = donations.length === 0;
  for (const donation of donations) {
    const item = document.createElement("li");
    const label = donation.publishName === true && donation.name ? donation.name : "Анонимный участник";
    const url = donation.publishName === true ? safePublicUrl(donation.url) : null;
    const name = document.createElement(url ? "a" : "span");
    name.textContent = label;
    if (url) { name.href = url; name.target = "_blank"; name.rel = "noopener noreferrer"; }
    const amount = document.createElement("strong");
    amount.textContent = money(donation.amount);
    item.append(name, amount);
    list.appendChild(item);
  }
}

function bookingFor(cell) {
  const entry = bookings[cell.id];
  return entry && typeof entry === "object" && !Array.isArray(entry) ? entry : null;
}
function cellTitle(cell) {
  const zone = ZONES[cell.zoneId];
  return zone.title + (zone.sides.length > 1 ? (cell.physicalSide === "left" ? " слева" : " справа") : "");
}

function renderGoal() {
  const list = CELLS.map(bookingFor).filter(Boolean);
  const raised = list.reduce((s, b) => s + (Number.isFinite(b.price) ? b.price : 0), 0)
    + donations.reduce((sum, donation) => sum + donation.amount, 0);
  $("raised").textContent = money(raised);
  $("soldCount").textContent = list.length;
  $("cellTotal").textContent = CELLS.length;
  $("leadCellTotal").textContent = CELLS.length;
  $("placementFrom").textContent = money(Math.min(...CELLS.map(priceOf)));
  $("goalPct").textContent = Math.round((raised / GOAL) * 100) + "%";
  $("bar").style.width = Math.min(100, (raised / GOAL) * 100) + "%";
}

function positionCellTooltip(button) {
  const tooltip = button?.querySelector(".cell-tooltip");
  if (!tooltip) return;
  tooltip.style.setProperty("--tooltip-shift", "0px");
  const rect = tooltip.getBoundingClientRect();
  const edge = 12;
  const shift = Math.max(edge - rect.left, Math.min(0, document.documentElement.clientWidth - edge - rect.right));
  tooltip.style.setProperty("--tooltip-shift", `${shift}px`);
}

function positionActiveTooltip() {
  const button = $("cells").querySelector(".is-taken:hover, .is-taken:focus-visible");
  if (button) positionCellTooltip(button);
}
window.addEventListener("resize", positionActiveTooltip);

function updateCellSelection() {
  $("cells").querySelectorAll(".cell").forEach((button) => {
    button.classList.toggle("is-on", button.dataset.id === selected);
  });
}

function renderPlaceChoices() {
  const list = $("placeChoices");
  list.replaceChildren();
  const viewCells = CELLS.filter((cell) => cell.views[side]);
  for (const cell of viewCells) {
    const peers = viewCells.filter((other) => other.zoneId === cell.zoneId);
    const booked = bookingFor(cell);
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.id = cell.id;
    const label = document.createElement("span");
    label.textContent = cellTitle(cell) + (peers.length > 1 ? ` · ${peers.indexOf(cell) + 1}` : "");
    const price = document.createElement("span");
    price.textContent = booked ? "Занято" : money(priceOf(cell));
    button.append(label, price);
    button.onclick = () => {
      if (editing) return;
      $("placeList").open = false;
      openCell(cell.id);
      $("close").focus();
    };
    row.appendChild(button);
    list.appendChild(row);
  }
}

function renderCells() {
  $("cells").innerHTML = "";
  if (!ready) return;
  for (const cell of CELLS) {
    const poly = cell.views[side];
    if (!poly) continue;
    const bb = bounds(poly);
    if (bb.w < 0.2 || bb.h < 0.2) continue;
    const booked = bookingFor(cell);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cell";
    btn.dataset.id = cell.id;
    btn.style.left = bb.x + "%";
    btn.style.top = bb.y + "%";
    btn.style.width = bb.w + "%";
    btn.style.height = bb.h + "%";
    const rel = poly.map(([x, y]) =>
      [((x - bb.x) / bb.w) * 100, ((y - bb.y) / bb.h) * 100]
    );
    btn.style.clipPath = "polygon(" + rel.map(([x, y]) =>
      x.toFixed(2) + "% " + y.toFixed(2) + "%"
    ).join(",") + ")";
    const label = `${cellTitle(cell)}: ${booked ? booked.brand || "занято" : money(priceOf(cell)) + " за год"}`;
    btn.setAttribute("aria-label", label);
    if (!booked) btn.title = label;
    if (selected === cell.id) btn.classList.add("is-on");
    if (booked) {
      btn.classList.add("is-taken");
      if (booked.termId === "forever") btn.classList.add("is-forever");
      btn.style.clipPath = "";
      const face = document.createElement("span");
      face.className = "cell-face";
      const img = document.createElement("img");
      img.alt = booked.brand || "логотип";
      // Capture this view before an asynchronous load can outlive a view switch.
      const pose = bookingPose(cell, booked);
      const storedAspect = Number.isFinite(booked.aspect) && booked.aspect > 0 ? booked.aspect : null;
      const place = (aspect) => {
        const sq = fitPose(poly, pose, aspect);
        img.style.left = ((sq.x - bb.x) / bb.w) * 100 + "%";
        img.style.top = ((sq.y - bb.y) / bb.h) * 100 + "%";
        img.style.width = (sq.w / bb.w) * 100 + "%";
        img.style.height = (sq.h / bb.h) * 100 + "%";
        const short = Math.min(sq.w, sq.h);
        img.style.borderRadius = `${(0.18 * short / sq.w) * 100}% / ${(0.18 * short / sq.h) * 100}%`;
      };
      const reveal = () => {
        if (!img.naturalWidth || !img.naturalHeight) return;
        place(storedAspect || img.naturalWidth / img.naturalHeight);
        img.style.visibility = "visible";
      };
      // Never insert an image with intrinsic, unconstrained dimensions.
      place(storedAspect || (validPose(pose) ? pose.w * 8 / (pose.h * 5) : 1));
      img.addEventListener("load", reveal, { once: true });
      if (booked.logo) {
        img.src = booked.logo;
        if (img.complete && img.naturalWidth) reveal();
      }
      face.appendChild(img);
      btn.appendChild(face);
      const tooltip = document.createElement("span");
      tooltip.className = "cell-tooltip";
      tooltip.id = `tooltip-${cell.id}`;
      tooltip.setAttribute("role", "tooltip");
      btn.setAttribute("aria-describedby", tooltip.id);
      const heading = document.createElement("span");
      heading.className = "cell-tooltip__heading";
      heading.appendChild(document.createTextNode(`${cellTitle(cell)} · `));
      const price = document.createElement("span");
      price.className = "cell-tooltip__price";
      if (booked.termId === "forever") {
        tooltip.classList.add("is-forever");
        price.setAttribute("aria-label", `${money(booked.price)}, навсегда`);
        price.append(crownEl(), document.createTextNode(" " + money(booked.price)));
      } else {
        price.textContent = money(booked.price);
      }
      heading.appendChild(price);
      const sponsor = document.createElement("span");
      sponsor.className = "cell-tooltip__sponsor";
      const url = safePublicUrl(booked.sponsorUrl || booked.url || booked.website);
      sponsor.textContent = "Спонсор: " + (booked.brand || (url && url.replace(/^https?:\/\//, "").replace(/\/$/, "")) || "Не указан");
      tooltip.append(heading, sponsor);
      btn.appendChild(tooltip);
      btn.addEventListener("pointerenter", () => positionCellTooltip(btn));
      btn.addEventListener("focus", () => positionCellTooltip(btn));
    } else {
      const cx = rel.reduce((s, p) => s + p[0], 0) / rel.length;
      const cy = rel.reduce((s, p) => s + p[1], 0) / rel.length;
      const dash = rel.map(([x, y]) =>
        (x + (cx - x) * 0.08).toFixed(2) + "," + (y + (cy - y) * 0.08).toFixed(2)
      ).join(" ");
      btn.innerHTML = `<svg class="cell-dash" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${dash}"/></svg>`;
    }
    $("cells").appendChild(btn);
  }
  renderPlaceChoices();
  requestAnimationFrame(positionActiveTooltip);
}

function setSide(next) {
  if (!ready || !VIEWS.includes(next) || next === side) return;
  closePanel(false);
  finishZoneDrag();
  side = next;
  document.querySelectorAll(".shot").forEach((el) => {
    el.classList.toggle("is-on", el.dataset.side === side);
  });
  document.querySelectorAll("#views button").forEach((b) => {
    b.classList.toggle("is-on", b.dataset.side === side);
    b.setAttribute("aria-pressed", String(b.dataset.side === side));
  });
  updateTapHint();
  if (editing) renderZones();
  renderCells();
}

function updateTapHint() {
  $("tapHint").textContent = editing
    ? "Тяните точки или всю зону. Контур остаётся выпуклым. Затем скачайте JSON."
    : "Нажми на место — увидишь цену и детали. На каждом борту места отдельные.";
}

function priceOf(cell) {
  return ZONES[cell.zoneId].base * ANNUAL_MULTIPLIER;
}

function loadPreviewImg(src, done) {
  if (previewImg && previewImgSrc === src && previewImg.complete) {
    done(previewImg);
    return;
  }
  const im = new Image();
  im.onload = () => { previewImg = im; previewImgSrc = src; done(im); };
  im.src = src;
}

function paintSpotPreview(cell) {
  const revision = ++previewRevision;
  const currentView = side;
  const canvas = $("spotPreview");
  const img = document.querySelector(".shot.is-on .body");
  const poly = cell?.views[side];
  if (!canvas || !img || !poly) {
    if (canvas) canvas.hidden = true;
    return;
  }
  const draw = () => {
    if (revision !== previewRevision || selected !== cell.id || side !== currentView) return;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw) return;
    const bb = bounds(poly);
    const pad = Math.max(bb.w, bb.h) * 0.22;
    let x = bb.x - pad, y = bb.y - pad, w = bb.w + pad * 2, h = bb.h + pad * 2;
    if (x < 0) { w += x; x = 0; }
    if (y < 0) { h += y; y = 0; }
    w = Math.min(w, 100 - x);
    h = Math.min(h, 100 - y);
    const visW = w * 8, visH = h * 5;
    const s = Math.min(640 / visW, 500 / visH);
    canvas.width = Math.max(1, Math.round(visW * s));
    canvas.height = Math.max(1, Math.round(visH * s));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    if (currentView === "left") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    const sourceX = currentView === "left" ? 100 - x - w : x;
    ctx.drawImage(img, sourceX / 100 * iw, y / 100 * ih, w / 100 * iw, h / 100 * ih, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    canvas.hidden = false;
    const booked = bookingFor(cell);
    if (!booked) {
      ctx.strokeStyle = "rgba(255,255,255,.65)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      poly.forEach(([px, py], i) => {
        const dx = ((px - x) / w) * canvas.width;
        const dy = ((py - y) / h) * canvas.height;
        i ? ctx.lineTo(dx, dy) : ctx.moveTo(dx, dy);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const overlay = booked?.logo;
    const pose = bookingPose(cell, booked);
    if (!overlay) return;
    loadPreviewImg(overlay, (logo) => {
      if (revision !== previewRevision || selected !== cell.id || side !== currentView) return;
      const aspect = logo.naturalWidth / logo.naturalHeight;
      const frame = fitPose(poly, pose, aspect);
      const rx = ((frame.x - x) / w) * canvas.width;
      const ry = ((frame.y - y) / h) * canvas.height;
      const dw = (frame.w / w) * canvas.width;
      const dh = (frame.h / h) * canvas.height;
      const scale = Math.min(dw / logo.naturalWidth, dh / logo.naturalHeight);
      const lw = logo.naturalWidth * scale, lh = logo.naturalHeight * scale;
      const lx = rx + (dw - lw) / 2, ly = ry + (dh - lh) / 2;
      const rad = Math.min(lw, lh) * 0.18;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, rad);
      ctx.clip();
      ctx.drawImage(logo, lx, ly, lw, lh);
      ctx.restore();
    });
  };
  if (img.complete) draw();
  else img.addEventListener("load", draw, { once: true });
}

function openCell(id) {
  const cell = CELLS.find((c) => c.id === id);
  if (!cell?.views[side] || editing || selected === id) return;
  selected = id;
  const booked = bookingFor(cell);
  $("panel").classList.add("is-open");
  $("panel").setAttribute("aria-hidden", "false");
  $("panel").inert = false;
  $("panelTitle").textContent = cellTitle(cell);
  $("price").textContent = money(booked?.price ?? priceOf(cell));
  const term = $("placementTerm");
  term.replaceChildren();
  term.classList.toggle("is-forever", booked?.termId === "forever");
  if (booked?.termId === "forever") term.appendChild(crownEl());
  term.appendChild(document.createTextNode(LEGACY_TERM_LABELS.get(String(booked?.termId)) || "1 год"));
  $("placementStatus").textContent = booked ? `Выкуплено${booked.brand ? " · " + booked.brand : ""}` : "Доступно для размещения";
  $("placementStatus").classList.toggle("is-taken", !!booked);
  const sponsor = $("placementSponsor");
  sponsor.replaceChildren();
  const sponsorUrl = safePublicUrl(booked?.sponsorUrl || booked?.url || booked?.website);
  if (booked && sponsorUrl) {
    const link = document.createElement("a");
    link.href = sponsorUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = sponsorUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
    sponsor.appendChild(link);
  } else {
    sponsor.textContent = booked ? booked.brand || "Ссылка появится позже" : "Здесь можешь быть ты";
  }
  $("priceNote").textContent = booked
    ? "Это место уже занято. Выбери другое на машине."
    : "Год начнётся после покупки машины. Макет и условия обсудим в Telegram до оплаты.";
  $("telegramContact").hidden = !!booked;
  paintSpotPreview(cell);
  updateCellSelection();
}

function toast(text) {
  const el = $("toast");
  el.hidden = false;
  el.textContent = text;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 3200);
}

function finishDrive() {
  if (ready) return;
  ready = true;
  const rig = $("rig");
  rig.style.transform = "";
  rig.querySelectorAll(".wheel").forEach((w) => { w.style.transform = ""; });
  rig.classList.add("is-in", "is-ready");
  $("cells").classList.add("is-ready");
  renderCells();
}

function easeOut(t) {
  return 1 - (1 - t) ** 3;
}

function driveIn() {
  const rig = $("rig");
  const wheels = [...rig.querySelectorAll(".wheel")];
  // Обороты считаем по шине (земля), крутится только диск — блики резины остаются на месте.
  const circumference = Math.PI * 0.1333;
  const turns = Math.ceil(2 / circumference);
  const from = -circumference * turns * 100;
  const dur = 2600;
  const t0 = performance.now();
  const tick = (now) => {
    const e = easeOut(Math.min(1, (now - t0) / dur));
    rig.style.transform = `translateX(${from * (1 - e)}%)`;
    const rot = `translate(-50%, -50%) rotate(${turns * 360 * e}deg)`;
    wheels.forEach((w) => { w.style.transform = rot; });
    if (e < 1) requestAnimationFrame(tick);
    else finishDrive();
  };
  rig.style.transform = `translateX(${from}%)`;
  requestAnimationFrame(tick);
}

$("views").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) setSide(b.dataset.side);
};
function closePanel(updateSelection = true) {
  selected = null;
  previewRevision++;
  $("panel").classList.remove("is-open");
  $("panel").setAttribute("aria-hidden", "true");
  $("panel").inert = true;
  $("spotPreview").hidden = true;
  if (updateSelection) updateCellSelection();
}
$("close").onclick = () => closePanel();
$("cells").onclick = (e) => {
  const b = e.target.closest(".cell");
  if (b) openCell(b.dataset.id);
};
try {
  applyBoxes(JSON.parse(localStorage.getItem(ZONE_STORE)));
} catch {}

function dumpBoxes() {
  const o = {};
  for (const [id, z] of Object.entries(ZONES)) {
    o[id] = { pts: z.pts.map((p) => p.slice()) };
  }
  return { version: 2, zones: o };
}

function applyBoxes(data) {
  // Legacy coordinates refer to the previous photos and must never replace v2.
  if (data?.version !== 2 || !data.zones || typeof data.zones !== "object" || Array.isArray(data.zones)) return false;
  const updates = new Map();
  for (const [id, val] of Object.entries(data.zones)) {
    if (!Object.prototype.hasOwnProperty.call(ZONES, id)) continue;
    if (!validQuad(val?.pts)) return false;
    const source = SIDE_SRC[id] || id;
    if (source !== id && Object.prototype.hasOwnProperty.call(data.zones, source)) continue;
    updates.set(source, val.pts.map((p) => p.slice()));
  }
  for (const [id, pts] of updates) ZONES[id].pts = pts;
  syncMirror();
  CELLS = buildCells();
  return updates.size > 0;
}

function renderZones() {
  const el = $("zones");
  el.innerHTML = "";
  el.hidden = !editing;
  $("cells").classList.toggle("is-editing", editing);
  $("cells").hidden = false;
  if (!editing) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.classList.add("zone-svg");
  for (const [id, zone] of Object.entries(ZONES)) {
    if (!zone.sides.includes(side)) continue;
    const pts = viewPoints(zone.pts);
    const poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    poly.setAttribute("points", pts.map((p) => p.join(",")).join(" "));
    poly.dataset.id = id;
    svg.appendChild(poly);
    pts.forEach((p, i) => {
      const h = document.createElement("i");
      h.className = "zone-pt";
      h.dataset.id = id;
      h.dataset.i = String(i);
      h.style.left = p[0] + "%";
      h.style.top = p[1] + "%";
      el.appendChild(h);
    });
    const lab = document.createElement("span");
    lab.className = "zone-lab";
    lab.dataset.id = id;
    lab.textContent = zone.title;
    lab.style.left = pts.reduce((s, p) => s + p[0], 0) / 4 + "%";
    lab.style.top = pts.reduce((s, p) => s + p[1], 0) / 4 + "%";
    el.appendChild(lab);
  }
  el.prepend(svg);
}

function paintZone(id) {
  const pts = viewPoints(ZONES[id].pts);
  const poly = $("zones").querySelector(`polygon[data-id="${id}"]`);
  if (poly) poly.setAttribute("points", pts.map((p) => p.join(",")).join(" "));
  $("zones").querySelectorAll(`.zone-pt[data-id="${id}"]`).forEach((h) => {
    const i = +h.dataset.i;
    h.style.left = pts[i][0] + "%";
    h.style.top = pts[i][1] + "%";
  });
  const lab = $("zones").querySelector(`.zone-lab[data-id="${id}"]`);
  if (lab) {
    lab.style.left = pts.reduce((s, p) => s + p[0], 0) / 4 + "%";
    lab.style.top = pts.reduce((s, p) => s + p[1], 0) / 4 + "%";
  }
}

function persistZones() {
  syncMirror();
  try { localStorage.setItem(ZONE_STORE, JSON.stringify(dumpBoxes())); }
  catch { toast("Геометрию не удалось сохранить в браузере. Скачайте JSON, чтобы сохранить изменения."); }
  CELLS = buildCells();
}

let drag = null;
let geometryTouched = false;
function finishZoneDrag() {
  if (!drag) return;
  drag = null;
  persistZones();
}
$("zones").onpointerdown = (e) => {
  const handle = e.target.closest(".zone-pt");
  const poly = e.target.tagName === "polygon" ? e.target : null;
  const id = handle?.dataset.id || poly?.dataset.id;
  if (!editing || !id || !Object.prototype.hasOwnProperty.call(ZONES, id)) return;
  const rect = $("zones").getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  drag = {
    id,
    i: handle ? +handle.dataset.i : null,
    pts: ZONES[id].pts.map((p) => p.slice()),
    px: e.clientX, py: e.clientY,
    rw: rect.width, rh: rect.height,
  };
  $("zones").setPointerCapture(e.pointerId);
  e.preventDefault();
};
$("zones").onpointermove = (e) => {
  if (!drag) return;
  const dx = ((e.clientX - drag.px) / drag.rw) * 100 * (side === "left" ? -1 : 1);
  const dy = ((e.clientY - drag.py) / drag.rh) * 100;
  const pts = drag.pts.map((p) => p.slice());
  if (drag.i == null) pts.forEach((p) => { p[0] += dx; p[1] += dy; });
  else { pts[drag.i][0] += dx; pts[drag.i][1] += dy; }
  pts.forEach((p) => {
    p[0] = Math.min(100, Math.max(0, p[0]));
    p[1] = Math.min(100, Math.max(0, p[1]));
  });
  if (!validQuad(pts)) return;
  const sid = SIDE_SRC[drag.id] || drag.id;
  ZONES[sid].pts = pts;
  geometryTouched = true;
  syncMirror();
  paintZone(drag.id);
  CELLS = buildCells();
  renderCells();
};
$("zones").onpointerup = $("zones").onpointercancel = finishZoneDrag;
window.addEventListener("resize", finishZoneDrag);

$("editToggle").onclick = () => {
  closePanel(false);
  finishZoneDrag();
  editing = !editing;
  geometryTouched = true;
  $("editToggle").textContent = editing ? "Готово" : "Правка ячеек";
  $("editCopy").hidden = !editing;
  $("editDownload").hidden = !editing;
  updateTapHint();
  $("cells").classList.toggle("is-editing", editing);
  if (editing) {
    CELLS = buildCells();
    renderCells();
    renderZones();
  } else {
    $("zones").hidden = true;
    persistZones();
    renderCells();
    renderGoal();
  }
};

$("editCopy").onclick = async () => {
  const text = JSON.stringify(dumpBoxes(), null, 2);
  await navigator.clipboard.writeText(text);
  toast("Координаты скопированы. Вставь их в чат — сохраню в код.");
};

$("editDownload").onclick = () => {
  const blob = new Blob([JSON.stringify(dumpBoxes(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "zones.json";
  a.click();
  toast("Положи zones.json в папку glb-mvp — я его прочитаю и запишу.");
};

fetch("zones.json").then((r) => (r.ok ? r.json() : null)).then((file) => {
  if (geometryTouched || selected) return;
  if (file) applyBoxes(file);
  try { applyBoxes(JSON.parse(localStorage.getItem(ZONE_STORE))); } catch {}
  CELLS = buildCells();
  renderGoal();
  if (ready && !editing) renderCells();
}).catch(() => {});

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.target?.isContentEditable || e.target?.closest?.("input, textarea, select, [contenteditable]")) return;
  const direction = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
  if (!direction || !ready) return;
  e.preventDefault();
  setSide(VIEWS[(VIEWS.indexOf(side) + direction + VIEWS.length) % VIEWS.length]);
});

renderGoal();
renderSupport();
updateTapHint();

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduce) finishDrive();
else requestAnimationFrame(driveIn);
