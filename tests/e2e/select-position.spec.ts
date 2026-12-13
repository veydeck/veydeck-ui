import { apps } from "./site";
import { expect, test } from "@playwright/test";

for (const app of apps) {
  test(`${app.name} Select 在视口边缘向上展开`, async ({ page }) => {
    const viewport = { width: 1440, height: 900 };
    await page.setViewportSize(viewport);
    await page.goto(app.url);
    const demo = page.locator('[data-ui="qa-select"]');
    await demo.evaluate((element) =>
      element.scrollIntoView({ block: "end", inline: "nearest" }),
    );
    await demo.getByRole("combobox").click();
    const listbox = page.getByRole("listbox");
    await expect(listbox).toHaveAttribute("data-placement", "top");
    const box = await listbox.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(8);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width - 8);
    expect(box!.y).toBeGreaterThanOrEqual(8);
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height - 8);
  });
}
