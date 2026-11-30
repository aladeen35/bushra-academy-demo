// Korean module: Hangul. One interactive page per letter (sound in two speeds, Arabic approximation,
// explanation, animated stroke order, tracing pad, example words, similar letters), group charts, the
// syllable-block builder and batchim. Supplies curriculum lessons (lesson()) and test questions.
import { t, L, lang } from "../kit/js/i18n.js";
import { $, $$, esc, num, shuffle, ICON } from "../kit/js/util.js";
import { json } from "../kit/js/data.js";
import { say, SLOW } from "../kit/js/speech.js";
import { run, vocabQuestions } from "../kit/js/practice.js";
import * as store from "../kit/js/store.js";
import { strokes, compose, rr, INITIALS, MEDIALS, FINALS, jamoOf, isSyllable } from "../hangul.js";

const GROUPS = [["vowels", "basic-vowel"], ["consonants", "basic-consonant"], ["tense", "tense-consonant"], ["compound", "compound-vowel"]];
const TABS = ["intro", "vowels", "consonants", "tense", "compound", "builder", "batchim"];
const data = () => json("hangul.json");
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- animated writing ----------
export function strokeSVG(jamo, { size = 200, animate = true, color = "currentColor", width = 9 } = {}) {
  const list = strokes(jamo);
  const per = 0.55;
  return `<svg class="jamo-svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${esc(jamo)}">
    <rect x="1" y="1" width="98" height="98" rx="8" fill="none" stroke="currentColor" opacity=".12"/>
    <path d="M50 4 V96 M4 50 H96" stroke="currentColor" opacity=".08" stroke-dasharray="3 3"/>
    ${list.map((s) => `<path d="${s.d}" transform="translate(${s.dx} 0) scale(${s.sx} 1)" fill="none" stroke="currentColor" opacity=".12" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join("")}
    ${list.map((s, i) => `<path class="stroke" d="${s.d}" transform="translate(${s.dx} 0) scale(${s.sx} 1)" pathLength="1" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"
      style="stroke-dasharray:1;stroke-dashoffset:${animate && !reduce() ? 1 : 0};animation:${animate && !reduce() ? `jamo-draw ${per}s ease forwards ${(i * (per + 0.15)).toFixed(2)}s` : "none"}"/>`).join("")}
    ${list.map((s, i) => { const m = s.d.match(/M(-?[\d.]+) (-?[\d.]+)/); return m ? `<text x="${+m[1] * s.sx + s.dx - 4}" y="${+m[2] - 4}" font-size="9" fill="var(--red)" font-weight="700">${i + 1}</text>` : ""; }).join("")}
  </svg>`;
}
export function animateText(el, chars) {
  el.style.display = "flex"; el.style.gap = "6px"; el.style.width = "auto"; el.style.color = "#fff";
  const parts = chars.flatMap((c) => (isSyllable(c) ? jamoOf(c) : [c])).slice(0, 5);
  el.innerHTML = parts.map((j) => strokeSVG(j, { size: parts.length > 3 ? 70 : 110, color: "#d8b35e" })).join("");
}

// ---------- tracing pad ----------
function tracePad(root, jamo) {
  const c = $("canvas.trace", root);
  if (!c) return;
  const ctx = c.getContext("2d");
  const dpr = devicePixelRatio || 1;
  const W = c.clientWidth;
  c.width = c.height = W * dpr;
  ctx.scale(dpr, dpr);
  const guide = () => {
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--line") || "#e6dccf";
    ctx.font = `${W * 0.78}px "Noto Sans KR", sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(jamo, W / 2, W * 0.54);
  };
  guide();
  let drawing = false;
  ctx.lineCap = ctx.lineJoin = "round";
  const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.onpointerdown = (e) => { drawing = true; c.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); };
  c.onpointermove = (e) => { if (!drawing) return; ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--red") || "#b3121b"; ctx.lineWidth = W / 18; ctx.lineTo(...pos(e)); ctx.stroke(); };
  c.onpointerup = c.onpointercancel = () => { if (drawing) store.xp(0); drawing = false; };
  $("[data-clear]", root).onclick = guide;
}

