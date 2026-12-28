import { test, expect } from "@playwright/test";
import { guideChapters } from "../../lib/guide";

test.beforeAll(() => {
  if (!process.env.DATABASE_PATH?.endsWith("demo.sqlite"))
    throw Error("Browser tests must run against local demo.sqlite.");
});

/*
 * Regression: the approval message of a guest who was already approved when
 * the page loaded used to carry "/events/…" with no domain, a dead link.
 */
test("links in the approval message carry the public address on a fresh load", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/admin/login");
  await page.getByLabel("הסיסמה שלך").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "כניסה לניהול" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const origin = process.env.APP_ORIGIN!;
  const headers = { Origin: origin };
  const { id } = await (
    await page.request.post("/api/admin/events", {
      headers,
      data: {
        title: "בדיקת קישורים",
        starts_at: new Date(Date.now() + 86400000 * 30).toISOString(),
        location: "אולם בדיקה",
        price: 0,
        capacity: null,
        image: "",
        image_mode: "cover",
        state: "draft",
        category: "בדיקה",
        qr_enabled: true,
      },
    })
  ).json();
  const endpoint = `/api/admin/events/${id}`;
  await page.request.post(`${endpoint}/registrations`, {
    headers,
    data: { name: "אורחת מאושרת", phone: "0509999921", guests: 1 },
  });
  const [row] = await (
    await page.request.get(`${endpoint}/registrations`)
  ).json();
  await page.request.patch(`${endpoint}/registrations/${row.id}`, {
    headers,
    data: { ...row, status: "approved" },
  });
  problems.length = 0;
  await page.goto(`/admin/events/${id}`, { waitUntil: "networkidle" });
  const href = await page
    .getByRole("link", { name: "שליחת אישור בוואטסאפ" })
    .getAttribute("href");
  const text = new URL(href!).searchParams.get("text");
  expect(text).toContain(`${origin}/events/${id}`);
  expect(text).toContain(`${origin}/tickets/${row.ticket_token}`);
  expect(problems).toEqual([]);
  const event = await (await page.request.get(endpoint)).json();
  await page.request.patch(endpoint, {
    headers,
    data: { ...event, state: "archived" },
  });
});

/*
 * Regression: two quick taps on different rows overlap. A late answer to the
 * first one used to redraw old rows, and the next edit saved the old payment
 * mark back over the new one.
 */
test("a slow answer never redraws rows as they were before a newer tap", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("הסיסמה שלך").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "כניסה לניהול" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const headers = { Origin: process.env.APP_ORIGIN! };
  const { id } = await (
    await page.request.post("/api/admin/events", {
      headers,
      data: {
        title: "בדיקת לחיצות מהירות",
        starts_at: new Date(Date.now() + 86400000 * 30).toISOString(),
        location: "אולם בדיקה",
        price: 50,
        capacity: null,
        image: "",
        image_mode: "cover",
        state: "draft",
        category: "בדיקה",
      },
    })
  ).json();
  const endpoint = `/api/admin/events/${id}`;
  for (const [name, phone] of [
    ["ראשונה בתור", "0509999931"],
    ["שנייה בתור", "0509999932"],
  ])
    await page.request.post(`${endpoint}/registrations`, {
      headers,
      data: { name, phone, guests: 1 },
    });
  for (const row of await (
    await page.request.get(`${endpoint}/registrations`)
  ).json())
    await page.request.patch(`${endpoint}/registrations/${row.id}`, {
      headers,
      data: { ...row, status: "approved" },
    });
  await page.goto(`/admin/events/${id}`, { waitUntil: "networkidle" });
  // Hold back only the first refresh, with the rows as they were then.
  let first = true;
  await page.route(`**${endpoint}/registrations`, async (route) => {
    const response = await route.fetch();
    if (first) {
      first = false;
      await new Promise((r) => setTimeout(r, 1500));
    }
    await route.fulfill({ response });
  });
  const mark = (name: string) =>
    page.getByRole("button", { name: `${name}: שילמה?` }).click();
  await mark("ראשונה בתור");
  await expect.poll(() => first).toBe(false);
  await mark("שנייה בתור");
  await page.waitForTimeout(2000);
  await expect(page.locator(".payment-toggle.is-paid")).toHaveCount(2);
  const event = await (await page.request.get(endpoint)).json();
  await page.request.patch(endpoint, {
    headers,
    data: { ...event, state: "archived" },
  });
});

