import { apps } from "./site";
import { expect, test, type Page } from "@playwright/test";

async function waitForFonts(page: Page) {
  await page.evaluate(() => document.fonts.ready);
}

for (const app of apps) {
  for (const theme of ["light", "dark"] as const)
    test(`${app.name} ${theme} 高风险组件视觉基线`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.addInitScript(
        (value) => localStorage.setItem("veydeck-ui:theme", value),
        theme,
      );
      await page.goto(app.url);
      await waitForFonts(page);
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const prefix = theme === "dark" ? app.name : `${app.name}-light`;
      const select = page.locator('[data-ui="qa-select"]');
      await select.scrollIntoViewIfNeeded();
      await select.getByRole("combobox").click();
      await waitForFonts(page);
      await expect(page.getByRole("listbox")).toHaveScreenshot(
        `${prefix}-select.png`,
      );
      await page.keyboard.press("Escape");

      const action = page.locator('[data-ui="qa-action-menu"]');
      await action.scrollIntoViewIfNeeded();
      await action.getByRole("button").click();
      await waitForFonts(page);
      await expect(page.getByRole("menu")).toHaveScreenshot(
        `${prefix}-action-menu.png`,
      );
      await page.keyboard.press("Escape");

      const tooltip = page.locator('[data-ui="qa-tooltip"]');
      await tooltip.scrollIntoViewIfNeeded();
      await tooltip.getByRole("button").hover();
      await waitForFonts(page);
      await expect(page.getByRole("tooltip")).toHaveScreenshot(
        `${prefix}-tooltip.png`,
      );

      await page.getByRole("button", { name: "打开对话框 (Dialog)" }).click();
      await waitForFonts(page);
      await expect(
        page.getByRole("dialog", { name: "安全审计详情" }),
      ).toHaveScreenshot(`${prefix}-dialog.png`);
      await page.keyboard.press("Escape");

      await page.getByRole("button", { name: "打开右侧抽屉 (Drawer)" }).click();
      await waitForFonts(page);
      await expect(
        page.getByRole("dialog", { name: "集群高级策略配置" }),
      ).toHaveScreenshot(`${prefix}-drawer.png`);
      await page.keyboard.press("Escape");

      const formError = page
        .getByText("示例错误：请输入合法的节点地址")
        .locator("../..");
      await formError.scrollIntoViewIfNeeded();
      await expect(formError).toHaveScreenshot(`${prefix}-form-error.png`);

      const datePicker = page.locator('[data-ui="qa-date-time-range"]');
      await datePicker.scrollIntoViewIfNeeded();
      await datePicker.getByRole("button").first().click();
      await waitForFonts(page);
      await expect(datePicker).toHaveScreenshot(
        `${prefix}-date-time-range.png`,
      );
      await page.keyboard.press("Escape");

      const table = page.locator('[data-ui="qa-table"]');
      await table.scrollIntoViewIfNeeded();
      await expect(table).toHaveScreenshot(`${prefix}-table.png`);

      await page.getByRole("button", { name: "触发成功通知" }).click();
      await waitForFonts(page);
      const toast = page.getByRole("status").filter({ hasText: "成功通知" });
      await expect(toast).toHaveScreenshot(`${prefix}-toast.png`);
      await toast.getByRole("button").click();
      await expect(toast).toHaveCount(0);
    });
}
