import { ALSO, NOTES, PROJECTS, SKILLS } from "./content.js?v=31";
import { emblem } from "./emblem.js?v=31";
import { mountSiu } from "./siu-chat.js?v=31";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const roman = (n) => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((out, [v, s]) => { while (n >= v) { out += s; n -= v; } return out; }, "");
const ROMAN = Array.from({ length: 40 }, (_, i) => roman(i + 1));
const bySlug = new Map(PROJECTS.map((p) => [p.slug, p]));
const ext = 'target="_blank" rel="noopener"';

/* ------------------------------------------------ hero machine */
$("#machine").innerHTML = emblem({ teeth: 16, rings: 4, hue: "copper" });
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("ready")));

/* ------------------------------------------------ "Recently shipped": types out one project at a time */
const SHIPPED = [
  ["codeladder", "LeetCode and HackerRank in one, judged in the browser"],
  ["webhookos", "signed webhooks with retries and a dead-letter queue"],
  ["cronforge", "workflows that survive crashes or undo every step"],
  ["jobshield", "spots fake job ads with machine learning"],
  ["pulse", "a live map of who's playing sports near you"],
  ["hypesift", "turns long videos into ready-to-post shorts"],
  ["rustbound", "a 3D survival game you can play in the browser"],
  ["siu", "my twin AI, answering questions about my work, with sources"],
  ["tokenomy", "cuts a company's AI bill without touching its app"],
  ["termguard", "flags the risky lines in a contract before you sign"],
  ["beam-share", "beams files between phones and laptops, no internet"],
  ["potspot", "maps every pothole from a single dashcam ride"],
  ["blackbox", "finds the change that broke production"],
];
{
  const btn = $(".ship-v"), nameEl = $("b", btn), lineEl = $("span", btn);
  let k = 0, shown = true;
  const set = (slug, name, line, n) => {
    const full = name + ", " + line, cut = full.slice(0, n);
    nameEl.textContent = cut.slice(0, name.length);
    lineEl.textContent = cut.slice(name.length);
    btn.dataset.case = slug;
    btn.setAttribute("aria-label", `${name}: ${line}. Open its story`);
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; }).observe(btn);
  (async () => {
    await wait(reduce ? 4000 : 4200);
    for (;;) {
      while (!shown || document.hidden) await wait(500);
      k = (k + 1) % SHIPPED.length;
      const [slug, line] = SHIPPED[k], name = bySlug.get(slug).name, total = name.length + 2 + line.length;
      if (reduce) { set(slug, name, line, total); await wait(4000); continue; }
      const prev = (nameEl.textContent + lineEl.textContent).length, [ps] = [btn.dataset.case];
      const [pname, pline] = [bySlug.get(ps).name, SHIPPED.find(([s]) => s === ps)[1]];
      for (let n = prev; n >= 0; n -= 2) { set(ps, pname, pline, n); await wait(16); }
      for (let n = 0; n <= total; n++) { set(slug, name, line, n); await wait(n <= name.length ? 70 : 32); }
      await wait(3600);
    }
  })();
}

/* ------------------------------------------------ project blueprints */
const links = (p, big) => {
  const sm = big ? "" : " btn-sm";
  return [
    p.play && `<a class="btn btn-fill${sm}" href="${p.play}" ${ext}>Play now <span aria-hidden="true">↗</span></a>`,
    p.live && (p.live.startsWith("#") ? `<a class="btn btn-fill${sm}" href="${p.live}" data-close>Try it here <span aria-hidden="true">↓</span></a>` : `<a class="btn btn-fill${sm}" href="${p.live}" ${ext}>Live demo <span aria-hidden="true">↗</span></a>`),
    p.repo && `<a class="btn btn-line${sm}" href="${p.repo}" ${ext}>Code <span aria-hidden="true">↗</span></a>`,
    p.itch && `<a class="btn btn-line${sm}" href="${p.itch}" ${ext}>itch.io <span aria-hidden="true">↗</span></a>`,
  ].filter(Boolean).join("");
};

