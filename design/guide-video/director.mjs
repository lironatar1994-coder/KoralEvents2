import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire("file:///C:/Users/liron/OneDrive/%D7%A9%D7%95%D7%9C%D7%97%D7%9F%20%D7%94%D7%A2%D7%91%D7%95%D7%93%D7%94/Liron/Work/KoralEvents2/package.json");
export const { chromium } = require("playwright-core"); const sharp = require("sharp");
export const VW = 390, VH = 690, K = 812 / 390, BAR = 62, FPS = 30;
export const TL = JSON.parse(fs.readFileSync("timeline.json", "utf8"));
const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export class Director {
  constructor(page, scene) { this.p = page; this.scene = TL.scenes.find((s) => s.id === scene); this.t = this.scene.start; this.dir = `cap/${scene}`; fs.rmSync(this.dir, { recursive: true, force: true }); fs.mkdirSync(this.dir, { recursive: true }); this.n = 0; this.frames = []; this.taps = []; this.bar = {}; }
  line(id) { return TL.lines.find((l) => l.id === id); }
  w(id, word, nth = 0) { const m = this.line(id).words.filter((x) => x.w.includes(word)); if (!m[nth]) throw Error(`no word ${word} in ${id}`); return m[nth].t; }
  async snap(t = this.t, o = {}) { const f = `${this.dir}/${String(this.n++).padStart(4, "0")}.jpg`; const buf = await this.p.screenshot({ path: f, type: "jpeg", quality: 90, animations: "allow", caret: "initial" }); const st = await sharp(await sharp(buf).extract({ left: 0, top: 0, width: 14, height: 3 }).png().toBuffer()).stats(); const c = st.channels.slice(0, 3).map((x) => Math.round(x.mean)); this.bar = { bar: `rgb(${c})`, barc: c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 140 ? "#23161f" : "#f8f1e6" }; this.frames.push({ t: +t.toFixed(4), img: f, clock: this.p.clock_, ...this.bar, ...o }); this.t = t; }
  async settle() { await this.p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && !i.complete; }).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); document.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().endTime !== Infinity) try { a.finish(); } catch {} }); }); await this.p.waitForTimeout(80); }
  async go(url, t = this.t, fade = 0.3) { await this.p.goto(url, { waitUntil: "load" }); await this.p.waitForTimeout(350); await this.settle(); await this.snap(t, { fade }); }
  async box(l) { const b = await (typeof l === "string" ? this.p.locator(l).first() : l.first()).boundingBox(); if (!b) throw Error("no box " + l); return b; }
  // Finger lands on the element at time `at`; the click happens then, and what moves afterwards is stepped frame by frame.
  async tap(l, at, { anim = 0.4, wait = 0, fade = 0, nav = false, noclick = false } = {}) {
    const loc = typeof l === "string" ? this.p.locator(l).first() : l.first(); const b = await loc.boundingBox(); if (!b) throw Error("no box to tap " + l);
    this.taps.push({ t: at, x: (b.x + b.width / 2) * K, y: BAR + (b.y + b.height / 2) * K }); if (noclick) return;
    await loc.click(); if (nav) { await this.p.waitForLoadState("load"); await this.p.waitForTimeout(wait || 700); await this.settle(); await this.snap(at + 0.12, { fade: 0.3 }); return; }
    if (wait) await this.p.waitForTimeout(wait);
    if (fade) { await this.settle(); await this.snap(at + 0.08, { fade }); } else await this.step(at + 0.06, anim);
  }
  async step(from, dur) { await this.p.waitForTimeout(40); const N = Math.max(1, Math.round(dur * FPS)); for (let i = 0; i <= N; i++) { await this.p.evaluate((ms) => document.getAnimations().forEach((a) => { try { const e = a.effect.getComputedTiming().endTime; a.pause(); a.currentTime = e === Infinity ? ms : Math.min(ms, e); } catch {} }), (i / FPS) * 1000); await this.snap(from + i / FPS); } await this.settle(); await this.snap(from + (N + 1) / FPS); }
  async type(l, text, from, to) { const loc = typeof l === "string" ? this.p.locator(l).first() : l.first(); await loc.focus(); await loc.fill(""); const c = [...text]; for (let i = 1; i <= c.length; i++) { await loc.fill(c.slice(0, i).join("")); await this.snap(from + ((to - from) * i) / c.length); } }
  async scroll(target, from, dur = 0.8, sel = null) { const y0 = await this.p.evaluate((s) => (s ? document.querySelector(s).scrollTop : scrollY), sel); let y1 = target; if (typeof target !== "number") { const b = await target.first().boundingBox(); y1 = y0 + b.y - 120; } const max = await this.p.evaluate((s) => { const e = s ? document.querySelector(s) : document.scrollingElement; return e.scrollHeight - e.clientHeight; }, sel); y1 = Math.max(0, Math.min(max, y1)); if (Math.abs(y1 - y0) < 2) return; const N = Math.round(dur * FPS); for (let i = 1; i <= N; i++) { await this.p.evaluate(([y, s]) => (s ? (document.querySelector(s).scrollTop = y) : scrollTo({ top: y, behavior: "instant" })), [y0 + (y1 - y0) * ease(i / N), sel]); await this.snap(from + i / FPS); } await this.settle(); await this.snap(from + (N + 1) / FPS); }
  save() { this.frames.sort((a, b) => a.t - b.t); fs.writeFileSync(`${this.dir}/track.json`, JSON.stringify({ frames: this.frames, taps: this.taps })); console.log(this.scene.id, this.frames.length, "frames"); }
}
