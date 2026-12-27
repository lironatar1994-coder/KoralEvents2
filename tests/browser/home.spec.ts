import { test, expect } from "@playwright/test";

/* Needs the demo data (npm run seed:demo): coming events and past ones. */
test("home shows the coming events and the past ones; a past event takes no sign-ups", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#registration input[name=name]")).toBeVisible();
  const next = `/events/${await page.locator(".k-invite").getAttribute("data-event")}`;
  const posters = await page
    .locator(".k-fan-panel")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  const past = await page
    .locator("#past .k-print")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  expect(posters.length).toBeGreaterThan(0);
  expect(past.length).toBeGreaterThan(0);
  // Every event appears once: as the next one, a poster, or a past picture.
  const all = [next, ...posters, ...past];
  expect(new Set(all).size).toBe(all.length);

  // The prints sway, so the keyboard is the steady way in; focus stops them.
  await page.locator("#past .k-print").first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(past[0]!));
  await expect(
    page.getByRole("heading", { name: "האירוע הזה כבר היה." }),
  ).toBeVisible();
  await expect(page.locator("input[name=phone]")).toHaveCount(0);

  // On a wide screen the picture stands in a frame, below the menu.
  await page.setViewportSize({ width: 1440, height: 900 });
  const frame = await page.locator(".detail-visual").evaluate((el) => {
    const box = el.getBoundingClientRect();
    return { width: box.width, top: box.top + scrollY };
  });
  expect(frame.width).toBeLessThan(1400);
  expect(frame.top).toBeGreaterThan(60);
});
