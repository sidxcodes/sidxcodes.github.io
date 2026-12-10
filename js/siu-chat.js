// Siu, my twin AI, chatting right inside this page. The engine (js/siu) is copied from github.com/sidxcodes/Siu.
import { emblem } from "./emblem.js?v=31";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const local = (url) => String(url || "").replace(/^https:\/\/sidxcodes\.github\.io\//, "");
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
let engine = null;
export const loadSiu = () => (engine ||= import("./siu/index.js?v=31").then((m) => ({ siu: m.makeSiu(), render: m.renderMarkdown })));

const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const canSpeak = "speechSynthesis" in window;
const spoken = (md) => String(md).replace(/\[(\d+)\]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "").replace(/^- /gm, "").replace(/https?:\/\/\S+/g, "");

export function mountSiu(root, { openCase, toast }) {
  let depth = store.get("siu-depth") === "technical" ? "technical" : "simple";
  let voice = false, busy = false, listening = null;
  const history = [];
  root.innerHTML = `
    <header class="siu-head">
      <span class="siu-ava" aria-hidden="true">${emblem({ teeth: 12, rings: 3, hue: "copper", stand: false })}</span>
      <div class="who"><b>Siu</b><small>Siddharth's twin AI · answers from facts</small></div>
      <div class="depth" role="radiogroup" aria-label="How deep should answers go">
        <button type="button" role="radio" data-depth="simple">Simple</button><button type="button" role="radio" data-depth="technical">Technical</button>
      </div>
      ${canSpeak ? `<button type="button" class="icon voice" aria-pressed="false" title="Read answers aloud" aria-label="Read answers aloud">🔈</button>` : ""}
      <button type="button" class="icon reset" title="Start over" aria-label="Start over">↺</button>
    </header>
    <div class="log" aria-live="polite"></div>
    <form class="ask">
      ${Rec ? `<button type="button" class="icon mic" title="Ask by speaking" aria-label="Ask by speaking">🎙</button>` : ""}
      <input name="q" autocomplete="off" maxlength="600" placeholder="Ask Siu about Siddharth…" aria-label="Your question for Siu">
      <button type="submit" class="send">Ask</button>
    </form>`;
  const log = root.querySelector(".log"), form = root.querySelector(".ask"), input = form.q, ava = root.querySelector(".siu-ava");
  const setDepth = (d) => { depth = d; store.set("siu-depth", d); root.querySelectorAll("[data-depth]").forEach((b) => { const on = b.dataset.depth === d; b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); }); };
  setDepth(depth);
  const scroll = () => log.scrollTo({ top: log.scrollHeight, behavior: reduce ? "auto" : "smooth" });

  function bubble(cls, html) {
    const el = document.createElement("div");
    el.className = `msg ${cls}`;
    el.innerHTML = html;
    log.append(el); scroll();
    return el;
  }
  const chips = (list) => list?.length ? `<div class="chips" aria-label="Suggested questions">${list.map((f) => `<button type="button" class="chip" data-q="${esc(f)}">${esc(f)}</button>`).join("")}</div>` : "";

  function greet() {
    log.innerHTML = "";
    history.length = 0;
    bubble("bot", `<div class="md"><p>Hi! I'm <strong>Siu</strong>, Siddharth's twin AI. Ask me about his projects, skills or studies. Every answer comes from his real résumé and project write-ups, with sources you can open.</p></div>${chips(["Give me a quick tour of his projects", "What is HypeSift AI?", "Which project shows real-time work?", "Check a job fit"])}`);
  }

  // ---------------------------------------------------------------- one answer
  async function ask(text) {
    const q = String(text).trim();
    if (!q || busy) return;
    if (/^check a job fit$/i.test(q)) return fitForm();
    busy = true; ava.classList.add("thinking"); input.value = ""; stopVoice();
    bubble("you", esc(q));
    const el = bubble("bot", `<span class="typing" aria-label="Siu is thinking"><i></i><i></i><i></i></span>`);
    const { siu, render } = await loadSiu();
    const r = siu.ask(q, { history, depth });
    history.push({ role: "user", text: q }, { role: "assistant", text: r.text, projects: r.projects });
    if (history.length > 16) history.splice(0, 2);
    await new Promise((res) => setTimeout(res, reduce ? 0 : 280));

    // Words appear one after another, like Siu is writing
    const md = document.createElement("div");
    md.className = "md";
    el.innerHTML = ""; el.append(md);
    const words = r.text.match(/\S+\s*/g) || [];
    if (reduce) md.innerHTML = render(r.text);
    else for (let i = 0; i <= words.length; i += 3) { md.innerHTML = render(words.slice(0, i).join("")); scroll(); await new Promise((res) => setTimeout(res, 16)); }
    md.innerHTML = render(r.text);

    let extra = "";
    if (r.sources.length) extra += `<p class="from">From ${esc([...new Set(r.sources.map((s) => s.title))].join(", "))} · tap a number to see the fact</p><div class="source" hidden></div>`;
    if (r.tour) extra += `<div class="tour" data-step="0"></div>`;
    const cards = r.kind === "tour" ? [] : r.projects.slice(0, r.kind === "project" ? 1 : 2).map((s) => siu.projects.find((p) => p.slug === s)).filter(Boolean);
    if (cards.length) extra += `<div class="cards">${cards.map(card).join("")}</div>`;
    if (r.unknown) extra += `<a class="btn btn-fill btn-sm leave" href="mailto:pbhat554@gmail.com?subject=${encodeURIComponent("A question for you (from Siu)")}&body=${encodeURIComponent(`Hi Siddharth,\n\nI asked Siu: "${q}"\n\n`)}">Ask Siddharth by email</a>`;
    extra += chips(r.followups);
    el.insertAdjacentHTML("beforeend", extra);
    el._sources = r.sources;
    if (r.tour) drawTour(el.querySelector(".tour"), r.tour, 0);
    if (voice) speak(r.text);
    busy = false; ava.classList.remove("thinking"); scroll();
  }

  const card = (p) => `
    <article class="pcard">
      ${p.image ? `<img src="${esc(local(p.image))}" alt="" loading="lazy" width="132" height="83">` : ""}
      <div><small>${esc(p.kind)}</small><h4>${esc(p.name)}</h4>
        <div class="links"><button type="button" class="link" data-case="${esc(p.slug)}">Read the story</button>${p.play ? `<a href="${esc(p.play)}" target="_blank" rel="noopener">Play ↗</a>` : ""}${p.live && !p.live.startsWith("http://") && !p.live.includes("#siu") ? `<a href="${esc(p.live)}" target="_blank" rel="noopener">Live ↗</a>` : ""}${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener">Code ↗</a>` : ""}</div>
      </div>
    </article>`;

  function drawTour(box, stops, step) {
    const s = stops[step];
    box.dataset.step = step;
    box.innerHTML = `
      <div class="tour-top"><span>Stop ${s.step} of ${s.of}</span><span class="dots">${stops.map((x, i) => `<i class="${i === step ? "on" : ""}"></i>`).join("")}</span></div>
      ${s.image ? `<img src="${esc(local(s.image))}" alt="Screenshot of ${esc(s.name)}" loading="lazy">` : ""}
      <h4>${esc(s.name)} <small>${esc(s.kind)}</small></h4>
      <p>${esc(depth === "technical" ? s.built : s.simple)}</p>
      <ul>${s.wins.slice(0, depth === "technical" ? 3 : 2).map((w) => `<li>${esc(w)}</li>`).join("")}</ul>
      <div class="tour-nav">
        <button type="button" data-tour="-1" ${step === 0 ? "disabled" : ""}>← Back</button>
        <span class="links"><button type="button" class="link" data-case="${esc(s.slug)}">Story</button>${s.play ? `<a href="${esc(s.play)}" target="_blank" rel="noopener">Play ↗</a>` : ""}${s.repo ? `<a href="${esc(s.repo)}" target="_blank" rel="noopener">Code ↗</a>` : ""}</span>
        ${step < stops.length - 1 ? `<button type="button" class="next" data-tour="1">Next →</button>` : `<span class="end">That's the tour!</span>`}
      </div>`;
    box._stops = stops;
  }

  // ---------------------------------------------------------------- job fit, also in the page
  function fitForm() {
    bubble("you", "Check a job fit");
    const el = bubble("bot", `<div class="md"><p>Paste a job description and I'll compare it with Siddharth's real skills and projects.</p></div>
      <form class="fitf"><textarea rows="5" maxlength="12000" placeholder="Paste the job description here…" aria-label="Job description"></textarea><button type="submit" class="btn btn-fill btn-sm">Check the fit</button></form>`);
    el.querySelector("textarea").focus();
    el.querySelector(".fitf").addEventListener("submit", async (e) => {
      e.preventDefault();
      const formEl = e.currentTarget, text = formEl.querySelector("textarea").value;
      if (text.trim().length < 30) { toast("Paste the full job description (at least a few lines)."); return; }
      const { siu } = await loadSiu();
      const f = siu.fit(text);
      const li = (xs, fn) => xs.length ? xs.map(fn).join("") : `<li class="none">Nothing here</li>`;
      el.insertAdjacentHTML("beforeend", `<div class="fit">
        <div class="score" style="--p:${f.score}"><b>${f.score}%</b><span>${esc(f.verdict)}</span></div>
        ${f.total ? `<div class="groups">
          <div><h5>Has it</h5><ul>${li(f.matched, (m) => `<li class="ok"><b>${esc(m.skill)}</b>${m.projects.length ? ` in ${esc(m.projects.join(", "))}` : ""}</li>`)}</ul></div>
          <div><h5>Close</h5><ul>${li(f.partial, (m) => `<li class="near"><b>${esc(m.skill)}</b> knows ${esc(m.near.join(" and "))}</li>`)}</ul></div>
          <div><h5>To learn</h5><ul>${li(f.missing, (m) => `<li class="gap"><b>${esc(m.skill)}</b></li>`)}</ul></div>
        </div>` : ""}
        ${f.notes.map((n) => `<p class="note">${esc(n)}</p>`).join("")}
        ${f.projects.length ? `<p class="note">Best proof: ${f.projects.map((p) => `<button type="button" class="link" data-case="${esc(p.slug)}">${esc(p.name)}</button>`).join(", ")}</p>` : ""}
      </div>`);
      formEl.remove();
      scroll();
    });
  }

  // ---------------------------------------------------------------- voice
  function speak(md) { if (!canSpeak) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(spoken(md)); u.lang = "en-IN"; speechSynthesis.speak(u); }
  function stopVoice() { if (canSpeak) speechSynthesis.cancel(); }

  // ---------------------------------------------------------------- clicks
  root.addEventListener("click", (e) => {
    const t = e.target;
    const c = t.closest("[data-cite]");
    if (c) {
      const msg = c.closest(".msg"), box = msg.querySelector(".source"), s = msg._sources?.[Number(c.dataset.cite) - 1];
      if (!s || !box) return;
      const same = !box.hidden && box.dataset.n === c.dataset.cite;
      box.hidden = same; box.dataset.n = c.dataset.cite;
      if (!same) box.innerHTML = `<b>Source ${c.dataset.cite}: ${esc(s.title)}${s.heading && s.heading !== s.title ? `, ${esc(s.heading)}` : ""}</b><p>${esc(s.text.slice(0, 420))}${s.text.length > 420 ? "…" : ""}</p>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">Open the original</a>` : ""}`;
      return;
    }
    const q = t.closest("[data-q]"); if (q) { ask(q.dataset.q); return; }
    const d = t.closest("[data-depth]"); if (d) { setDepth(d.dataset.depth); return; }
    const tour = t.closest("[data-tour]"); if (tour) { const box = tour.closest(".tour"); drawTour(box, box._stops, Number(box.dataset.step) + Number(tour.dataset.tour)); return; }
    const pc = t.closest(".msg [data-case]"); if (pc) { e.stopPropagation(); openCase(pc.dataset.case); return; }
    if (t.closest(".reset")) { stopVoice(); greet(); input.focus(); return; }
    const v = t.closest(".voice");
    if (v) { voice = !voice; v.setAttribute("aria-pressed", String(voice)); v.textContent = voice ? "🔊" : "🔈"; v.classList.toggle("on", voice); if (!voice) stopVoice(); return; }
    if (t.closest(".mic")) {
      if (listening) { listening.stop(); return; }
      const r = new Rec(); r.lang = "en-IN"; r.interimResults = true;
      r.onresult = (ev) => { input.value = [...ev.results].map((x) => x[0].transcript).join(" "); if (ev.results[ev.results.length - 1].isFinal) { r.stop(); ask(input.value); } };
      r.onend = r.onerror = () => { listening = null; root.querySelector(".mic")?.classList.remove("live"); };
      r.start(); listening = r; t.closest(".mic").classList.add("live");
    }
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
  greet();
  return { ask, focus: () => input.focus(), warm: loadSiu };
}
