const HZL = { "أ": "ا", "إ": "ا", "ؤ": "و", "ئ": "ي", "ء": "" }, HR = { "َ": "a", "ُ": "u", "ِ": "i", "ً": "A", "ٌ": "U", "ٍ": "I", "ࣰ": "A", "ࣱ": "U", "ࣲ": "I", "ۡ": "0", "ْ": "x" };
function toks(w) {
  const o = [];
  w = w.normalize("NFC").replace(/أٓ/g, "أَا").replace(/آ/g, "ا").replace(/ـ[ٰ]?ٔ/g, (m) => m.includes("ٰ") ? "ـٰٔ" : m).replace(/ـَٰٔ|ـَٰٔ|ـَٰٔ/g, "ـَٰٔ");
  w = w.replace(/[ۖۗۘۙۚۛۜ۞۩ۣ۪ٓ۬۫ۢۨۧۥۦ]/g, "").normalize("NFC");
  for (const ch of w) {
    const l = o[o.length - 1];
    if (ch == "ٔ" || ch == "ٕ") {
      if (!l) continue;
      l.seat = l.c == "ـ" ? "" : l.c == "ى" ? "ي" : HZL[l.c] ?? l.c;
      l.c = "ء";
    } else if (ch == "ٰ") {
      if (l && (l.c == "و" || l.c == "ى") && !l.v) {
        l.c = "ا";
        l.v = "";
      } else o.push({ c: "ا", v: "", dag: 1 });
    } else if (HR[ch]) {
      if (l) l.v = HR[ch];
    } else if (ch == "ّ") {
      if (l) l.sh = 1;
    } else if (ch == "ۭ" || ch == "۠") l && ch == "۠" && (l.v = "x");
    else if (ch == "ـ") o.push({ c: "ـ", v: "" });
    else if (HZL[ch] !== void 0) o.push({ c: "ء", seat: HZL[ch], v: "" });
    else if (/[\u0621-\u064aٱ]/.test(ch)) o.push({ c: ch == "ى" ? "ى" : ch, v: "" });
  }
  return o.filter((t) => t.c != "ـ");
}
const V1 = (x) => ({ A: "a", U: "u", I: "i" })[x] || x;
function prev(T, i) {
  let j = i - 1;
  while (j >= 0 && T[j].v == "x") j--;
  const p = T[j], q = T[j - 1];
  if (!p) return { k: "none" };
  if ((p.c == "ا" || p.c == "ى" || p.c == "ٱ") && p.v == "") return { k: "alif", j };
  if (V1(p.v) == "a" || p.v == "u" || p.v == "i") return { k: "mov", h: p.v, j, sh: p.sh };
  if ((p.c == "و" || p.c == "ي" || p.c == "ى") && (p.v == "" || p.v == "0")) {
    const h = q ? q.v : "";
    return h == "a" ? { k: "lin", c: p.c, j } : { k: "madd", c: p.c == "ى" ? "ي" : p.c, j };
  }
  return { k: "sak", j };
}
const ZAIDA = /قُرُوٓء|بَرِيٓء|بَرِيـٓ|ٱلنَّسِيٓء|دُرِّي|خَطِيٓـ|هَنِيٓـ|مَّرِيٓـ|مَرِيٓـ|بَرِيٓـ/;
const SK = ["بالسكون", "بالسكون مع الإشمام", "بالروم"];
const ends = (h) => h == "u" ? SK : h == "i" ? [SK[0], SK[2]] : [SK[0]];
const SPC = [[/^هُزُو|^كُفُو/, ["نقل حركة الهمزة إلى ما قبلها وحذفها", "إبدالها واوًا مفتوحة على الرسم"]], [/جِبۡرِيل/, ["تسهيل الهمزة بينها وبين الياء"]], [/مِيكَىٰل/, ["تسهيل الهمزة بينها وبين الياء مع المد", "تسهيل الهمزة بينها وبين الياء مع القصر"]], [/^هَآؤُم/, ["تسهيل الهمزة بينها وبين الواو مع المد", "تسهيل الهمزة بينها وبين الواو مع القصر"]], [/^وَلُؤۡلُؤࣰا/, ["إبدال الهمزتين واوًا، والثانية بالسكون", "إبدال الأولى واوًا، والثانية واوًا بالروم", "إبدال الأولى واوًا، وتسهيل الثانية بالروم"]]];
function hamzaWaqf(w, prevW) {
  for (const [r, L] of SPC) if (r.test(w)) return [{ pos: "على قراءته بالهمز", L }];
  const T = toks(w);
  let n = T.length - 1;
  const raw = T.slice();
  while (n > 0 && (T[n].v == "x" || T[n].c == "ا" && !T[n].dag && (T[n - 1].v == "A" || T[n - 1].c == "و" && T[n - 1].v != "a" || T[n - 1].c == "ء" && /[uU]/.test(T[n - 1].v) && T[n - 1].seat == "و"))) n--;
  if (T[n].c == "ء" && T[n + 1] && /[يى]/.test(T[n + 1].c)) T[n].seat = "ي";
  const res = [];
  const H = [];
  T.forEach((t, i) => {
    if (t.c == "ء" && i <= n) H.push(i);
  });
  if (!H.length) return null;
  for (const i of H) {
    const t = T[i], h = t.v, p = prev(T, i), zd = ZAIDA.test(w);
    const fin = i == n && h != "A";
    if (i == 0) {
      if (prevW) {
        const P = toks(prevW), z = P[P.length - 1];
        const L2 = z && /[AUI]/.test(z.v) || z && z.v == "0" && !(/[وي]/.test(z.c) && P[P.length - 2] && P[P.length - 2].v != "a") && !(z.c == "م" && /(هُ|هِ|كُ|تُ)مۡ$/.test(prevW));
        if (L2) res.push({ pos: "أول", hz: 1, L: ["نقل حركة الهمزة إلى الساكن قبلها", "تحقيقها بلا سكت", "السكت على الساكن قبلها (لخلف وحده)"] });
      }
      continue;
    }
    if (fin) {
      const V2 = V1(h), L2 = [];
      if (p.k == "alif") {
        for (const z of ["القصر", "التوسط", "الإشباع"]) L2.push(`إبدال الهمزة ألفًا مع ${z}`);
        if (V2 == "u" || V2 == "i") L2.push("تسهيلها بالروم مع المد", "تسهيلها بالروم مع القصر");
        if (t.seat == "و" && V2 == "u") {
          for (const e of SK.slice(0, 2)) for (const z of ["القصر", "التوسط", "الإشباع"]) L2.push(`إبدالها واوًا على الرسم ${e} مع ${z}`);
          L2.push("إبدالها واوًا على الرسم بالروم مع القصر");
        }
        if (t.seat == "ي" && V2 == "i") {
          for (const z of ["القصر", "التوسط", "الإشباع"]) L2.push(`إبدالها ياءً على الرسم بالسكون مع ${z}`);
          L2.push("إبدالها ياءً على الرسم بالروم مع القصر");
        }
      } else if (p.k == "mov" || h == "0" && p.k == "mov") {
        const x = { a: "ألفًا", u: "واوًا", i: "ياءً" }[p.h];
        L2.push(`إبدال الهمزة ${x}`);
        if (h != "0") {
          if (V2 == "u" && p.h == "i") {
            L2.push("إبدالها ياءً مضمومة على الرسم بالإشمام", "إبدالها ياءً مضمومة على الرسم بالروم", "تسهيلها بين الهمزة والواو بالروم");
          } else if (V2 == "u" && p.h == "u") {
            L2.push("إبدالها واوًا على الرسم بالإشمام", "إبدالها واوًا على الرسم بالروم", "تسهيلها بالروم");
          } else if (V2 == "i" && p.h == "i") L2.push("إبدالها ياءً على الرسم بالروم", "تسهيلها بالروم");
          else if (V2 == "i" && p.h == "u") L2.push("إبدالها واوًا على الرسم بالروم", "تسهيلها بالروم");
          else if (V2 == "u" && t.seat == "و") L2.push("إبدالها واوًا على الرسم بالسكون", "إبدالها واوًا على الرسم بالإشمام", "إبدالها واوًا على الرسم بالروم", "تسهيلها بالروم");
          else if (V2 == "i" && t.seat == "ي") L2.push("إبدالها ياءً على الرسم بالسكون", "إبدالها ياءً على الرسم بالروم", "تسهيلها بالروم");
          else if (V2 == "u" || V2 == "i") L2.push("تسهيلها بالروم");
        }
      } else if ((p.k == "madd" || p.k == "lin") && zd) {
        for (const e of ends(V2)) L2.push(`إبدال الهمزة من جنس ما قبلها وإدغامه فيها ${e}`);
      } else if (p.k == "madd" || p.k == "lin") {
        for (const e of ends(V2)) L2.push(`نقل حركة الهمزة ${e}`);
        for (const e of ends(V2)) L2.push(`الإبدال مع الإدغام ${e}`);
      } else if (p.k == "sak") {
        for (const e of ends(V2)) L2.push(`نقل حركة الهمزة وحذفها ${e}`);
      }
      res.push({ pos: "آخر", L: L2, his: 1 });
      continue;
    }
    const V = V1(h), L = [];
    const pre = T.slice(0, i).map((x) => x.c + (x.sh ? "~" : "")).join("");
    const al = /^[وف]?([بك]?ٱل|لل|ءال)$/.test(pre) && T[i - 1].c == "ل" && T[i - 1].v == "0" || /^[وف]?لِلۡ[أإءـ]/.test(w) && i == (/^[وف]/.test(w) ? 3 : 2);
    if (al) {
      res.push({ pos: "بعد ال", L: ["نقل حركة الهمزة إلى اللام", "السكت على اللام"] });
      continue;
    }
    const zay = (/^ء?[وفبلكس]{1,2}$/.test(pre) || pre == "ء" && T[0].v == "a" && !/ئِمَّة/.test(w)) && T[i - 1].v && "aui".includes(T[i - 1].v) && h != "0" && h != "" && !/^[وف]?(س[أئـ]?[َُِ]?ٔ?[َُِ]?ل|فِئ|فِـ|فُؤَا|كَأَيّ)/.test(w) && !/^[وف]?(سَأَل|سُئِل|سَأَلۡ)/.test(w);
    if (/^(ي|ه|وي|فه|وه)ا$/.test(pre) && p.k == "alif") {
      res.push({ pos: "بعد ها أو يا", L: ["تحقيق الهمزة مع المد", "تسهيلها مع المد", "تسهيلها مع القصر"] });
      continue;
    }
    if (h == "0") {
      const x = { a: "ألفًا", u: "واوًا", i: "ياءً" }[p.h || T[i - 1].v];
      const nx = T[i + 1];
      if (!x) continue;
      L.push(`إبدال الهمزة ${x}`);
      if (nx && (p.h == "u" && nx.c == "و" || nx.c == "ي" && (p.h == "i" || p.h == "u"))) L.push(p.h == "u" && nx.c == "ي" ? "إبدالها ياءً وإدغامها فيما بعدها" : `إبدالها ${x} مع الإدغام فيما بعدها`);
      if (/نۢبِئۡهُم|نَبِّئۡهُمۡ/.test(w)) {
        L.length = 0;
        L.push("إبدال الهمزة ياءً مع ضم الهاء", "إبدال الهمزة ياءً مع كسر الهاء");
      }
    } else if (p.k == "alif") L.push(`تسهيل الهمزة ${bb(V)} مع المد`, `تسهيل الهمزة ${bb(V)} مع القصر`);
    else if (p.k == "sak") {
      L.push("نقل حركة الهمزة إلى الساكن قبلها وحذفها");
      if (/^[^ ]*(هُزُو|كُفُو|جُز)/.test(w) == false && /ز[ٗۡ]ؤ/.test(w)) L.push("إبدالها واوًا على الرسم");
    } else if (p.k == "lin" || p.k == "madd") {
      if (zd) L.push("إبدال الهمزة ياءً وإدغام ما قبلها فيها");
      else L.push("نقل حركة الهمزة إلى ما قبلها وحذفها", "إبدالها من جنس ما قبلها مع الإدغام");
    } else if (p.k == "mov") {
      const g = p.h;
      if (V == "a" && g == "i") L.push("إبدال الهمزة ياءً مفتوحة");
      else if (V == "a" && g == "u") L.push("إبدال الهمزة واوًا مفتوحة");
      else {
        L.push(`تسهيل الهمزة ${bb(V)}`);
        if (!zay) {
          if (V == "u" && g == "i") {
            L.push("إبدالها ياءً مضمومة");
            if (T[i + 1] && T[i + 1].c == "و") L.push("حذفها مع ضم ما قبلها");
          } else if (V == "i" && g == "u") L.push("إبدالها واوًا مكسورة");
          else if (V == "i" && g == "i" && T[i + 1] && /[يى]/.test(T[i + 1].c)) L.push("حذفها");
          else if (V == "u" && T[i + 1] && T[i + 1].c == "و" && (g == "u" || /واْ$/.test(w) || /ءود/.test(T.map((x) => x.c).join("")))) L.push("حذفها");
        } else if (V == "u" && g == "i") L.push("إبدالها ياءً مضمومة");
      }
    }
    if (zay) L.unshift("تحقيق الهمزة");
    if (L.length) res.push({ pos: zay ? "متوسطة بحرف زائد" : "متوسطة", L });
  }
  return res.length ? res : null;
}
const bb = (v) => v == "a" ? "بينها وبين الألف" : v == "u" ? "بينها وبين الواو" : "بينها وبين الياء";
let NZ = null;
function ZAY(w, i, T) {
  const s = T.slice(0, i).map((t) => t.c).join("");
  if (NZ) return !NZ.has(w);
  return true;
}
function arid(w, nextW) {
  let T = toks(w).filter((t2) => t2.v != "x");
  let n = T.length - 1;
  if (n > 0 && T[n].c == "ا" && !T[n].dag && (T[n - 1].v == "A" || T[n - 1].c == "و" && !T[n - 1].v)) n--;
  const t = T[n];
  if (!t) return null;
  const Z = ["القصر", "التوسط", "الإشباع"];
  if (t.c == "ة") {
    const p2 = prev(T, n);
    return p2.k == "alif" ? { t: "هاء ساكنة، والمد قبلها عارض للسكون.", L: Z } : { t: "بالهاء الساكنة، ولا روم فيها ولا إشمام.", L: [] };
  }
  if (t.v == "A") return { t: "بالألف عوضًا عن التنوين.", L: [] };
  if (t.v == "0" || t.v == "") return { t: "بالسكون أو المد الأصلي كما في الوصل.", L: [] };
  const h = V1(t.v), p = /للَّه.?$|ٱللَّه/.test(w) ? { k: "alif" } : prev(T, n);
  if (t.c == "ء" && p.k == "alif") return { t: "مد متصل عارض للسكون: يُزاد فيه الإشباع لمن يوسّطه، ولا يُقصر.", L: ["بالسكون مع مقدار الوصل", "بالسكون مع الإشباع", ...h == "u" ? ["بالإشمام مع كل منهما"] : [], ...h != "a" ? ["بالروم مع مقدار الوصل"] : []] };
  const ha = t.c == "ه" && p.k != "alif" && !/(للَّه|إِلَٰه|وَجۡه|فَوَٰكِه|كُرۡه)[ٌࣱٍࣲَُِ]$/.test(w.replace(/[ۖۗۘۙۚۛ]/g, "")), no = ha && (p.k == "mov" && p.h != "a" || p.k == "madd" || p.k == "lin"), wl = nextW && nextW.startsWith("ٱ");
  const md = p.k == "alif" || p.k == "madd" || p.k == "lin", L = md ? Z.map((z) => `السكون مع ${z}`) : ["السكون"];
  if (!no) {
    if (h == "u") md ? L.push(...Z.map((z) => `الإشمام مع ${z}`)) : L.push("الإشمام");
    if (h != "a") L.push(md ? "الروم مع القصر" : "الروم");
  }
  return { t: md ? p.k == "lin" ? "لين عارض للسكون." : "مد عارض للسكون." : "", L, no, wl: wl && h != "a" && !md };
}
function bayn(S) {
  const B = ["قطع الجميع", "قطع آخر السورة ووصل البسملة بأول التالية", "وصل الجميع"];
  if (S == 8) return [["كل القراء، بلا بسملة", ["الوقف", "السكت", "الوصل"]]];
  if (S == 114) return [["كل القراء، بالبسملة وجوبًا", B]];
  return [["قالون، ابن كثير، عاصم، الكسائي، أبو جعفر: بالبسملة", B], ["ورش، أبو عمرو، ابن عامر، يعقوب", [...B.map((x) => "البسملة: " + x), "السكت بلا بسملة", "الوصل بلا بسملة"]], ["حمزة، خلف العاشر", ["الوصل بلا بسملة"]]];
}
if (typeof module != "undefined") module.exports = { hamzaWaqf, arid, bayn, toks, setNZ: (x) => {
  NZ = x;
} };