$("#plates").innerHTML = PROJECTS.map((p, i) => `
  <article class="plate${p.image ? "" : " no-shot"}${i < 3 ? " feature" : ""}" data-in data-slug="${p.slug}">
    <button type="button" class="plate-open" data-case="${p.slug}" aria-label="Open the story of ${p.name}">
      <span class="plate-arch">
        ${emblem({ ...p.emblem, stand: false })}
        ${p.image ? `<img src="${p.image}" alt="" loading="lazy" width="1100" height="688">` : ""}
      </span>
    </button>
    <div class="plate-text">
      <p class="plate-no">Blueprint ${ROMAN[i]} <i>${p.by}</i></p>
      <h3>${p.name}</h3>
      <p>${p.tagline}</p>
      <p class="plate-tech">${p.tech.slice(0, 4).join(" · ")}</p>
      <div class="row plate-links">${links(p, false)}<button type="button" class="link" data-case="${p.slug}">Read the story</button></div>
    </div>
  </article>`).join("");

const dialog = $("#case");
function openCase(slug) {
  const p = bySlug.get(slug);
  if (!p) return;
  dialog.innerHTML = `<div class="case-in">
    <button type="button" class="case-close" aria-label="Close">Close</button>
    <p class="plate-no">Blueprint ${ROMAN[PROJECTS.indexOf(p)]} <i>${p.by}</i></p>
    <h2 id="case-h">${p.name}</h2><p class="case-tag">${p.tagline}</p>
    <div class="case-art">${p.image ? `<img src="${p.image}" alt="Screenshot of ${p.name}" width="1100" height="688">` : emblem({ ...p.emblem, stand: false })}</div>
    <div class="case-cols">
      <section><h3>The spark</h3><p>${p.spark}</p></section>
      <section><h3>How it was built</h3><p>${p.built}</p></section>
      <section class="wide"><h3>What it does now</h3><ul>${p.wins.map((b) => `<li>${b}</li>`).join("")}</ul></section>
    </div>
    <p class="case-tech">${p.tech.map((t) => `<span>${t}</span>`).join("")}</p>
    <div class="row">${links(p, true)}</div>
  </div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.closest(".case-close, [data-close]")) dialog.close(); });
document.addEventListener("click", (e) => { const c = e.target.closest("[data-case]"); if (c) openCase(c.dataset.case); });

/* ------------------------------------------------ skills */
$("#skill-grid").innerHTML = SKILLS.map(([g, list]) => `<div class="skill-col" data-in><h3>${g}</h3><ul>${list.map((s) => `<li><button type="button" class="skill" aria-pressed="false">${s}</button></li>`).join("")}</ul></div>`).join("");
const note = $("#skill-note");
function showSkill(btn) {
  const s = btn.textContent;
  $$(".skill").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  const used = PROJECTS.filter((p) => p.tech.includes(s) || ALSO[s]?.includes(p.slug));
  note.textContent = "";
  if (!used.length) { note.textContent = `${s}: ${NOTES[s] || "part of my studies."}`; return; }
  note.append(`${s} was used in `);
  used.forEach((p, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "link"; b.dataset.case = p.slug; b.textContent = p.name;
    note.append(b, i < used.length - 2 ? ", " : i === used.length - 2 ? " and " : ".");
  });
}
$$(".skill").forEach((b) => { b.addEventListener("click", () => showSkill(b)); if (fine) b.addEventListener("pointerenter", () => showSkill(b)); });

/* ------------------------------------------------ reveal on scroll */
$$("[data-words]").forEach((q) => { q.innerHTML = q.textContent.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" "); });
const seen = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  seen.unobserve(e.target);
  $$("[data-count]", e.target).forEach((n) => {
    if (reduce) return;
    const to = Number(n.dataset.count), t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 1100); n.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
$$("[data-in], [data-words]").forEach((e) => seen.observe(e));

const navLinks = $$(".nav nav a");
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) navLinks.forEach((a) => { const on = a.hash === `#${e.target.id}`; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }), { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach((s) => spy.observe(s));

/* ------------------------------------------------ the circuit trace that builds with the scroll */
const trace = $(".trace"), bar = $(".progress i");
let wire = null, length = 0, nodes = [];
function layTrace() {
  const h = innerHeight - 72;
  if (innerWidth < 1240 || reduce) { trace.innerHTML = ""; wire = null; return; }
  trace.setAttribute("viewBox", `0 0 84 ${h}`);
  let x = 30, y = -10, d = `M${x} ${y}`;
  const step = 96, pts = [];
  while (y < h - 40) {
    const nx = x === 30 ? 54 : 30, jog = y + step * 0.62;
    d += `V${jog}L${nx} ${jog + 24}`;
    pts.push([x, jog]);
    x = nx; y += step;
    d += `V${y}`;
  }
  trace.innerHTML = `<path class="trace-wire" d="${d}"/>` + pts.map(([px, py], i) => `<g class="trace-node" transform="translate(${px} ${py})"><circle r="4.2"/></g>${i % 3 === 1 ? `<g class="trace-chip" transform="translate(${px === 30 ? 54 : 30} ${py - 34})"><rect x="-7" y="-10" width="14" height="20" rx="2"/><path d="M-11 -5H-7M-11 0H-7M-11 5H-7M7 -5H11M7 0H11M7 5H11"/></g>` : ""}`).join("");
  wire = $(".trace-wire", trace);
  length = wire.getTotalLength();
  wire.style.strokeDasharray = length;
  nodes = $$(".trace-node, .trace-chip", trace).map((g) => ({ g, at: Number(/translate\(\S+ (-?[\d.]+)/.exec(g.getAttribute("transform"))[1]) / h }));
  onScroll();
}
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight, k = max > 0 ? Math.min(1, scrollY / max) : 0;
  bar.style.transform = `scaleX(${k})`;
  document.body.classList.toggle("scrolled", scrollY > 40);
  if (!wire) return;
  wire.style.strokeDashoffset = length * (1 - Math.max(0.06, k));
  for (const n of nodes) n.g.classList.toggle("on", n.at < Math.max(0.06, k));
}
addEventListener("scroll", onScroll, { passive: true });
let resizing; addEventListener("resize", () => { clearTimeout(resizing); resizing = setTimeout(layTrace, 150); });
layTrace();
onScroll();

/* ------------------------------------------------ code sparks drifting behind the quote */
const GLYPHS = ["{ }", "</>", ";", "0", "1", "( )", "=>", "#"];
if (!reduce) $(".sparks").innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${10 + (i % 5) * 2}s;--w:${-(i * 1.7).toFixed(1)}s;--s:${0.7 + (i % 4) * 0.2}">${GLYPHS[i % GLYPHS.length].replace("<", "&lt;").replace(">", "&gt;")}</i>`).join("");

/* ------------------------------------------------ pointer: soft cursor, machine parallax, tilt */
if (fine && !reduce) {
  const cursor = $(".cursor"), art = $(".hero-art");
  let x = 0, y = 0, cx = 0, cy = 0;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; document.body.classList.add("has-pointer"); cursor.classList.toggle("big", !!e.target.closest?.("a, button, input")); }, { passive: true });
  const loop = () => {
    cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    if (scrollY < innerHeight) { art.style.setProperty("--px", ((cx / innerWidth - 0.5) * 2).toFixed(3)); art.style.setProperty("--py", ((cy / innerHeight - 0.5) * 2).toFixed(3)); }
    requestAnimationFrame(loop);
  };
  loop();
  $$(".plate-arch").forEach((p) => {
    p.addEventListener("pointermove", (e) => { const r = p.getBoundingClientRect(); p.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`); p.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 6}deg`); });
    p.addEventListener("pointerleave", () => { p.style.removeProperty("--rx"); p.style.removeProperty("--ry"); });
  });
}

