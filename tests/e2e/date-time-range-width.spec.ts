import { apps } from "./site";
import { expect, test } from "@playwright/test";

for (const app of apps) {
  test(`${app.name} 时间范围按钮随内容收缩并适配容器`, async ({
    page,
  }, testInfo) => {
    await page.goto(app.url);
    await page.evaluate(() => document.fonts.ready);
    const picker = page.locator('[data-ui="qa-date-time-range"]');
    const trigger = picker.locator(".range-trigger");
    const container = page.locator('[data-ui="qa-range-container"]');
    await picker.scrollIntoViewIfNeeded();

    // 使用实际文字尺寸验证留白，避免依赖具体日期和系统字体。
    const natural = await trigger.evaluate((element) => {
      const style = getComputedStyle(element);
      const text = element.querySelector(".trigger-text")!;
      return {
        width: element.getBoundingClientRect().width,
        contentWidth:
          text.getBoundingClientRect().width +
          parseFloat(style.paddingLeft) +
          parseFloat(style.paddingRight) +
          parseFloat(style.borderLeftWidth) +
          parseFloat(style.borderRightWidth),
      };
    });
    expect(Math.abs(natural.width - natural.contentWidth)).toBeLessThan(2);
    expect(natural.width).toBeLessThan(
      (await container.boundingBox())!.width - 50,
    );

    await container.screenshot({ path: testInfo.outputPath("compact.png") });
    await container.evaluate((element) => (element.style.width = "180px"));
    expect((await trigger.boundingBox())!.width).toBeLessThanOrEqual(180);
    expect(
      await picker.locator(".trigger-text").evaluate((element) => ({
        clipped: element.scrollWidth > element.clientWidth,
        ellipsis: getComputedStyle(element).textOverflow,
      })),
    ).toEqual({ clipped: true, ellipsis: "ellipsis" });

    await container.screenshot({ path: testInfo.outputPath("narrow.png") });
    await container.evaluate((element) => (element.style.width = "450px"));
    await picker.evaluate((element) => (element.style.width = "100%"));
    expect((await trigger.boundingBox())!.width).toBeCloseTo(
      (await container.boundingBox())!.width,
      0,
    );

    await trigger.click();
    await expect(page.locator(".range-panel")).toBeVisible();
    await page.getByRole("button", { name: "清空", exact: true }).click();
    await expect(trigger).toHaveClass(/is-placeholder/);
    await picker.evaluate((element) => element.style.removeProperty("width"));
    expect((await trigger.boundingBox())!.width).toBeLessThan(natural.width);
    await trigger.click();
    await expect(page.locator(".range-panel")).toBeVisible();
    await page.getByRole("button", { name: "取消", exact: true }).click();
    await expect(page.locator(".range-panel")).toBeHidden();
  });
  test(`${app.name} 已打开的时间范围弹层随语言切换`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(app.url);
    const trigger = page.locator(
      '[data-ui="qa-date-time-range"] .range-trigger',
    );
    const pagination = page.locator('[data-ui="qa-pagination"]');
    await expect(pagination).toHaveAccessibleName("分页");
    await trigger.click();
    const panel = page.locator(".range-panel");
    await expect(panel.locator(".week-grid span").first()).toHaveText("周一");
    const activeDate = panel.locator(".is-selected-start");
    const chosenDate = await activeDate.getAttribute("data-date");
    await activeDate.focus();

    const localeSwitch = page.locator(
      '#component-date-time-range-picker [data-ui="qa-locale-switch"]',
    );
    await localeSwitch.dispatchEvent("click");
    await expect(pagination).toHaveAccessibleName("分页");
    await expect(panel.locator(".week-grid span").first()).toHaveText("Sun");
    await expect(
      panel.getByRole("button", { name: "Previous month" }),
    ).toBeVisible();
    await expect(
      panel.getByRole("button", { name: "Last 15 minutes" }),
    ).toBeVisible();
    await expect(panel.locator(`[data-date="${chosenDate}"]`)).toBeFocused();
    await expect(activeDate).toHaveAttribute("data-date", chosenDate!);
    const gridFirst = await panel
      .locator(".day-button")
      .first()
      .getAttribute("data-date");
    expect(new Date(`${gridFirst}T00:00:00Z`).getUTCDay()).toBe(0);

    const confirm = panel.getByRole("button", { name: "Confirm" });
    await confirm.focus();
    await page.keyboard.press("Enter");
    await expect(panel).toBeHidden();
    await expect(trigger).toContainText("05/20/2025");

    await localeSwitch.click();
    await expect(trigger).not.toContainText("05/20/2025");
    await expect(pagination).toHaveAccessibleName("分页");
  });
}
