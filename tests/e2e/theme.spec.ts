import { expect, test } from "@playwright/test";
import { apps } from "./site";

for (const app of apps) {
  test(
    app.name + " 明暗切换保留输入，已打开的对话框同步更新",
    async ({ page }) => {
      await page.emulateMedia({
        reducedMotion: "reduce",
        colorScheme: "light",
      });
      await page.goto(app.url);
      const field = page.locator("#component-input input").first();
      await field.fill("HTTP 204");
      const original = await field.elementHandle();
      const trigger = page.getByRole("button", { name: "打开对话框 (Dialog)" });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "安全审计详情" });
      await expect(dialog).toBeVisible();
      const background = () =>
        dialog.evaluate((el) => getComputedStyle(el).backgroundColor);
      const light = await background();
      expect(light).toMatch(/^rgb\(/);
      // 模态窗口会拦截外部点击，模拟宿主在弹窗打开时更新根主题。
      await page.evaluate(() => {
        document.documentElement.dataset.theme = "dark";
      });
      await expect.poll(background).not.toBe(light);
      expect(await background()).toMatch(/^rgb\(/);
      expect(
        await dialog.evaluate((el) =>
          parseFloat(getComputedStyle(el).animationDuration),
        ),
      ).toBeLessThan(0.001);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await expect(dialog).toHaveCount(0);
      await expect(field).toHaveValue("HTTP 204");
      expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
    },
  );
  test(app.name + " 强制颜色下操作按钮保留键盘焦点轮廓", async ({ page }) => {
    await page.emulateMedia({
      forcedColors: "active",
      reducedMotion: "reduce",
    });
    await page.goto(app.url);
    const button = page.locator("#component-button .vl-button").first();
    await button.focus();
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS("outline-style", "solid");
    await expect(button).toHaveCSS("outline-width", "2px");
  });
}
