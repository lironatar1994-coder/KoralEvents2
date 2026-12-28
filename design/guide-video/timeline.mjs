// script.json + tts/*.json -> absolute times for every line, word, subtitle and chapter card.
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const FP = "C:/Program Files/DownloadHelper CoApp/ffprobe.exe";
const S = JSON.parse(fs.readFileSync("script.json", "utf8"));
const GAP = 0.5, CARD = 1.7, LEAD = 1.35, TAIL = 0.55;
let t = 0.7; const out = { lines: [], cards: [], chapters: [], scenes: [], subs: [] }; let n = 0;
for (const s of S) {
  const start = t - (n || s.chapter ? 0 : 0.7); if (s.chapter) { n++; out.cards.push({ t, d: CARD, n: String(n), name: s.chapter }); t += LEAD; }
  for (const l of s.lines) {
    const j = JSON.parse(fs.readFileSync(`vo/${l.id}.json`, "utf8"));
    const dur = +execFileSync(FP, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `vo/${l.id}.wav`]).toString();
    const toks = l.say.split(/\s+/), W = j.words; const end = W.at(-1).t + W.at(-1).d;
    // align spoken words with the written tokens (the voice drops punctuation and may split QR etc.)
    const clean = (x) => x.replace(/[^\u05d0-\u05eaA-Za-z0-9]/g, ""); let k = 0;
    const words = toks.map((tok) => { let acc = "", a = null, b = null; while (k < W.length && acc.length < clean(tok).length) { a ??= W[k].t; b = W[k].t + W[k].d; acc += clean(W[k].w); k++; } return { w: tok, t: t + (a ?? end), e: t + (b ?? end) }; });
    out.lines.push({ id: l.id, scene: s.id, head: l.head, t, speechEnd: t + end, words });
    let cur = [];
    const flush = () => { if (cur.length) out.subs.push({ t: cur[0].t - 0.08, w: cur }); cur = []; };
    for (const w of words) { cur.push(w); const len = cur.map((x) => x.w).join(" ").length; if ((/[.?!:]$/.test(w.w) && len > 14) || (/,$/.test(w.w) && len > 24) || len > 44) flush(); } flush();
    // never leave one or two short words alone on a subtitle
    const mineS = out.subs.filter((c) => c.w[0].t >= t - 0.01), lastS = mineS.at(-1), prev = mineS.at(-2); if (prev && lastS.w.length <= 1 && [...prev.w, ...lastS.w].map((x) => x.w).join(" ").length < 62) { prev.w.push(...lastS.w); out.subs.pop(); }
    t += Math.min(dur, end + 0.25) + (l.hold ?? 0) + GAP;
  }
  t += TAIL - GAP + 0.25; const sc = { id: s.id, chapter: s.chapter, start, end: t }; out.scenes.push(sc); if (s.chapter) out.chapters.push({ n, name: s.chapter, start, end: t });
}
out.subs.forEach((c, i) => { const next = out.subs[i + 1]; c.e = Math.min(c.w.at(-1).e + 0.45, next ? next.t : 1e9); });
out.end = t + 1.2; fs.writeFileSync("timeline.json", JSON.stringify(out)); console.log("total", out.end.toFixed(1), "s;", out.lines.length, "lines;", out.chapters.map((c) => `${c.n}@${c.start.toFixed(0)}`).join(" "));
