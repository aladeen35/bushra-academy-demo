// Hangul helpers: syllable composition/decomposition (Unicode algorithm), a literal Revised Romanization for
// free text (vocabulary carries authored romanization that includes sound changes), dictation matching,
// and stroke paths for the 40 jamo (100×100 grid, in writing order) used by the animated writing demo.
const BASE = 0xac00;
export const INITIALS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
export const MEDIALS = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
export const FINALS = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const R_INI = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
const R_MED = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
const R_FIN = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];

export const isSyllable = (c) => { const n = c.codePointAt(0); return n >= BASE && n <= 0xd7a3; };
export const isHangul = (c) => isSyllable(c) || /[ㄱ-ㆎ]/.test(c);
export function compose(i, m, f = 0) { return String.fromCodePoint(BASE + (i * 21 + m) * 28 + f); }
export function decompose(c) {
  if (!isSyllable(c)) return null;
  const n = c.codePointAt(0) - BASE;
  return { i: Math.floor(n / 588), m: Math.floor((n % 588) / 28), f: n % 28 };
}
export const jamoOf = (c) => { const d = decompose(c); return d ? [INITIALS[d.i], MEDIALS[d.m], FINALS[d.f]].filter(Boolean) : [c]; };

// Literal Revised Romanization for free text, with linking (a final before a silent ㅇ moves to the next syllable).
export function rr(text) {
  const syl = [...text];
  let s = "";
  let carry = null;
  for (let k = 0; k < syl.length; k++) {
    const d = decompose(syl[k]);
    if (!d) { s += syl[k]; carry = null; continue; }
    const nx = decompose(syl[k + 1] || "");
    const ini = carry ?? R_INI[d.i];
    carry = null;
    let fin = R_FIN[d.f];
    if (nx && nx.i === 11 && d.f && d.f !== 21) {
      const moved = { 1: "g", 2: "kk", 4: "n", 7: "d", 8: "r", 16: "m", 17: "b", 19: "s", 20: "ss", 22: "j", 23: "ch", 24: "k", 25: "t", 26: "p", 27: "" }[d.f];
      const split = { 3: ["k", "s"], 5: ["n", "j"], 6: ["n", ""], 9: ["l", "g"], 10: ["l", "m"], 11: ["l", "b"], 12: ["l", "s"], 13: ["l", "t"], 14: ["l", "p"], 15: ["l", ""], 18: ["p", "s"] }[d.f];
      if (moved !== undefined) { fin = ""; carry = moved; }
      else if (split) { fin = split[0]; carry = split[1]; }
    }
    s += ini + R_MED[d.m] + fin;
  }
  return s;
}

// Dictation: accept Hangul, or the romanization ignoring spaces, hyphens and case.
export function matchReading(input, w) {
  const v = String(input || "").trim().toLowerCase().replace(/[\s'’\-.?!,]/g, "");
  if (!v) return false;
  if ([...v].some(isHangul)) return v === String(w.ko).replace(/[\s\p{P}]/gu, "");
  return v === String(w.rom || "").toLowerCase().replace(/[\s'’\-.?!,]/g, "");
}

// ---------- stroke paths (each string = one stroke, drawn in order) ----------
const C = (cx, cy, r) => `M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx + 0.01} ${cy - r}`;
const BASIC = {
  "ㄱ": ["M20 24 H76 V82"],
  "ㄴ": ["M24 18 V76 H82"],
  "ㄷ": ["M24 22 H76", "M24 22 V76 H80"],
  "ㄹ": ["M22 18 H76 V48", "M24 48 H76", "M24 48 V80 H80"],
  "ㅁ": ["M24 24 V78", "M24 24 H76 V78", "M24 78 H76"],
  "ㅂ": ["M28 18 V80", "M72 18 V80", "M28 48 H72", "M28 80 H72"],
  "ㅅ": ["M52 16 Q46 58 16 84", "M48 46 Q62 68 84 84"],
  "ㅇ": [C(50, 52, 30)],
  "ㅈ": ["M20 22 H78 Q52 56 18 84", "M50 48 Q62 68 84 84"],
  "ㅊ": ["M50 6 V18", "M20 26 H78 Q52 58 18 86", "M50 52 Q62 70 84 86"],
  "ㅋ": ["M20 24 H76 V82", "M22 52 H76"],
  "ㅌ": ["M22 20 H78", "M22 48 H76", "M22 20 V80 H80"],
  "ㅍ": ["M18 22 H82", "M36 22 V78", "M64 22 V78", "M18 78 H82"],
  "ㅎ": ["M50 6 V18", "M20 26 H80", C(50, 62, 20)],
  "ㅏ": ["M45 8 V92", "M45 50 H72"],
  "ㅑ": ["M42 8 V92", "M42 38 H70", "M42 62 H70"],
  "ㅓ": ["M28 50 H56", "M56 8 V92"],
  "ㅕ": ["M28 38 H58", "M28 62 H58", "M58 8 V92"],
  "ㅗ": ["M50 34 V62", "M12 62 H88"],
  "ㅛ": ["M38 36 V62", "M62 36 V62", "M12 62 H88"],
  "ㅜ": ["M12 40 H88", "M50 40 V76"],
  "ㅠ": ["M12 40 H88", "M38 40 V76", "M62 40 V76"],
  "ㅡ": ["M10 50 H90"],
  "ㅣ": ["M50 8 V92"],
  "ㅐ": ["M35 8 V92", "M35 50 H56", "M66 8 V92"],
  "ㅒ": ["M32 8 V92", "M32 38 H54", "M32 62 H54", "M66 8 V92"],
  "ㅔ": ["M16 50 H42", "M42 8 V92", "M68 8 V92"],
  "ㅖ": ["M14 38 H40", "M14 62 H40", "M42 8 V92", "M68 8 V92"],
  "ㅘ": ["M32 40 V64", "M8 64 H58", "M70 8 V92", "M70 50 H90"],
  "ㅙ": ["M26 42 V64", "M6 64 H48", "M60 8 V92", "M60 50 H74", "M86 8 V92"],
  "ㅚ": ["M34 40 V64", "M8 64 H62", "M76 8 V92"],
  "ㅝ": ["M6 44 H58", "M32 44 V80", "M50 56 H70", "M70 8 V92"],
  "ㅞ": ["M4 44 H50", "M27 44 V80", "M44 56 H62", "M62 8 V92", "M86 8 V92"],
  "ㅟ": ["M6 44 H62", "M34 44 V80", "M76 8 V92"],
  "ㅢ": ["M8 56 H64", "M76 8 V92"],
};
// Tense consonants are two copies of the base letter side by side.
const DOUBLE = { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" };
export function strokes(j) {
  if (BASIC[j]) return BASIC[j].map((d) => ({ d, dx: 0, sx: 1 }));
  if (DOUBLE[j]) { const b = BASIC[DOUBLE[j]]; return [...b.map((d) => ({ d, dx: 0, sx: 0.5 })), ...b.map((d) => ({ d, dx: 50, sx: 0.5 }))]; }
  return [];
}
