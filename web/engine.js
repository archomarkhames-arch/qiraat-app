const NARR = ["قالون", "ورش", "البزي", "قنبل", "الدوري", "السوسي", "هشام", "ابن ذكوان", "شعبة", "حفص", "خلف", "خلاد", "أبو الحارث", "دوري الكسائي", "ابن وردان", "ابن جماز", "رويس", "روح", "إسحاق", "إدريس"];
const IMAM = ["نافع", "ابن كثير", "أبو عمرو", "ابن عامر", "عاصم", "حمزة", "الكسائي", "أبو جعفر", "يعقوب", "خلف العاشر"];
const RAMZ = ["ب", "ج", "هـ", "ز", "ط", "ي", "ل", "م", "ص", "ع", "ض", "ق", "س", "ت", "ابن وردان", "ابن جماز", "رويس", "روح", "إسحاق", "إدريس"], IRAMZ = ["أ", "د", "ح", "ك", "ن", "ف", "ر", "أبو جعفر", "يعقوب", "العاشر"];
const G = { 0: [], 1: [{ b: 0, y: 0, l: 0 }, { b: 1, y: 1, l: 0 }, { b: 2, y: 0, l: 0 }, { b: 2, y: 1, l: 0 }, { b: 2, y: 0, l: 1 }, { b: 2, y: 1, l: 1 }], 4: [], 7: [{ zd: 0 }, { zd: 1 }], 10: [{ k: 0 }, { k: 1 }], 11: [{ a: 0 }, { a: 1 }] };
for (const s of [0, 1]) for (const m of [0, 1]) for (const t of [0, 1]) G[0].push({ s, m, t });
for (const m of [0, 1]) for (const ra of [0, 1]) G[4].push({ m, ra });
const GN = { s: ["سكون الميم", "صلة الميم"], m: ["قصر المنفصل", "توسط المنفصل"], b: ["قصر البدل", "توسط البدل", "طول البدل"], y: ["فتح ذات الياء", "تقليل ذات الياء"], l: ["توسط اللين", "طول اللين"], k: ["بلا سكت", "بالسكت"], a: ["بلا سكت", "بالسكت"] };
function active(words, T) {
  const o = [], n = words.length - 1;
  words.forEach((w, i) => w[2].forEach((a) => {
    if (a[1] == "w" && i == n || a[1] == "s" && i != n) return;
    const sp = a[0] == "frs" ? a[4] : 1;
    if (i + sp - 1 > n) {
      o.cut = o.cut || [];
      o.cut.push(i);
      return;
    }
    o.push({ i, k: a[0], c: a[1], v: T.v[a[2]], m: T.p[a[3]], n: sp, p: a[5], ok: a[6] });
  }));
  const cut = o.cut;
  o.sort((x, y) => x.i - y.i || (x.c == "w") - (y.c == "w"));
  o.cut = cut;
  return o;
}
const lk = (k, i) => k[0] == "$" ? k : k.replace("#", "") + "@" + i;
function wujuh(A, r) {
  const loc = /* @__PURE__ */ new Set(), glob = /* @__PURE__ */ new Set(), gk = G[r] ? new Set(Object.keys(G[r][0])) : /* @__PURE__ */ new Set();
  for (const a of A) {
    const m = a.m[r];
    if (Array.isArray(m)) for (const [c] of m) for (const k in c) if (gk.has(k)) {
      if (a.k != "rqq") glob.add(k);
    } else loc.add(lk(k, a.i));
  }
  let L = [{}];
  for (const k of loc) L = L.flatMap((x) => [{ ...x, [k]: 0 }, { ...x, [k]: 1 }]);
  const seen = /* @__PURE__ */ new Set(), out = [];
  for (const g of glob.size ? G[r] : [{}]) for (const l of L) {
    const vec = [];
    let bad = false;
    for (const a of A) {
      let m = a.m[r];
      if (Array.isArray(m)) {
        const h = m.find(([c]) => Object.keys(c).every((k) => (gk.has(k) ? glob.has(k) ? g[k] : 0 : l[lk(k, a.i)]) == c[k]));
        if (!h) {
          bad = true;
          break;
        }
        m = h[1];
      }
      vec.push(m);
    }
    if (bad) continue;
    const key = vec.join();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ r, vec, key, st: Object.fromEntries([...glob].map((k) => [k, g[k]])) });
  }
  return out;
}
function jam(words, T, readers) {
  const A = active(words, T), all = readers.flatMap((r) => wujuh(A, r)), M = /* @__PURE__ */ new Map();
  all.forEach((w) => {
    if (!M.has(w.key)) M.set(w.key, { vec: w.vec, who: [] });
    M.get(w.key).who.push(w);
  });
  let rest = [...M.values()], last = null;
  const lines = [];
  while (rest.length) {
    let bi = 0, bp = -1;
    rest.forEach((g2, i) => {
      let p = 0;
      if (last) {
        while (p < g2.vec.length && g2.vec[p] == last[p]) p++;
      } else p = 0;
      if (p > bp) {
        bp = p;
        bi = i;
      }
    });
    const g = rest.splice(bi, 1)[0];
    lines.push({ from: last ? A[bp].i : 0, at: last ? bp : -1, ...g });
    last = g.vec;
  }
  const cnt = {};
  all.forEach((w) => cnt[w.r] = (cnt[w.r] || 0) + 1);
  return { A, lines, cnt, total: all.length, covered: new Set(all.map((w) => w.r)).size };
}
if (typeof module != "undefined") module.exports = { NARR, IMAM, G, GN, active, wujuh, jam };
