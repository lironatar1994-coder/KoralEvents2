import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
import { dayTimeAt, dayTimes } from "../../lib/daytime";

/* Six designs by the hour: the clock picks one, and all of them can be read. */
test("the management app wears the hour, and every design is readable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/admin/login");
  await page.getByLabel("הסיסמה שלך").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "כניסה לניהול" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const app = page.locator(".admin-app");
  await expect(app).toHaveAttribute("data-time", dayTimeAt(new Date()));
  // Half past every opening hour, in Jerusalem. The page follows without a reload.
  const midnight = new Date("2026-12-27T22:00:00Z").getTime();
  await page.clock.install({ time: midnight });
  for (const day of dayTimes) {
    await page.clock.setFixedTime(midnight + (day.from + 0.5) * 3600_000);
    await page.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange")),
    );
    await expect(app).toHaveAttribute("data-time", day.id);
    await expect(page.locator("h1")).toHaveText(`${day.hello}, קורל.`);
    await expect(page.locator(".sky-view img")).toHaveAttribute(
      "src",
      new RegExp(`/brand/day/${day.id}\\.webp$`),
    );
    const { violations } = await new AxeBuilder({ page })
      .exclude("nextjs-portal")
      .analyze();
    expect(
      violations.map((v) => `${day.id} ${v.id} ${v.nodes[0].target}`),
    ).toEqual([]);
  }
});