// ---------- letter page ----------
function letterHTML(x, all) {
  const sim = (x.similar || []).map((j) => all.find((y) => y.jamo === j)).filter(Boolean);
  return `<div class="letter-page">
    <div class="panel letter-hero">
      <div class="letter-big" lang="ko">${esc(x.jamo)}</div>
      <div class="letter-facts">
        <div><span class="small muted">${t("letterName")}</span><b lang="ko">${esc(x.name)}</b> <span class="reading">${esc(x.name_rom)}</span></div>
        <div><span class="small muted">${t("romanization")}</span><b class="reading" style="font-size:1.3rem">${esc(x.rom)}</b> <span class="small muted" dir="ltr">[${esc(x.ipa || "")}]</span></div>
        <div><span class="small muted">${t("arApprox")}</span><b>${esc(x.ar)}</b></div>
      </div>
      <div class="row" style="justify-content:center">
        ${(x.say || []).map((s) => `<button class="btn" data-say="${esc(s)}">${ICON.speaker} <span lang="ko">${esc(s)}</span></button><button class="btn ghost" data-slow="${esc(s)}">${ICON.slow} ${t("slow")}</button>`).join("")}
        <button class="btn ghost" data-say="${esc(x.name)}">${ICON.speaker} ${t("letterName")}</button>
        <a class="btn ghost" href="#/studio/${encodeURIComponent((x.say || [x.jamo])[0])}">${ICON.studio}</a>
      </div>
    </div>
    <section class="section"><h2 class="h2">${t("howToSay")}</h2><p>${esc(L(x.explain))}</p>${x.tip_ar && lang() === "ar" ? `<div class="notice">💡 ${esc(x.tip_ar)}</div>` : ""}</section>
    <section class="section grid-2">
      <div class="panel" style="text-align:center"><h3>${t("writing")} · <span class="small muted">${t("strokesN", { n: num(x.strokes || strokes(x.jamo).length) })}</span></h3>
        <div class="jamo-anim">${strokeSVG(x.jamo)}</div><p class="small">${esc(L(x.strokeOrder || ""))}</p>
        <button class="btn ghost small" data-replay="${esc(x.jamo)}">${ICON.repeat} ${t("replay")}</button></div>
      <div class="panel" style="text-align:center"><h3>${t("tracePad")}</h3><canvas class="trace" aria-label="${t("tracePad")}"></canvas>
        <button class="btn ghost small" data-clear>${t("clear")}</button></div>
    </section>
    <section class="section"><h2 class="h2">${t("examples")}</h2><div class="sent-list">${x.examples.map((e) => `<div class="sent"><div class="row" style="flex-wrap:nowrap">
      <button class="icon-btn" data-say="${esc(e.ko)}" aria-label="${t("playModel")}">${ICON.speaker}</button>
      <div><div class="tl sent-t" lang="ko">${esc(e.ko)}</div><div class="reading">${esc(e.rom)}</div><div class="small muted">${esc(e.ar)}</div></div></div></div>`).join("")}</div></section>
    ${sim.length ? `<section class="section"><h2 class="h2">${t("similar")}</h2><div class="row">${sim.map((y) => `<a class="btn ghost" href="#/m/hangul/letter/${esc(y.id)}"><span lang="ko" style="font-size:1.5rem">${esc(y.jamo)}</span> <span class="reading">${esc(y.rom)}</span></a>
      <button class="icon-btn" data-say="${esc((y.say || [])[0] || y.name)}" aria-label="${esc(y.jamo)}">${ICON.speaker}</button>`).join("")}</div></section>` : ""}
  </div>`;
}

function wire(root) {
  root.addEventListener("click", (e) => {
    const s = e.target.closest("[data-say]"); if (s) return say(s.dataset.say);
    const sl = e.target.closest("[data-slow]"); if (sl) return say(sl.dataset.slow, { rate: SLOW });
    const rp = e.target.closest("[data-replay]");
    if (rp) { const box = rp.parentElement.querySelector(".jamo-anim"); box.innerHTML = strokeSVG(rp.dataset.replay); }
  });
}

