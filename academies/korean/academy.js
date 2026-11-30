// Albushra Korean Academy — everything specific to Korean. The shared kit (./kit) reads this config.
import { rr, jamoOf, decompose, isSyllable, matchReading, FINALS, INITIALS } from "./hangul.js";
import { esc } from "./kit/js/util.js";
import { lang } from "./kit/js/i18n.js";

const T = (ar, en) => (lang() === "ar" ? ar : en);
const CATS = ["greetings", "numbers", "family", "food", "shopping", "colors", "time", "places", "transport", "activities", "feelings", "expressions"];

export default {
  id: "korean",
  langTag: "ko",
  readingLang: "ko-Latn",
  nativeName: "한국어",
  heroGlyph: "한국어",
  name: { ar: "أكاديمية البشرى للكورية", en: "Albushra Korean Academy" },
  short: { ar: "الكورية", en: "Korean" },
  tagline: { ar: "تعلّم الكورية من الصفر: الهانغول حرفًا حرفًا، النطق الصحيح، المفردات والقواعد والمحادثة، بشرح عربي ومعلّم ذكي.", en: "Learn Korean from zero: Hangul letter by letter, correct pronunciation, vocabulary, grammar and conversation — explained in Arabic, with an AI tutor." },
  fields: { term: "ko", reading: "rom" },
  speech: {
    lang: "ko-KR", voicePrefix: "ko",
    normalize: (s) => [...String(s)].filter(isSyllable).join(""),
  },
  vocabCategories: CATS,
  contentFiles: ["course.json", "hangul.json", "pronunciation.json", "grammar.json", "dialogues.json", ...CATS.map((c) => `vocab/${c}.json`)],
  levelName: (n) => T(`المستوى ${n === 1 ? "١" : "٢"}`, `Level ${n}`),
  inputHint: { ar: "اكتب بالهانغول (أضف لوحة المفاتيح الكورية في هاتفك).", en: "Type in Hangul (add a Korean keyboard)." },
  dictationHint: { ar: "اكتب بالهانغول أو بالحروف اللاتينية (مثل annyeonghaseyo)", en: "Type Hangul or romanization (e.g. annyeonghaseyo)" },
  matchReading,

  dict: {
    m_hangul: ["الهانغول", "Hangul"], m_pron: ["النطق الكوري", "Korean pronunciation"],
    intro: ["مدخل", "Introduction"], vowels: ["الحروف الصائتة", "Vowels"], consonants: ["الحروف الصامتة", "Consonants"],
    tense: ["الصوامت المشدّدة", "Tense consonants"], compound: ["الصوائت المركّبة", "Compound vowels"], builder: ["بناء المقاطع", "Syllable builder"],
    batchim: ["الباتشيم (الحرف الأخير)", "Batchim (final consonants)"], doubles: ["الأحرف الأخيرة المزدوجة", "Double finals"],
    letterName: ["اسم الحرف", "Letter name"], romanization: ["الكتابة اللاتينية", "Romanization"], arApprox: ["تقريب عربي", "Arabic approximation"],
    howToSay: ["كيف تنطقه", "How to pronounce it"], writing: ["طريقة الكتابة", "How to write it"], replay: ["أعد الرسم", "Replay"],
    tracePad: ["تدرّب على الكتابة: ارسم فوق الحرف", "Writing practice: trace over the letter"], clear: ["امسح", "Clear"],
    similar: ["حروف تشبهه", "Similar letters"], strokesN: ["{n} خطوط", "{n} strokes"], whichLetter: ["أي حرف تسمع؟", "Which letter do you hear?"],
    romOf: ["ما الكتابة اللاتينية لهذا الحرف؟", "What is the romanization of this letter?"], letterFor: ["أي حرف يُكتب", "Which letter is written"],
    initial: ["الحرف الأول", "Initial"], medial: ["الصائت", "Vowel"], final: ["الحرف الأخير", "Final"], none: ["بلا", "None"],
    actual: ["يُنطق", "Pronounced"], spelled: ["يُكتب", "Spelled"], choosePron: ["اختر النطق الصحيح", "Choose the correct pronunciation"],
    sayApprox: ["النطق التقريبي", "Approx. sound"], decomposition: ["مكوّنات المقطع", "Syllable parts"], soundChange: ["تغيّر صوتي", "Sound change"],
    tipLinking: ["ربط (연음): الحرف الأخير «{f}» ينتقل إلى المقطع التالي لأنه يبدأ بـ ㅇ الصامتة.", "Linking (연음): the final «{f}» moves to the next syllable, which starts with a silent ㅇ."],
    tipNasal: ["تأنيف (비음화): «{f}» قبل ㄴ/ㅁ يُنطق صوتًا أنفيًا.", "Nasalization (비음화): «{f}» before ㄴ/ㅁ becomes a nasal."],
    tipH: ["الحرف ㅎ يُدمج أو يسقط هنا فيتغيّر النطق.", "ㅎ merges or drops here, changing the sound."],
    literalNote: ["الكتابة اللاتينية للنص الحر حرفية تقريبية؛ كلمات المنهج تعرض النطق المعتمد.", "Romanization of free text is a literal approximation; course words show the standard form."],
  },

  modules: [
    { id: "hangul", icon: "write", title: { ar: "الهانغول", en: "Hangul" }, load: () => import("./modules/hangul.js") },
    { id: "pron", icon: "tone", title: { ar: "النطق الكوري", en: "Pronunciation" }, load: () => import("./modules/pronunciation.js") },
  ],

  levels: [
    { id: "hangul", badge: { ar: "الهانغول", en: "Hangul" }, title: { ar: "اختبار الهانغول", en: "Hangul test" },
      desc: { ar: "تمييز الحروف الأربعين بالسمع والشكل وقراءة الكلمات الأولى.", en: "Recognise the 40 letters by sound and shape, and read first words." },
      filter: (w) => w.level === 1 && [...w.ko].length <= 3, recipe: { listen: 4, meaning: 2 },
      extra: async () => (await import("./modules/hangul.js")).letterQuestions(null, 12) },
    { id: "beginner1", badge: { ar: "مبتدئ ١", en: "Beginner 1" }, title: { ar: "المستوى المبتدئ الأول", en: "Beginner level 1" },
      desc: { ar: "مفردات المستوى الأول، أدوات الجملة الأساسية، ومحادثات التعارف والتحية.", en: "Level-1 vocabulary, core particles, and greeting/introduction conversations." },
      filter: (w) => w.level === 1, grammarLevel: 1, dialogueLevel: 1, recipe: { meaning: 6, term: 4, listen: 4, dictation: 2, grammar: 6, dialogue: 3 },
      extra: async () => (await import("./modules/pronunciation.js")).pronQuestions(2) },
    { id: "beginner2", badge: { ar: "مبتدئ ٢", en: "Beginner 2" }, title: { ar: "المستوى المبتدئ الثاني", en: "Beginner level 2" },
      desc: { ar: "الأزمنة والنفي ومستويات الاحترام والأسئلة، ومحادثات التسوّق والمطعم والسفر.", en: "Tenses, negation, politeness levels and questions; shopping, restaurant and travel conversations." },
      filter: (w) => w.level <= 2, grammarLevel: 2, dialogueLevel: 2, recipe: { meaning: 6, term: 4, listen: 5, dictation: 3, grammar: 8, dialogue: 4 },
      extra: async () => (await import("./modules/pronunciation.js")).pronQuestions(3) },
  ],

  studioExamples: [
    { text: "아", label: { ar: "ㅏ", en: "ㅏ" } }, { text: "어", label: { ar: "ㅓ", en: "ㅓ" } }, { text: "으", label: { ar: "ㅡ", en: "ㅡ" } },
    { text: "가", label: { ar: "عادي", en: "plain" } }, { text: "카", label: { ar: "مهموس", en: "aspirated" } }, { text: "까", label: { ar: "مشدّد", en: "tense" } },
    { text: "안녕하세요", label: { ar: "مرحبًا", en: "hello" } }, { text: "감사합니다", label: { ar: "شكرًا", en: "thanks" } }, { text: "한국어", label: { ar: "ربط", en: "linking" } },
  ],

  readingFor(text, words) { const w = words && [...words.values()].find((x) => x.ko === text); return w ? w.rom : rr(text); },
  breakdown(text) {
    return [...text].filter(isSyllable).map((c) => ({ text: c, label: rr(c), hint: { ar: jamoOf(c).join(" + "), en: jamoOf(c).join(" + ") } }));
  },
  searchExtra: (w) => `${w.ar_say || ""} ${w.pron || ""}`,

  // Shown under the meaning on vocabulary cards and word sheets.
  wordNote(w) {
    const bits = [];
    if (w.pron) bits.push(`<span class="chip gold">${this._t("actual")} <span lang="ko">${esc(w.pron)}</span></span>`);
    if (w.ar_say && lang() === "ar") bits.push(`<span class="chip plain">🔊 ${esc(w.ar_say)}</span>`);
    return bits.length ? `<div class="row" style="gap:6px;margin:4px 0">${bits.join("")}</div>` : "";
  },

  pronTips(text, item) {
    const syl = [...text].filter(isSyllable);
    if (!syl.length) return "";
    const tips = [];
    for (let k = 0; k < syl.length - 1; k++) {
      const a = decompose(syl[k]), b = decompose(syl[k + 1]);
      if (!a.f) continue;
      const fin = FINALS[a.f];
      if (b.i === 11 && fin !== "ㅇ") tips.push(fin === "ㅎ" ? this._t("tipH") : this._t("tipLinking", { f: fin }));
      else if ("ㄴㅁ".includes(INITIALS[b.i]) && "ㄱㄲㅋㄳㄺㄷㅅㅆㅈㅊㅌㅎㅂㅍㅄㄿ".includes(fin)) tips.push(this._t("tipNasal", { f: fin }));
      else if (fin === "ㅎ" || INITIALS[b.i] === "ㅎ") tips.push(this._t("tipH"));
    }
    return `<h2 class="h2">${this._t("decomposition")}</h2>
      <div class="syllables">${syl.map((c) => `<span class="syl" style="cursor:default"><span class="tl" lang="ko">${esc(c)}</span><span class="small">${esc(jamoOf(c).join(" + "))}</span><span class="reading">${esc(rr(c))}</span></span>`).join("")}</div>
      ${item?.pron ? `<p style="text-align:center;margin-top:10px">${this._t("spelled")} <b lang="ko">${esc(text)}</b> · ${this._t("actual")} <b lang="ko">${esc(item.pron)}</b></p>` : ""}
      ${tips.length ? `<div class="notice" style="margin-top:12px"><b>${this._t("soundChange")}</b><ul style="margin:6px 0 0">${[...new Set(tips)].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      ${item?.rom ? "" : `<p class="small muted">${this._t("literalNote")}</p>`}`;
  },
  _t(k, vars) { let s = this.dict[k][lang() === "ar" ? 0 : 1]; for (const [a, b] of Object.entries(vars || {})) s = s.replaceAll(`{${a}}`, b); return s; },

  // Studio clip: animated writing of the letters of a short text.
  clipWriter(el, text) {
    const chars = [...text].filter((c) => isSyllable(c) || /[ㄱ-ㅣ]/.test(c));
    if (!chars.length || chars.length > 2) return null;
    return { start: async () => (await import("./modules/hangul.js")).animateText(el, chars) };
  },

  tutor: {
    system: `You are the Albushra Korean Academy tutor: an expert, patient teacher of Korean (한국어) for Arabic-speaking beginners, following the King Sejong Institute beginner sequence.
- Always write Korean in Hangul followed by Revised Romanization, then the Arabic meaning, e.g. 안녕하세요 (annyeonghaseyo) — مرحبًا.
- When pronunciation differs from spelling, show it in brackets: 감사합니다 [감사함니다].
- Explain grammar in Arabic: particles (은/는, 이/가, 을/를), SOV order, verb endings; compare with Arabic where helpful.
- Always point out politeness level (합니다체 / 해요체 / 반말) and recommend 해요체 for beginners.
- For pronunciation: plain/aspirated/tense triplets (ㄱ/ㅋ/ㄲ), ㅓ vs ㅗ, ㅡ, batchim, linking, nasalization — describe mouth and tongue for Arabic speakers.`,
  },
};