/* ------------------------------------------------ connect the dots: ideas that link up around you */
const canvas = $("#sky"), stage = $(".discover"), ctx = canvas.getContext("2d");
let W = 0, H = 0, dpr = 1, on = false, pointer = null, raf = 0;
const dots = [];
const seed = (x, y, born = 0) => ({ x, y, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: 1.6 + Math.random() * 1.8, born });
function size() {
  dpr = Math.min(2, devicePixelRatio || 1);
  W = stage.clientWidth; H = stage.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const want = Math.max(34, Math.min(96, Math.round((W * H) / 16000)));
  while (dots.length < want) dots.push(seed(Math.random() * W, Math.random() * H));
  if (dots.length > want + 60) dots.length = want + 60;
}
function paint() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const near = 118, reach = 170;
  for (let i = 0; i < dots.length; i++) {
    const a = dots[i];
    for (let j = i + 1; j < dots.length; j++) {
      const b = dots[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < near) { ctx.strokeStyle = `rgba(74, 98, 116, ${(1 - d / near) * 0.32})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    if (pointer) {
      const d = Math.hypot(a.x - pointer.x, a.y - pointer.y);
      if (d < reach) { ctx.strokeStyle = `rgba(192, 99, 47, ${(1 - d / reach) * 0.85})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); }
    }
  }
  const now = performance.now();
  for (const a of dots) {
    const lit = pointer && Math.hypot(a.x - pointer.x, a.y - pointer.y) < reach;
    const grow = a.born ? Math.min(1, (now - a.born) / 500) : 1;
    ctx.fillStyle = lit ? "#C0632F" : "#4A6274";
    ctx.beginPath(); ctx.arc(a.x, a.y, (lit ? a.r * 1.7 : a.r) * grow, 0, Math.PI * 2); ctx.fill();
  }
}
function tick() {
  for (const a of dots) {
    a.x += a.vx; a.y += a.vy;
    if (a.x < 0 || a.x > W) a.vx *= -1;
    if (a.y < 0 || a.y > H) a.vy *= -1;
    if (pointer) { const dx = pointer.x - a.x, dy = pointer.y - a.y, d = Math.hypot(dx, dy); if (d < 170 && d > 30) { a.x += (dx / d) * 0.25; a.y += (dy / d) * 0.25; } }
  }
  paint();
  if (on) raf = requestAnimationFrame(tick);
}
size();
addEventListener("resize", size);
if (reduce) paint(); else {
  const at = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  stage.addEventListener("pointermove", (e) => { pointer = at(e); }, { passive: true });
  stage.addEventListener("pointerleave", () => { pointer = null; });
  stage.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") pointer = null; });
  stage.addEventListener("pointercancel", () => { pointer = null; });
  // Click or tap to drop a few new ideas into the sky
  stage.addEventListener("click", (e) => { const p = at(e); for (let k = 0; k < 3; k++) dots.push(seed(p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30, performance.now())); if (dots.length > 220) dots.splice(0, 3); });
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); on = e.isIntersecting; if (on) tick(); }).observe(stage);
}