// ---------- questions ----------
export async function letterQuestions(subset, n = 8) {
  const h = await data();
  const all = h.letters;
  const base = shuffle(subset ? all.filter((x) => subset.includes(x.id)) : all);
  // Small subsets (a single-letter lesson) cycle through the letters with each question kind.
  const pool = Array.from({ length: Math.max(n, base.length) }, (_, i) => base[i % base.length]);
  const qs = [];
  for (const x of pool) {
    const others = shuffle([...(x.similar || []).map((j) => all.find((y) => y.jamo === j)).filter(Boolean), ...shuffle(all.filter((y) => y.group === x.group && y !== x))]).filter((y, i, a) => y !== x && a.indexOf(y) === i).slice(0, 3);
    const opts = shuffle([x, ...others]);
    const k = qs.length % 3;
    if (k === 0) qs.push({ kind: "tone", audio: (x.say || [x.name])[0], prompt: t("whichLetter"), options: opts.map((o) => o.jamo), correct: opts.indexOf(x) });
    if (k === 1) qs.push({ kind: "mcq", ex: { q: x.jamo, options: opts.map((o) => o.rom), answer: opts.indexOf(x), plain: true } });
    if (k === 2) qs.push({ kind: "mcq", ex: { q: { ar: `${t("letterFor")} «${x.rom}»؟`, en: `${t("letterFor")} "${x.rom}"?` }, options: opts.map((o) => o.jamo), answer: opts.indexOf(x) } });
    if (qs.length >= n) break;
  }
  return qs;
}
const exampleWords = (letters) => letters.flatMap((x) => x.examples.map((e, i) => ({ id: `${x.id}-ex${i}`, ko: e.ko, rom: e.rom, ar: e.ar, en: e.ar })));

// ---------- syllable builder & batchim ----------
function builderHTML(h) {
  const sel = (id, list, label) => `<label class="small">${label}<select class="input" id="${id}" lang="ko">${list.map((j, i) => `<option value="${i}">${j || "—"}</option>`).join("")}</select></label>`;
  return `${L(h.syllables.intro).map((p) => `<p>${esc(p)}</p>`).join("")}
    <div class="panel builder"><div class="row" style="justify-content:center">${sel("bi", INITIALS, t("initial"))}${sel("bm", MEDIALS, t("medial"))}${sel("bf", FINALS, t("final"))}</div>
      <div class="letter-big" id="bout" lang="ko">가</div><div class="reading" id="brom" style="font-size:1.3rem">ga</div>
      <div class="row" style="justify-content:center;margin-top:8px"><button class="btn" id="bsay">${ICON.speaker} ${t("normal")}</button><button class="btn ghost" id="bslow">${ICON.slow} ${t("slow")}</button></div></div>
    ${h.syllables.patterns.map((p) => `<div class="rule"><h3>${esc(L(p.title))}</h3><p style="margin:0 0 8px">${esc(L(p.desc))}</p>
      <div class="row">${p.examples.map((e) => `<button class="chip plain" data-say="${esc(e)}"><span lang="ko" class="tl lg">${esc(e)}</span>&nbsp;<span class="reading">${esc(rr(e))}</span></button>`).join("")}</div></div>`).join("")}`;
}
function wireBuilder(root) {
  const upd = () => { const c = compose(+$("#bi", root).value, +$("#bm", root).value, +$("#bf", root).value); $("#bout", root).textContent = c; $("#brom", root).textContent = rr(c); return c; };
  ["#bi", "#bm", "#bf"].forEach((s) => ($(s, root).onchange = () => say(upd())));
  $("#bsay", root).onclick = () => say(upd());
  $("#bslow", root).onclick = () => say(upd(), { rate: SLOW });
}
function batchimHTML(h) {
  const b = h.batchim;
  return `${L(b.intro).map((p) => `<p>${esc(p)}</p>`).join("")}
    <h2 class="h2">${t("batchim")}</h2>${b.sounds.map((s) => `<div class="rule"><h3><span lang="ko" style="font-size:1.6rem">${esc(s.rep)}</span> → <span class="reading">${esc(s.rom)}</span> <span class="small muted" lang="ko">(${esc(s.letters.join(" "))})</span></h3>
      <p style="margin:0 0 8px">${esc(L(s.desc))}</p><div class="row">${s.examples.map((e) => `<button class="chip plain" data-say="${esc(e.ko)}"><span lang="ko" class="tl lg">${esc(e.ko)}</span>&nbsp;<span class="reading">${esc(e.rom)}</span>&nbsp;${esc(e.ar)}</button>`).join("")}</div></div>`).join("")}
    <h2 class="h2">${t("doubles")}</h2><div class="vocab-grid">${b.doubles.map((d) => `<div class="vcard"><div class="row" style="justify-content:space-between"><span class="tl xl" lang="ko">${esc(d.jamo)}</span><span>→ <b lang="ko">${esc(d.reads)}</b></span></div>
      <button class="chip plain" data-say="${esc(d.ex.ko)}"><span lang="ko" class="tl lg">${esc(d.ex.ko)}</span>&nbsp;<span lang="ko">${esc(d.ex.pron || "")}</span>&nbsp;<span class="reading">${esc(d.ex.rom)}</span></button>
      <p class="small">${esc(d.ex.ar)} — ${esc(L(d.note))}</p></div>`).join("")}</div>`;
}

