// Korean module: pronunciation rules (aspirated/tense sounds, batchim, linking, assimilation, common
// sound changes, mistakes Arabic speakers make). Each rule shows spelling → actual pronunciation with audio,
// and a "choose the correct pronunciation" drill.
import { t, L, lang } from "../kit/js/i18n.js";
import { $, esc, shuffle, ICON } from "../kit/js/util.js";
import { json } from "../kit/js/data.js";
import { say, SLOW } from "../kit/js/speech.js";
import { run } from "../kit/js/practice.js";
import * as store from "../kit/js/store.js";

const data = () => json("pronunciation.json");

function ruleHTML(r) {
  return `<p class="lead">${esc(L(r.summary))}</p>${(L(r.explain) || []).map((p) => `<p>${esc(p)}</p>`).join("")}
    <table class="pron-table"><thead><tr><th>${t("spelled")}</th><th>${t("actual")}</th><th></th></tr></thead><tbody>
    ${r.examples.map((e) => `<tr><td><span class="tl lg" lang="ko">${esc(e.ko)}</span><div class="small muted">${esc(e.ar)}</div></td>
      <td><b lang="ko" class="tl lg">${esc(e.pron || "")}</b><div class="reading">${esc(e.rom)}</div></td>
      <td><button class="icon-btn" data-say="${esc(e.ko)}" aria-label="${t("normal")}">${ICON.speaker}</button><button class="icon-btn" data-slow="${esc(e.ko)}" aria-label="${t("slow")}">${ICON.slow}</button></td></tr>`).join("")}
    </tbody></table>`;
}
const drillQs = (r) => (r.drill || []).map((d) => ({ kind: "mcq", ex: { q: d.ko, options: d.options, answer: d.answer, plain: true } }));
export async function pronQuestions(n = 3) {
  const rules = await data();
  return shuffle(rules.flatMap(drillQs)).slice(0, n);
}
function wire(root) {
  root.addEventListener("click", (e) => {
    const s = e.target.closest("[data-say]"); if (s) return say(s.dataset.say);
    const sl = e.target.closest("[data-slow]"); if (sl) return say(sl.dataset.slow, { rate: SLOW });
  });
}

export async function lesson(root, l) {
  const r = (await data()).find((x) => x.id === l.rule);
  root.innerHTML = ruleHTML(r);
  wire(root);
  return () => drillQs(r);
}

export async function render(main, [id]) {
  const rules = await data();
  if (!id) {
    main.innerHTML = `<h1 class="display h1">${t("m_pron")}</h1>
      <ol class="lesson-list">${rules.map((r, i) => `<li><a href="#/m/pron/${esc(r.id)}"><span class="lnum">${i + 1}</span><span style="flex:1;min-width:0"><b>${esc(L(r.title))}</b><br><span class="small muted">${esc(L(r.summary))}</span></span></a></li>`).join("")}</ol>`;
    return;
  }
  const r = rules.find((x) => x.id === id);
  if (!r) { main.innerHTML = `<div class="empty">${t("notFound")}</div>`; return; }
  main.innerHTML = `<a class="link small" href="#/m/pron">${lang() === "ar" ? "→" : "←"} ${t("m_pron")}</a><h1 class="display h1">${esc(L(r.title))}</h1>${ruleHTML(r)}
    <h2 class="h2">${t("choosePron")}</h2><div id="drill"></div>`;
  wire(main);
  run($("#drill", main), drillQs(r), { onFinish: (s, n) => store.addQuiz("pron", r.id, s, n) });
}