test("the guide film plays right on the main screen and can be hidden", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/admin/login");
  await page.getByLabel("הסיסמה שלך").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "כניסה לניהול" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.getByRole("button", { name: /לצפייה בסרטון/ }).click();
  const film = page.locator(".film video");
  await expect
    .poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.3);
  await expect(page).toHaveURL(/\/admin$/);
  const list = guideChapters.find((c) => c.id === "list")!;
  await page.getByRole("button", { name: list.title }).click();
  await expect
    .poll(() => film.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(list.at);
  await page.getByRole("button", { name: "סגירת הסרטון" }).click();
  expect(await film.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.getByRole("button", { name: /הסתרת הסרטון/ }).click();
  await expect(page.locator(".film")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".dash-head")).toBeVisible();
  await expect(page.locator(".film")).toHaveCount(0);
});

/* The main screen answers requests by itself: approve, then send her the word. */
test("a request is approved on the main screen, and a full event says so", async ({
  page,
}) => {
  await page.goto("/admin/login");
  await page.getByLabel("הסיסמה שלך").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "כניסה לניהול" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const origin = process.env.APP_ORIGIN!;
  const headers = { Origin: origin };
  // One seat, tomorrow, so its requests come first in the list.
  const { id } = await (
    await page.request.post("/api/admin/events", {
      headers,
      data: {
        title: "בדיקת אישור מהיר",
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        location: "אולם בדיקה",
        price: 0,
        capacity: 1,
        image: "",
        image_mode: "cover",
        state: "closed",
        category: "בדיקה",
        qr_enabled: false,
      },
    })
  ).json();
  const endpoint = `/api/admin/events/${id}`;
  try {
    for (const [name, phone] of [
      ["ראשונה בתור", "0509999931"],
      ["שנייה בתור", "0509999932"],
    ])
      await page.request.post(`${endpoint}/registrations`, {
        headers,
        data: { name, phone, guests: 1 },
      });
    await page.goto("/admin", { waitUntil: "networkidle" });
    const inbox = page.locator(".inbox");
    const count = Number(await inbox.locator("header strong").innerText());
    await inbox
      .getByRole("button", { name: "אישור השתתפות של ראשונה בתור" })
      .click();
    const send = inbox.getByRole("link", {
      name: "שליחת אישור בוואטסאפ לראשונה בתור",
    });
    await expect(send).toBeVisible();
    const href = new URL((await send.getAttribute("href"))!);
    expect(href.pathname).toBe("/972509999931");
    expect(href.searchParams.get("text")).toContain(`${origin}/events/${id}`);
    await expect(inbox.locator("header strong")).toHaveText(String(count - 1));
    await inbox
      .getByRole("button", { name: "אישור השתתפות של שנייה בתור" })
      .click();
    await expect(inbox.getByRole("alert")).toContainText("האירוע מלא");
    const rows = await (
      await page.request.get(`${endpoint}/registrations`)
    ).json();
    expect(
      Object.fromEntries(
        rows.map((r: { name: string; status: string }) => [r.name, r.status]),
      ),
    ).toEqual({ "ראשונה בתור": "approved", "שנייה בתור": "pending" });
  } finally {
    const event = await (await page.request.get(endpoint)).json();
    await page.request.patch(endpoint, {
      headers,
      data: { ...event, state: "archived" },
    });
  }
});