/* ------------------------------------------------ contact */
const EMAIL = "pbhat554@gmail.com";
const toast = $(".toast");
let hide;
const say = (text) => { toast.textContent = text; toast.classList.add("show"); clearTimeout(hide); hide = setTimeout(() => toast.classList.remove("show"), 2600); };
$("#copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(EMAIL); say("Email copied"); } catch { say(`Couldn't copy. The address is ${EMAIL}`); }
});
$("#year").textContent = new Date().getFullYear();

// What time it is where I am, so you know when to expect a reply
const clock = $("#clock");
const tick2 = () => { clock.textContent = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date()); };
tick2(); setInterval(tick2, 30000);

// The work order writes the email for you, in your own mail app
$("#order").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const topic = f.get("topic"), name = String(f.get("name") || "").trim(), note = String(f.get("note") || "").trim();
  const subject = `${topic}: from your portfolio${name ? `, ${name}` : ""}`;
  const body = `Hi Siddharth,\n\n${note || "I saw your portfolio and wanted to get in touch."}\n\n${name ? `${name}\n` : ""}`;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  say("Opening your email app…");
});

/* ------------------------------------------------ Siu, my twin AI */
let siuChat = null;
const siuEl = $("#siu-chat");
const startSiu = () => (siuChat ||= mountSiu(siuEl, { openCase, toast: say }));
// Wake Siu up a little before the section scrolls into view, then fetch its engine in the background
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { startSiu().warm(); o.disconnect(); } }, { rootMargin: "600px 0px" }).observe($("#siu"));
// Hide the "Ask Siu" button while the chat itself is on screen
new IntersectionObserver(([e]) => document.body.classList.toggle("siu-seen", e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" }).observe($("#siu-chat"));
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-siu]");
  if (!b) return;
  if (dialog.open) dialog.close();
  const chat = startSiu();
  $("#siu").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  setTimeout(() => (b.dataset.siu ? chat.ask(b.dataset.siu) : chat.focus()), reduce ? 0 : 700);
});
$(".siu-fab .siu-face").innerHTML = emblem({ teeth: 12, rings: 3, hue: "copper", stand: false });

// Links like sidxcodes.github.io/#siu: the projects are drawn by this script, so jump to the section once the page is built
if (location.hash.length > 1) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) setTimeout(() => { target.scrollIntoView({ behavior: "instant" }); if (target.id === "siu") startSiu(); }, 60);
}
