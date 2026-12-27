// login -> dashboard -> new event -> share -> guest signs up -> approve -> door, one continuous story
import fs from "node:fs"; import { rig, SITE, password, whatsapp, Director, day } from "./rig.mjs";
const only = process.argv[2]?.split(","); const run = (id) => !only || only.includes(id);
const R = await rig(); const stateF = "story.json"; const st = fs.existsSync(stateF) ? JSON.parse(fs.readFileSync(stateF)) : {};
const btn = (p, n, exact = false) => p.getByRole("button", { name: n, exact }), txt = (p, t) => p.getByText(t, { exact: false });
if (run("login")) {
  const p = await R.phone(false), d = new Director(p, "login"); await d.go(SITE, d.scene.start, 0);
  const end = await p.evaluate(() => document.body.scrollHeight); await d.scroll(end, d.w("l1", "גוללים") - 0.1, 1.5);
  const link = p.getByRole("link", { name: "כניסת מנהלת" }); await d.zoom(link, d.w("l1", "ולוחצים") - 0.1, 1.35); await d.tap(link, d.w("l1", "מנהלת.") + 0.25, { noclick: true });
  await p.goto(SITE + "/admin/login"); await p.waitForTimeout(700); await d.settle(); d.zooms.push({ t: d.w("l1", "מנהלת.") + 0.45, s: 1, x: 0, y: 0, d: 0.35 }); await d.snap(d.w("l1", "מנהלת.") + 0.5, { fade: 0.3 });
  const f = p.locator('input[name="password"]'); await d.type(f, password.slice(0, 11), d.w("l2", "מקלידים") + 0.2, d.w("l2", "וזהו") - 0.1); await f.fill(password);
  await d.tap(p.locator("form button.gold-button"), d.w("l2", "וזהו") + 0.4, { nav: true, wait: 1500 }); d.save(); await p.context().close();
}
if (run("dash")) {
  const p = await R.phone(true), d = new Director(p, "dash"); await d.go(SITE + "/admin", d.scene.start, 0);
  await d.scroll(330, d.w("d1", "הערבים"), 1.0); const card = p.locator(".admin-events > *, [class*=event-card]").filter({ hasText: "ערב העצמה" }).last();
  await d.scroll(p.getByText("ערב העצמה נשית").first(), d.w("d1", "וכמה") - 0.5, 0.8).catch((e) => console.log(e.message)); await d.zoom(p.getByText("ערב העצמה נשית").first(), d.w("d1", "וכמה"), 1.3);
  await d.zoom(null, d.line("d2").t - 0.35, 1, 0.6); await d.scroll(0, d.line("d2").t - 0.2, 0.8); await d.zoom(p.locator('[data-tour="pending"]'), d.w("d2", "מחכה"), 1.22); await d.zoom(null, d.scene.end - 0.7, 1, 0.6); d.save(); await p.context().close();
}
const START = new Date(Date.now() + 25 * day).toISOString().slice(0, 10) + "T20:00";
if (run("create")) {
  const p = await R.phone(true), d = new Director(p, "create"); await d.go(SITE + "/admin", d.scene.start, 0);
  await d.tap(p.locator('[data-tour="create-event"]').first(), d.w("c1", "יצירת") + 0.5, { nav: true, wait: 1100 }); await d.zoom(p.locator('[data-tour="wizard-steps"]'), d.w("c1", "שלושה") - 0.2, 1.18); await d.zoom(null, d.line("c2").t - 0.2);
  // the phone's own gallery, then the picture is in place
  await d.tap(p.locator('[data-tour="image"]'), d.w("c2", "תמונה") - 0.1, { noclick: true }); const g = await R.mock("gallery.html"), app = d.p; d.p = g; await d.snap(d.w("c2", "תמונה") + 0.1, { fade: 0.2 }); await d.tap(g.locator("#hero-challah-portrait"), d.w("c2", "מהטלפון") + 0.15, { noclick: true }); d.p = app;
  await p.locator("input[type=file]").first().setInputFiles("mock/g/hero-challah-portrait.webp"); await p.waitForTimeout(1800); await d.settle(); await d.snap(d.w("c2", "מהטלפון") + 0.35, { fade: 0.25 });
  const flyer = p.locator("label").filter({ hasText: "פלייר" }).last(); await d.scroll(flyer, d.w("c2", "טקסט") - 0.5, 0.6); await d.zoom(flyer, d.w("c2", "מסמנים") - 0.3, 1.25, 0.6); await d.tap(flyer, d.w("c2", "פלייר") + 0.2, { noclick: true }); await d.zoom(null, d.line("c3").t - 0.4, 1, 0.5);
  const T = p.locator('[data-tour="title"] input').first(); await d.scroll(T, d.line("c3").t - 0.3, 0.5); await d.type(T, "הפרשת חלה ביחד", d.w("c3", "שם") - 0.2, d.w("c3", "משפט") - 0.05);
  const sub = p.locator('[data-tour="title"] input').nth(1); await d.type((await sub.count()) ? sub : p.getByLabel(/משפט קצר/), "בצק, ברכה ושולחן מלא נשים.", d.w("c3", "קצר") - 0.1, d.w("c3", "ובוחרים") - 0.1);
  const kind = p.locator('[data-tour="kind"] .quick-chips button').filter({ hasText: "הפרשת חלה" }); await d.scroll(p.locator('[data-tour="kind"]'), d.w("c3", "ובוחרים"), 0.4); await d.tap(kind, d.w("c3", "הסוג") + 0.2, { anim: 0.25 });
  await d.tap(p.locator('[data-tour="next"]'), d.line("c4").t - 0.2, { wait: 250, fade: 0.25 });
  await p.locator('[data-tour="date"] input').fill(START); await d.tap(p.locator('[data-tour="date"] input'), d.w("c4", "תאריך") - 0.05, { noclick: true }); await d.settle(); await d.snap(d.w("c4", "ושעה") + 0.1, { fade: 0.2 }); await d.zoom(p.locator('[data-tour="date"]'), d.w("c4", "תאריך") - 0.2, 1.2, 0.6);
  await d.zoom(null, d.w("c4", "וכותבים") - 0.1, 1, 0.5); await d.type(p.locator('[data-tour="place"] input').first(), "אולם הגפן, ירושלים", d.w("c4", "וכותבים") + 0.3, d.w("c4", "המקום") + 0.5);
  await d.type(p.locator('[data-tour="place"] input').nth(1), "הגפן 12, ירושלים", d.w("c5", "כתובת") - 0.1, d.w("c5", "לנווט"));
  const desc = p.locator('[data-tour="description"] textarea'); await d.scroll(p.locator('[data-tour="description"]'), d.w("c5", "אליה") - 0.1, 0.4); await desc.fill("לשות, קולעות ומברכות יחד. כל אחת חוזרת הביתה עם חלה משלה."); await d.settle(); await d.snap(d.w("c5", "בלחיצה") + 0.1, { fade: 0.25 });
  await d.tap(p.locator('[data-tour="next"]'), d.line("c6").t - 0.15, { wait: 250, fade: 0.25 });
  await d.type(p.locator('[data-tour="price"] input'), "40", d.w("c6", "עלות") + 0.1, d.w("c6", "עלות") + 0.5); await d.tap(p.locator('[data-tour="capacity"] .quick-chips button').filter({ hasText: "30" }), d.w("c6", "מקומות") + 0.35, { anim: 0.25 }); await d.tap(p.locator('[data-tour="capacity"] .quick-chips button').filter({ hasText: "ללא" }), d.w("c6", "להגביל") + 0.1, { noclick: true });
  await d.scroll(p.locator('[data-tour="qr"]'), d.line("c7").t - 0.2, 0.6); await d.zoom(p.locator('[data-tour="qr"]'), d.w("c7", "כרטיסים"), 1.15, 0.6); await d.tap(p.locator('[data-tour="qr"] input'), d.w("c7", "מדליקים") + 0.3, { anim: 0.35 }); await d.zoom(null, d.line("c9").t - 0.3, 1, 0.5);
  await d.zoom(p.locator('[data-tour="save-draft"]'), d.w("c9", "שומרים") - 0.3, 1.3, 0.6); await d.tap(p.locator('[data-tour="save-draft"]'), d.w("c9", "כטיוטה") + 0.2, { noclick: true }); await d.zoom(null, d.line("c8").t - 0.3, 1, 0.5);
  await d.tap(p.locator('[data-tour="publish"]'), d.w("c8", "תצוגה") + 0.4, { anim: 0.45 }); await d.scroll(420, d.w("c8", "רואים"), 1.2, "dialog .modal-body, dialog [class*=body]").catch((e) => console.log("preview scroll", e.message.slice(0, 80)));
  const pub = p.getByRole("button", { name: /פרסום האירוע/ }); await d.tap(pub, d.w("c8", "מפרסמים") + 0.35, { noclick: true }); await pub.click(); await p.waitForURL(/events\/[0-9a-f-]{36}/).catch(async (e) => { await p.screenshot({ path: "dbg.png" }); console.log("URL", p.url(), (await p.locator("[role=alert]").allTextContents()).join("/")); throw e; }); await p.waitForTimeout(1200); await d.settle(); await d.snap(d.w("c8", "מפרסמים") + 0.6, { fade: 0.3 });
  st.id = p.url().match(/events\/([0-9a-f-]{36})/)[1]; fs.writeFileSync(stateF, JSON.stringify(st)); d.save(); await p.context().close();
}
if (run("share")) {
  for (const r of await R.api(`/api/admin/events/${st.id}/registrations`, "GET")) await R.api(`/api/admin/events/${st.id}/registrations/${r.id}`, "DELETE");
  const p = await R.phone(true), d = new Director(p, "share"); await p.goto(`${SITE}/admin/events/${st.id}?published=1`); await p.waitForTimeout(1300); await d.settle(); await d.snap(d.scene.start);
  await whatsapp(d, R, p.getByRole("link", { name: /להזמין בוואטסאפ/ }), "חברות של קורל", d.w("s1", "שולחים") + 0.4, d.w("s1", "ולקבוצות") + 0.1);
  const q = await R.phone(false); d.p = q; await q.goto(`${SITE}/events/${st.id}`); await q.waitForTimeout(900); await d.settle(); await d.snap(d.line("s2").t - 0.2, { fade: 0.3 }); await d.scroll(150, d.w("s2", "הפרטים") - 0.3, 0.9); const bar = q.locator(".mobile-register-bar a.k-btn-rose, .mobile-register-bar a[href='#registration']").first(); await d.zoom(bar, d.w("s2", "כפתור") - 0.2, 1.25, 0.6); await d.tap(bar, d.w("s2", "באה") + 0.15, { noclick: true }); await d.zoom(null, d.w("s2", "באה") + 0.45, 1, 0.4);
  await d.scroll(q.locator("#registration"), d.line("s3").t - 0.35, 0.5); await d.type(q.locator('input[name="name"]'), "נועה לוי", d.w("s3", "כותבות") - 0.1, d.w("s3", "שם") + 0.35); await d.type(q.locator('input[name="phone"]'), "050-0000099", d.w("s3", "וטלפון") - 0.1, d.w("s3", "וטלפון") + 0.55);
  const send = q.locator(".registration-box form button[type=submit], .registration-box form > button").last(); await d.tap(send, d.w("s3", "והבקשה") + 0.1, { noclick: true }); await send.click(); await q.locator(".registration-success").waitFor(); await d.settle(); await d.snap(d.w("s3", "והבקשה") + 0.25, { fade: 0.3 }); d.save(); await p.context().close(); await q.context().close();
}
if (run("approve")) {
  const p = await R.phone(true), d = new Director(p, "approve"); await d.go(SITE + "/admin", d.scene.start, 0);
  const card = p.getByText("הפרשת חלה ביחד").first(); await d.scroll(card, d.w("a1", "מחכה") - 0.6, 0.8); await d.tap(card, d.w("a1", "הערב,") - 0.05, { nav: true, wait: 1100 });
  const ok = p.locator('[data-tour="approve"]').first(); await d.scroll(p.locator(".attendee-card").first(), d.w("a1", "הערב,") + 0.35, 0.6); await d.zoom(ok, d.w("a1", "ולוחצים") - 0.1, 1.25, 0.5); await d.tap(ok, d.w("a1", "אישור.") + 0.2, { noclick: true }); await ok.click(); await p.waitForTimeout(900); await d.settle(); await d.snap(d.w("a1", "אישור.") + 0.4, { fade: 0.25 });
  await d.zoom(null, d.line("a2").t - 0.1, 1, 0.5); const wa = p.locator('[data-tour="whatsapp"]').first(); await d.zoom(wa, d.w("a2", "שולחים") - 0.3, 1.3, 0.5); d.zooms.push({ t: d.w("a2", "בוואטסאפ") + 0.2, s: 1, x: 0, y: 0, d: 0.35 }); await whatsapp(d, R, wa, "נועה לוי", d.w("a2", "אישור") + 0.35, d.w("a2", "שליחה") + 0.25);
  await p.evaluate(() => document.addEventListener("click", (e) => { if (e.target.closest("a[target=_blank]")) e.preventDefault(); }, true)); await wa.click(); await p.waitForTimeout(400); await d.settle(); await d.snap(d.line("a3").t + 0.9, { fade: 0.3 }); d.save(); await p.context().close();
}
if (run("door")) {
  const ev = await R.api(`/api/admin/events/${st.id}`, "GET"); const rows = await R.api(`/api/admin/events/${st.id}/registrations`, "GET"); const noa = rows.find((r) => r.name === "נועה לוי"); if (noa.checked_in_at) await R.api("/api/admin/checkin", "POST", { token: noa.ticket_token, checked_in: false });
  const tonight = new Date(); tonight.setHours(20, 0, 0, 0); await R.api(`/api/admin/events/${st.id}`, "PATCH", { ...ev, starts_at: tonight.toISOString() });
  const q = await R.phone(false), d = new Director(q, "door"); await d.go(`${SITE}/tickets/${noa.ticket_token}`, d.scene.start, 0); await d.scroll(150, d.w("q1", "הכרטיס") - 0.3, 0.9); await q.evaluate(() => scrollTo(0, 150)); await q.screenshot({ path: "mock/ticket.jpg", type: "jpeg", quality: 92 });
  const cam = await R.mock("cam.html"); await cam.evaluate(() => { document.querySelector(".ph").style.backgroundImage = "url(ticket.jpg)"; }); await cam.waitForTimeout(400); d.p = cam; await d.snap(d.w("q2", "סורקים") - 0.1, { fade: 0.3 }); const N = 14, a = d.w("q2", "הקוד"); for (let i = 1; i <= N; i++) { await cam.evaluate((k) => { const f = document.querySelector(".fr"), e = 1 - (1 - k) ** 3; f.style.transform = `translateY(${14 * e}px) scale(${1.3 - 0.35 * e})`; document.querySelector(".pill").style.opacity = Math.max(0, (k - 0.6) / 0.4); }, i / N); await d.snap(a + i / 30); }
  await d.tap(cam.locator(".pill"), d.w("q2", "הטלפון,") + 0.1, { noclick: true });
  const p = await R.phone(true); d.p = p; await p.goto(`${SITE}/checkin/${noa.ticket_token}`); await p.waitForTimeout(800); await d.settle(); await d.snap(d.w("q2", "הטלפון,") + 0.25, { fade: 0.25 }); const go = p.getByRole("button", { name: /אישור כניסה/ }); await d.tap(go, d.w("q2", "כניסה.") + 0.1, { noclick: true }); await go.click(); await p.getByText("נכנסה").first().waitFor(); await p.waitForTimeout(500); await d.settle(); await d.snap(d.w("q2", "כניסה.") + 0.28, { fade: 0.25 });
  await p.reload(); await p.waitForTimeout(800); await d.settle(); await d.snap(d.w("q3", "כבר") - 0.1, { fade: 0.3 }); d.save(); await R.api(`/api/admin/events/${st.id}`, "PATCH", { ...ev }); await p.context().close(); await q.context().close();
}
await R.b.close();
