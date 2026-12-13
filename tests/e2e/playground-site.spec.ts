import { site } from "./site";
import { expect, test } from "@playwright/test";
import vueVersion from "../../packages/vue/package.json" with { type: "json" };
import reactVersion from "../../packages/react/package.json" with { type: "json" };

test("统一入口默认打开 Vue，双向切换框架保留组件和主题", async ({ page }) => {
  const hash = "#component-action-menu";
  await page.goto(site + hash);
  const framework = page.getByRole("combobox", { name: "切换框架" });
  const version = page.locator(".package-version");
  await expect(page).toHaveURL(site + "vue/" + hash);
  await expect(framework).toContainText("Vue");
  await expect(version).toHaveText("v" + vueVersion.version);
  await page.getByRole("button", { name: "切换到深色主题" }).click();
  for (const [name, release] of [
    ["React", reactVersion.version],
    ["Vue", vueVersion.version],
  ]) {
    await framework.click();
    await page.getByRole("option", { name, exact: true }).click();
    const slug = name.toLowerCase();
    await expect(page).toHaveURL(site + slug + "/" + hash);
    await expect(framework).toContainText(name);
    await expect(version).toHaveText("v" + release);
    await expect(version).toHaveAttribute(
      "href",
      `https://github.com/veydeck/veydeck-ui/blob/main/packages/${slug}/CHANGELOG.md`,
    );
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(hash)).toHaveAttribute("data-current", "");
    await expect(page.locator('[data-ui="qa-action-menu"]')).toBeInViewport();
  }
});
