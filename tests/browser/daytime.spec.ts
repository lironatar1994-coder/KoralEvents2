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
  const seen = new Set<string>();
  for (let i = 0; i < dayTimes.length; i++) {
    const id = (await app.getAttribute("data-time"))!;
    const day = dayTimes.find((t) => t.id === id)!;
    seen.add(id);
    await expect(page.locator("h1")).toHaveText(`${day.hello}, קורל.`);
    await expect(page.locator(".sky-view img")).toHaveAttribute(
      "src",
      new RegExp(`/brand/day/${id}\\.webp$`),
    );
    const { violations } = await new AxeBuilder({ page })
      .exclude("nextjs-portal")
      .analyze();
    expect(violations.map((v) => `${id} ${v.id} ${v.nodes[0].target}`)).toEqual(
      [],
    );
    await page.locator(".sky-time").click();
  }
  expect(seen.size).toBe(dayTimes.length);
});