function chart(list) {
  return `<div class="chart">${list.map((x) => `<a href="#/m/hangul/letter/${esc(x.id)}" class="chart-a"><span class="tl" lang="ko" style="font-size:2rem">${esc(x.jamo)}</span><b>${esc(x.rom)}</b><span class="small muted">${esc(x.ar)}</span></a>`).join("")}</div>`;
}

// ---------- curriculum lessons ----------
export async function lesson(root, l) {
  const h = await data();
  if (l.tab === "letter") {
    const x = h.letters.find((y) => y.id === l.letter);
    root.innerHTML = letterHTML(x, h.letters);
    wire(root); tracePad(root, x.jamo);
    const sameGroup = h.letters.filter((y) => y.group === x.group);
    return async () => [...(await letterQuestions([x.id, ...shuffle(sameGroup.map((y) => y.id)).slice(0, 2)], 6)), ...vocabQuestions(exampleWords([x]), exampleWords(sameGroup), 2, ["listen", "meaning"])];
  }
  if (l.tab === "builder") { root.innerHTML = builderHTML(h); wire(root); wireBuilder(root); return () => letterQuestions(null, 8); }
  if (l.tab === "batchim" || l.tab === "doubles") {
    root.innerHTML = batchimHTML(h); wire(root);
    const words = h.batchim.sounds.flatMap((s) => s.examples.map((e, i) => ({ id: `b-${s.rep}-${i}`, ...e, en: e.ar })));
    return () => vocabQuestions(words, words, 8, ["listen", "meaning", "dictation"]);
  }
  if (l.tab === "review") {
    const group = h.letters.filter((x) => x.group === l.group);
    root.innerHTML = chart(group); wire(root);
    return () => letterQuestions(group.map((x) => x.id), 10);
  }
  root.innerHTML = L(h.intro).map((p) => `<p>${esc(p)}</p>`).join("") + chart(h.letters.filter((x) => x.group === "basic-vowel"));
  return () => [];
}

export async function render(main, [tab = "intro", arg]) {
  const h = await data();
  if (tab === "letter" && arg) {
    const x = h.letters.find((y) => y.id === arg);
    if (!x) { main.innerHTML = `<div class="empty">${t("notFound")}</div>`; return; }
    const i = h.letters.indexOf(x);
    const prev = h.letters[i - 1], next = h.letters[i + 1];
    const g = GROUPS.find(([, id]) => id === x.group)[0];
    main.innerHTML = `<a class="link small" href="#/m/hangul/${g}">${lang() === "ar" ? "→" : "←"} ${t(g)}</a>${letterHTML(x, h.letters)}
      <div class="row" style="justify-content:space-between;margin-top:20px">${prev ? `<a class="btn ghost" href="#/m/hangul/letter/${esc(prev.id)}"><span lang="ko">${esc(prev.jamo)}</span></a>` : "<span></span>"}
        ${next ? `<a class="btn" href="#/m/hangul/letter/${esc(next.id)}"><span lang="ko">${esc(next.jamo)}</span> ${ICON.arrow}</a>` : ""}</div>`;
    wire(main); tracePad(main, x.jamo);
    say((x.say || [x.name])[0]);
    return;
  }
  if (!TABS.includes(tab)) tab = "intro";
  main.innerHTML = `<h1 class="display h1">${t("m_hangul")}</h1>
    <div class="tabs" role="tablist">${TABS.map((k) => `<a role="tab" href="#/m/hangul/${k}" aria-selected="${k === tab}">${t(k)}</a>`).join("")}</div><div id="hbody"></div>`;
  const body = $("#hbody", main);
  const grp = GROUPS.find(([k]) => k === tab);
  if (grp) body.innerHTML = chart(h.letters.filter((x) => x.group === grp[1]));
  else if (tab === "builder") { body.innerHTML = builderHTML(h); wireBuilder(body); }
  else if (tab === "batchim") body.innerHTML = batchimHTML(h);
  else body.innerHTML = L(h.intro).map((p) => `<p>${esc(p)}</p>`).join("") + GROUPS.map(([k, id]) => `<h2 class="h2">${t(k)}</h2>${chart(h.letters.filter((x) => x.group === id))}`).join("");
  wire(body);
}
