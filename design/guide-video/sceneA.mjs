// login -> dashboard -> new event -> share -> guest signs up -> approve -> door, one continuous story
import fs from "node:fs"; import { createRequire } from "node:module"; import { rig, SITE, password, whatsapp, Director, day } from "./rig.mjs";
const only = process.argv[2]?.split(","); const run = (id) => !only || only.includes(id);
const R = await rig(); const stateF = "story.json"; const st = fs.existsSync(stateF) ? JSON.parse(fs.readFileSync(stateF)) : {};
// Everything on the page has been seen once, so nothing is missing while it scrolls by.
const warm = async (p) => { await p.waitForTimeout(500); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 400)); }); };
const app0 = (d) => d.p.clock_;
// The database keeps the real hour of the recording; the film is at half past seven.
const stamp = (id) => { const db = new (createRequire("file:///C:/Users/liron/OneDrive/%D7%A9%D7%95%D7%9C%D7%97%D7%9F%20%D7%94%D7%A2%D7%91%D7%95%D7%93%D7%94/Liron/Work/KoralEvents2/package.json")("better-sqlite3"))("data/video-demo.sqlite"); db.prepare("update registrations set checked_in_at=? where id=?").run(new Date().toISOString().slice(0, 11) + "17:31:00.000Z", id); db.close(); };
const btn = (p, n, exact = false) => p.getByRole("button", { name: n, exact }), txt = (p, t) => p.getByText(t, { exact: false });
if (run("login")) {
  const p = await R.phone(false, "dawn"), d = new Director(p, "login"); await p.goto(SITE); await warm(p); await d.settle(); await d.step(d.scene.start + 1.2, d.w("l1", "תמשיכי") - d.scene.start - 1.55); d.frames[0].t = d.scene.start;
  const end = await p.evaluate(() => document.body.scrollHeight); await d.scroll(end, d.w("l1", "תמשיכי") - 0.25, d.w("l1", "ותלחצי") - d.w("l1", "תמשיכי") + 0.1);
  const link = p.getByRole("link", { name: "כניסת מנהלת" }); await d.zoom(link, d.w("l1", "ותלחצי") - 0.1, 1.35); await d.tap(link, d.w("l1", "מנהלת") + 0.25, { noclick: true });
  await p.goto(SITE + "/admin/login"); await p.waitForTimeout(700); await d.settle(); d.zooms.push({ t: d.w("l1", "מנהלת") + 0.45, s: 1, x: 0, y: 0, d: 0.35 }); await d.snap(d.w("l1", "מנהלת") + 0.5, { fade: 0.3 });
  const f = p.locator('input[name="password"]'); await d.type(f, password.slice(0, 11), d.w("l2", "תקלידי") + 0.2, d.w("l2", "וזהו") - 0.1); await f.fill(password);
  await d.tap(p.locator("form button.gold-button"), d.w("l2", "וזהו") + 0.4, { nav: true, wait: 1500 }); d.save(); await p.context().close();
}
if (run("dash")) {
  const p = await R.phone(true, "morning"), d = new Director(p, "dash"); await p.goto(SITE + "/admin"); await warm(p); await d.settle(); await d.snap(d.scene.start);
  const card = p.locator('[data-tour="event-card"]'); await d.scroll(card, d.w("d1", "למעלה") - 0.2, 0.9); await d.zoom(p.locator(".now .k-count"), d.w("d1", "כמה") - 0.2, 1.22, 0.6); for (let t = d.w("d1", "מופיע") - 0.2; t < d.w("d1", "וכמה") - 0.4; t++) { await p.waitForTimeout(700); await d.snap(t); } await d.zoom(null, d.w("d1", "וכמה") - 0.35, 1, 0.45); await d.scroll(p.locator(".now-seats"), d.w("d1", "וכמה") - 0.3, 0.5); await d.zoom(p.locator(".now-seats"), d.w("d1", "וכמה") + 0.15, 1.2, 0.5);
  await d.zoom(null, d.line("d2").t - 0.35, 1, 0.5); await d.scroll(p.locator('[data-tour="pending"]'), d.line("d2").t - 0.1, 0.9);
  await d.scroll(0, d.line("d3").t - 0.25, 0.8); const hour = p.locator(".sky-time");
  for (const [w, at] of [["צהריים", -0.15], ["שקיעה", -0.15], ["ערב", -0.15], ["לילה", -0.15], ["וזריחה", -0.1]]) await d.tap(hour, d.w("d3", w) + at, { wait: 500, fade: 0.3 });
  d.save(); await p.context().close();
}
const START = new Date(Date.now() + 22 * day).toISOString().slice(0, 10) + "T20:00";
if (run("create")) {
  const p = await R.phone(true, "morning"), d = new Director(p, "create"); await d.go(SITE + "/admin", d.scene.start, 0);
  await d.tap(p.locator('[data-tour="create-event"]').first(), d.w("c1", "יצירת") + 0.5, { nav: true, wait: 1100 }); await d.zoom(p.locator('[data-tour="wizard-steps"]'), d.w("c1", "שלושה") - 0.2, 1.18); await d.zoom(null, d.line("c2").t - 0.2);
  // the phone's own gallery, then the picture is in place
  await d.tap(p.locator('[data-tour="image"]'), d.w("c2", "תמונה") - 0.1, { noclick: true }); const g = await R.mock("gallery.html", app0(d)), app = d.p; d.p = g; await d.snap(d.w("c2", "תמונה") + 0.1, { fade: 0.2 }); await d.tap(g.locator("#challah-evening"), d.w("c2", "מהטלפון") + 0.15, { noclick: true }); d.p = app;
  await p.locator("input[type=file]").first().setInputFiles("mock/g/challah-evening.webp"); await p.waitForTimeout(1800); await d.settle(); await d.snap(d.w("c2", "מהטלפון") + 0.35, { fade: 0.25 });
  const flyer = p.locator("label").filter({ hasText: "פלייר" }).last(); await d.scroll(flyer, d.w("c2", "טקסט") - 0.5, 0.6); await d.zoom(flyer, d.w("c2", "תבחרי") - 0.3, 1.25, 0.6); await d.tap(flyer, d.w("c2", "פלייר") + 0.2, { noclick: true }); await d.zoom(null, d.line("c3").t - 0.4, 1, 0.5);
  const T = p.locator('[data-tour="title"] input').first(); await d.scroll(T, d.line("c3").t - 0.3, 0.5); await d.type(T, "הפרשת חלה ביחד", d.w("c3", "השם") - 0.2, d.w("c3", "משפט") - 0.05);
  const sub = p.locator('[data-tour="title"] input').nth(1); await d.type((await sub.count()) ? sub : p.getByLabel(/משפט קצר/), "בצק, ברכה ושולחן מלא נשים.", d.w("c3", "קצר") - 0.1, d.w("c3", "ותבחרי") - 0.1);
  const kind = p.locator('[data-tour="kind"] .quick-chips button').filter({ hasText: "הפרשת חלה" }); await d.scroll(p.locator('[data-tour="kind"]'), d.w("c3", "ותבחרי"), 0.4); await d.tap(kind, d.w("c3", "הסוג") + 0.2, { anim: 0.25 });
  await d.tap(p.locator('[data-tour="next"]'), d.line("c4").t - 0.2, { wait: 250, fade: 0.25 });
  await p.locator('[data-tour="date"] input').fill(START); await d.tap(p.locator('[data-tour="date"] input'), d.w("c4", "תאריך") - 0.05, { noclick: true }); await d.settle(); await d.snap(d.w("c4", "ושעה") + 0.1, { fade: 0.2 }); await d.zoom(p.locator('[data-tour="date"]'), d.w("c4", "תאריך") - 0.2, 1.2, 0.6);
  await d.zoom(null, d.w("c4", "ותכתבי") - 0.1, 1, 0.5); await d.type(p.locator('[data-tour="place"] input').first(), "אולם הגפן, ירושלים", d.w("c4", "ותכתבי") + 0.3, d.w("c4", "המקום") + 0.5);
  await d.type(p.locator('[data-tour="place"] input').nth(1), "הגפן 12, ירושלים", d.w("c5", "כתובת") - 0.1, d.w("c5", "לפתוח"));
  const desc = p.locator('[data-tour="description"] textarea'); await d.scroll(p.locator('[data-tour="description"]'), d.w("c5", "אותה") - 0.1, 0.4); await desc.fill("לשות, קולעות ומברכות יחד. כל אחת חוזרת הביתה עם חלה משלה."); await d.settle(); await d.snap(d.w("c5", "במפה") + 0.1, { fade: 0.25 });
  await d.tap(p.locator('[data-tour="next"]'), d.line("c6").t - 0.15, { wait: 250, fade: 0.25 });
  await d.type(p.locator('[data-tour="price"] input'), "40", d.w("c6", "עלות") + 0.1, d.w("c6", "עלות") + 0.5); await d.tap(p.locator('[data-tour="capacity"] .quick-chips button').filter({ hasText: "30" }), d.w("c6", "מקומות") + 0.35, { anim: 0.25 }); await d.tap(p.locator('[data-tour="capacity"] .quick-chips button').filter({ hasText: "ללא" }), d.w("c6", "הגבלה") + 0.1, { noclick: true });
  await d.scroll(p.locator('[data-tour="qr"]'), d.line("c7").t - 0.2, 0.6); await d.zoom(p.locator('[data-tour="qr"]'), d.w("c7", "כרטיסים"), 1.15, 0.6); await d.tap(p.locator('[data-tour="qr"] input'), d.w("c7", "תדליקי") + 0.3, { anim: 0.35 }); await d.zoom(null, d.line("c9").t - 0.3, 1, 0.5);
  await d.zoom(p.locator('[data-tour="save-draft"]'), d.w("c9", "לשמור") - 0.3, 1.3, 0.6); await d.tap(p.locator('[data-tour="save-draft"]'), d.w("c9", "כטיוטה") + 0.2, { noclick: true }); await d.zoom(null, d.line("c8").t - 0.3, 1, 0.5);
  await d.tap(p.locator('[data-tour="publish"]'), d.w("c8", "תצוגה") + 0.4, { anim: 0.45 }); await d.scroll(420, d.w("c8", "תבדקי"), 1.2, "dialog .modal-body, dialog [class*=body]").catch((e) => console.log("preview scroll", e.message.slice(0, 80)));
  const pub = p.getByRole("button", { name: /פרסום האירוע/ }); await d.tap(pub, d.w("c8", "תפרסמי") + 0.35, { noclick: true }); await pub.click(); await p.waitForURL(/events\/[0-9a-f-]{36}/).catch(async (e) => { await p.screenshot({ path: "dbg.png" }); console.log("URL", p.url(), (await p.locator("[role=alert]").allTextContents()).join("/")); throw e; }); await p.waitForTimeout(1200); await d.settle(); await d.snap(d.w("c8", "תפרסמי") + 0.6, { fade: 0.3 });
  st.id = p.url().match(/events\/([0-9a-f-]{36})/)[1]; fs.writeFileSync(stateF, JSON.stringify(st)); d.save(); await p.context().close();
}
if (run("share")) {
  for (const r of await R.api(`/api/admin/events/${st.id}/registrations`, "GET")) await R.api(`/api/admin/events/${st.id}/registrations/${r.id}`, "DELETE");
  const p = await R.phone(true, "noon"), d = new Director(p, "share"); await p.goto(`${SITE}/admin/events/${st.id}?published=1`); await p.waitForTimeout(1300); await d.settle(); await d.snap(d.scene.start);
  await whatsapp(d, R, p.getByRole("link", { name: /להזמין בוואטסאפ/ }), "חברות של קורל", d.w("s1", "תשלחי") + 0.4, d.w("s1", "ולקבוצות") + 0.1);
  const q = await R.phone(false, "noon"); d.p = q; await q.goto(`${SITE}/events/${st.id}`); await q.waitForTimeout(900); await d.settle(); await d.snap(d.line("s2").t - 0.2, { fade: 0.3 }); await d.scroll(150, d.w("s2", "הפרטים") - 0.3, 0.9); const bar = q.locator(".mobile-register-bar a.k-btn-rose, .mobile-register-bar a[href='#registration']").first(); await d.zoom(bar, d.w("s2", "כפתור") - 0.2, 1.1, 0.6); await d.tap(bar, d.w("s2", "באות") + 0.15, { noclick: true }); await d.zoom(null, d.w("s2", "באות") + 0.45, 1, 0.4);
  await d.scroll(q.locator("#registration"), d.line("s3").t - 0.35, 0.5); await d.type(q.locator('input[name="name"]'), "נועה לוי", d.w("s3", "ממלאת") - 0.1, d.w("s3", "הפרטים") + 0.05); await d.type(q.locator('input[name="phone"]'), "050-0000099", d.w("s3", "הפרטים") + 0.15, d.w("s3", "הפרטים") + 0.7);
  const send = q.locator(".registration-box form button[type=submit], .registration-box form > button").last(); await d.tap(send, d.w("s3", "והבקשה") + 0.1, { noclick: true }); await send.click(); await q.locator(".registration-success").waitFor(); await d.settle(); await d.snap(d.w("s3", "והבקשה") + 0.25, { fade: 0.3 }); d.save(); await p.context().close(); await q.context().close();
}
if (run("approve")) {
  const p = await R.phone(true, "golden"), d = new Director(p, "approve"); await p.goto(SITE + "/admin"); await warm(p); await d.settle(); await d.snap(d.scene.start);
  const row = p.locator(".inbox li").filter({ hasText: "נועה לוי" }), ok = row.getByRole("button"); await d.scroll(p.locator('[data-tour="pending"]'), d.w("a1", "מופיעה") - 0.5, 1.0); await d.zoom(row, d.w("a1", "הראשי") - 0.1, 1.2, 0.6); await d.tap(ok, d.w("a1", "״אישור") + 0.25, { noclick: true }); await ok.click(); const wa = row.getByRole("link", { name: /שליחת אישור/ }); await wa.waitFor(); await p.waitForTimeout(700); await d.settle(); await d.snap(d.w("a1", "״אישור") + 0.45, { fade: 0.25 });
  await d.tap(wa, d.w("a2", "תשלחי") + 0.5, { noclick: true }); d.taps.pop(); d.zooms.push({ t: d.w("a2", "תשלחי") + 0.55, s: 1, x: 0, y: 0, d: 0.35 }); await whatsapp(d, R, wa, "נועה לוי", d.w("a2", "אישור") + 0.35, d.w("a2", "שליחה") + 0.25);
  await p.evaluate(() => document.addEventListener("click", (e) => { if (e.target.closest("a[target=_blank]")) e.preventDefault(); }, true)); await wa.click(); await p.waitForTimeout(400); await d.settle(); await d.snap(d.line("a3").t + 0.6, { fade: 0.3 }); await d.zoom(row, d.w("a3", "ככה") - 0.2, 1.2, 0.7); d.save(); await p.context().close();
}
if (run("door")) {
  const ev = await R.api(`/api/admin/events/${st.id}`, "GET"); const rows = await R.api(`/api/admin/events/${st.id}/registrations`, "GET"); const noa = rows.find((r) => r.name === "נועה לוי"); if (noa.checked_in_at) await R.api("/api/admin/checkin", "POST", { token: noa.ticket_token, checked_in: false });
  const tonight = new Date(); tonight.setUTCHours(18, 0, 0, 0); /* 20:00 in Jerusalem, winter */ await R.api(`/api/admin/events/${st.id}`, "PATCH", { ...ev, starts_at: tonight.toISOString() });
  const q = await R.phone(false, "evening"), d = new Director(q, "door"); await d.go(`${SITE}/tickets/${noa.ticket_token}`, d.scene.start, 0); await d.scroll(150, d.w("q1", "הכרטיס") - 0.3, 0.9); await q.evaluate(() => scrollTo(0, 150)); await q.screenshot({ path: "mock/ticket.jpg", type: "jpeg", quality: 92 });
  const cam = await R.mock("cam.html", "19:30"); await cam.evaluate(() => { document.querySelector(".ph").style.backgroundImage = "url(ticket.jpg)"; }); await cam.waitForTimeout(400); d.p = cam; await d.snap(d.w("q2", "תסרקי") - 0.1, { fade: 0.3 }); const N = 14, a = d.w("q2", "הקוד"); for (let i = 1; i <= N; i++) { await cam.evaluate((k) => { const f = document.querySelector(".fr"), e = 1 - (1 - k) ** 3; f.style.transform = `translateY(${14 * e}px) scale(${1.3 - 0.35 * e})`; document.querySelector(".pill").style.opacity = Math.max(0, (k - 0.6) / 0.4); }, i / N); await d.snap(a + i / 30); }
  await d.tap(cam.locator(".pill"), d.w("q2", "הטלפון,") + 0.1, { noclick: true });
  const p = await R.phone(true, "evening"); d.p = p; await p.goto(`${SITE}/checkin/${noa.ticket_token}`); await p.waitForTimeout(800); await d.settle(); await d.snap(d.w("q2", "הטלפון,") + 0.25, { fade: 0.25 }); const go = p.getByRole("button", { name: /אישור כניסה/ }); await d.tap(go, d.w("q2", "כניסה") + 0.1, { noclick: true }); await go.click(); await p.getByText("נכנסה").first().waitFor(); await p.waitForTimeout(500); await d.settle(); await d.snap(d.w("q2", "כניסה") + 0.28, { fade: 0.25 });
  stamp(noa.id); await p.reload(); await p.waitForTimeout(800); await d.settle(); await d.snap(d.w("q3", "כבר") - 0.1, { fade: 0.3 }); d.save(); await R.api(`/api/admin/events/${st.id}`, "PATCH", { ...ev }); await p.context().close(); await q.context().close();
}
await R.b.close();
