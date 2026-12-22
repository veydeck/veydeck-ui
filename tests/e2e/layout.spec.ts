import { expect, test } from "@playwright/test";
import { apps } from "./site";

for (const app of apps) {
  test(
    app.name + " 侧栏和工具栏在主题切换、滚动和窄屏下保留交互状态",
    async ({ page }) => {
      await page.goto(app.url + "#component-menu");
      const section = page.locator("#component-menu");
      const sidebar = section.locator(".vl-sidebar");
      const toolbar = section.locator(".vl-toolbar");
      const nav = sidebar.locator('[data-ui="qa-menu"]');
      const category = sidebar.locator('[data-ui="qa-categories"]');
      const search = toolbar.getByRole("textbox");
      const settings = sidebar.getByRole("button", {
        name: "列表设置",
      });
      // 宽屏下搜索、筛选与操作共用同一行，筛选框为箭头预留空间。
      const filters = toolbar.locator('[data-slot="filters"]');
      await expect(filters).toBeVisible();
      expect((await filters.boundingBox())!.width).toBeGreaterThanOrEqual(144);
      expect(
        await toolbar.evaluate((el) => {
          const midpoint = el.getBoundingClientRect().top + el.clientHeight / 2;
          return Array.from(el.children).every((child) => {
            const rect = child.getBoundingClientRect();
            return rect.top <= midpoint && midpoint <= rect.bottom;
          });
        }),
      ).toBe(true);
      await expect(category.getByText("全部套件").locator("..")).toContainText(
        "6",
      );
      await nav.getByText("本地套件").click();
      await expect(category.getByText("网站").locator("..")).toContainText("0");
      await category.getByText("工具").click();
      await search.fill("HTTP");
      await expect(section.locator(".layout-demo-result")).toHaveCount(1);
      for (const theme of ["light", "dark"]) {
        if (theme === "dark")
          await page.locator(".playground-header").getByRole("button").click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await expect(search).toHaveValue("HTTP");
        await expect(nav.locator("[aria-current]")).toHaveText("本地套件");
        await expect(category.locator("[aria-current]")).toContainText("工具");
        const buttons = nav.getByRole("button");
        await buttons.first().focus();
        await page.keyboard.press("End");
        await expect(buttons.nth(1)).toBeFocused();
        await expect(buttons.nth(1)).toHaveCSS("outline-style", "solid");
      }
      await page.setViewportSize({ width: 390, height: 760 });
      await settings.scrollIntoViewIfNeeded();
      const body = sidebar.locator(".vl-sidebar-body");
      const top = (await settings.boundingBox())!.y;
      expect(
        await body.evaluate((el) => {
          el.scrollTop = el.scrollHeight;
          return el.scrollTop;
        }),
      ).toBeGreaterThan(0);
      expect((await settings.boundingBox())!.y).toBeCloseTo(top);
      const row = section.locator(".layout-demo-result");
      const before = (await row.boundingBox())!.height;
      await settings.click();
      const dialog = page.getByRole("dialog", { name: "列表设置" });
      await dialog.getByRole("switch", { name: "紧凑行距" }).click();
      await page.keyboard.press("Escape");
      await expect(settings).toBeFocused();
      await expect
        .poll(async () => (await row.boundingBox())!.height)
        .toBeLessThan(before);
      await expect(search).toHaveValue("HTTP");
      expect(
        await toolbar.evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      expect(
        await toolbar.evaluate(
          (el) =>
            el.querySelector('[data-slot="search"]')!.getBoundingClientRect()
              .bottom <=
            el.querySelector('[data-slot="filters"]')!.getBoundingClientRect()
              .top,
        ),
      ).toBe(true);
    },
  );
}
