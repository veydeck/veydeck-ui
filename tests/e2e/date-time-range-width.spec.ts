import { expect, test } from "@playwright/test";

for (const app of [
  { name: "vue", url: "http://127.0.0.1:4173" },
  { name: "react", url: "http://127.0.0.1:4174" },
]) {
  test(`${app.name} 时间范围按钮随内容收缩并适配容器`, async ({
    page,
  }, testInfo) => {
    await page.goto(app.url);
    await page.evaluate(() => document.fonts.ready);
    const picker = page.locator('[data-ui="qa-date-time-range"]');
    const trigger = picker.locator(".range-trigger");
    const container = page.locator("#component-date-time-range-picker");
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
}
