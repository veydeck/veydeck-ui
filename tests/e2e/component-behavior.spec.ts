import { apps } from "./site";
import { expect, test, type Locator, type Page } from "@playwright/test";

async function openApp(page: Page, url: string) {
  await page.goto(url);
  await page.emulateMedia({ reducedMotion: "reduce" });
}

/** 直接比较 SVG 与按钮的中心，避免只校验外层容器而漏掉基线偏移。 */
async function expectCenteredIcon(button: Locator, selector: string) {
  const [box, icon] = await Promise.all([
    button.boundingBox(),
    button.locator(selector).boundingBox(),
  ]);
  expect(icon!.x + icon!.width / 2).toBeCloseTo(box!.x + box!.width / 2, 1);
  expect(icon!.y + icon!.height / 2).toBeCloseTo(box!.y + box!.height / 2, 1);
}

for (const app of apps)
  test.describe(app.name, () => {
    test("表格键盘排序、切换列和窄屏恢复原始顺序", async ({ page }) => {
      await openApp(page, app.url);
      const table = page.locator('[data-ui="qa-table"]');
      const flow = table.getByRole("button", { name: "当前流量" });
      const ip = table.getByRole("button", { name: "节点 IP" });
      const first = table.locator("tbody tr").first();
      await flow.focus();
      await page.keyboard.press("Enter");
      await expect(first).toContainText("0 bps");
      await expect(table.locator('th[aria-sort="ascending"]')).toContainText(
        "当前流量",
      );
      await expect(flow).toBeFocused();
      await page.keyboard.press("Space");
      await expect(first).toContainText("1.2 Gbps");
      await expect(table.locator('th[aria-sort="descending"]')).toHaveCount(1);
      await ip.click();
      await expect(table.locator("th[aria-sort]")).toHaveCount(1);
      await expect(first).toContainText("10.0.1.100");
      await page.setViewportSize({ width: 360, height: 720 });
      await ip.click();
      await expect(first).toContainText("10.0.5.50");
      await ip.click();
      await expect(table.locator("th[aria-sort]")).toHaveCount(0);
      await expect(first).toContainText("10.0.1.100");
      await expect(table.locator("thead button")).toHaveCount(4);
    });

    test("输入框默认请求关闭自动填充，切换密码可见性后保留设置", async ({
      page,
    }) => {
      await openApp(page, app.url);
      const demo = page.locator("#component-input");
      const password = demo.getByLabel("密码输入框");
      await expect(demo.getByRole("switch")).toHaveCount(0);
      const visibility = demo.locator(".vl-input-password-toggle");
      for (const field of [
        password,
        demo.locator('input[type="text"]'),
        demo.locator("textarea"),
      ]) {
        await expect(field).toHaveAttribute("autocomplete", "off");
        await expect(field).toHaveAttribute("data-bwignore", "true");
      }
      await password.fill("demo-only");
      await expect(demo).not.toContainText("demo-only");
      await expect(demo.locator("textarea")).not.toHaveValue("demo-only");
      await visibility.click();
      await expect(password).toHaveAttribute("type", "text");
      await expect(password).toHaveAttribute("data-bwignore", "true");
      await expect(password).toHaveAttribute("autocomplete", "off");
      await visibility.click();
      await expect(password).toHaveAttribute("type", "password");
      await expect(password).toHaveValue("demo-only");
      await expect(password).toHaveAttribute("autocomplete", "off");
      await expect(password).toHaveAttribute("data-bwignore", "true");
    });

    test("页头提供主题图标和 GitHub 仓库链接", async ({ page }) => {
      await openApp(page, app.url);
      const header = page.locator(".playground-header");
      await expect(header.locator('[data-ui="qa-locale-switch"]')).toHaveCount(
        0,
      );
      const repo = header.getByRole("link", { name: "Veydeck UI GitHub 仓库" });
      await expect(repo).toHaveAttribute(
        "href",
        "https://github.com/veydeck/veydeck-ui",
      );
      await expect(repo.locator("svg")).toBeVisible();
      const theme = header.getByRole("button");
      await expect(theme).toHaveAccessibleName("切换到深色主题");
      await expect(theme.locator("svg")).toBeVisible();
      await theme.press("Enter");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(theme).toHaveAccessibleName("切换到浅色主题");
      await theme.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    });

    test("组件锚点目录支持定位与滚动高亮", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await openApp(page, app.url);

      const menu = page.locator('[data-ui="component-anchor-menu"]');
      await expect(menu).toBeVisible();
      const initialHeaderY = (
        await page.locator(".playground-header").boundingBox()
      )?.y;
      expect(initialHeaderY).toBeDefined();
      await menu.getByRole("link", { name: "Tooltip 文字提示" }).click();
      await expect(page).toHaveURL(/#component-tooltip$/);
      await expect(page.locator("#component-tooltip")).toBeInViewport();

      await page
        .locator("#component-select")
        .evaluate((element) => element.scrollIntoView({ block: "start" }));
      await expect(
        menu.getByRole("link", { name: "Select 选择器" }),
      ).toHaveClass(/active/);
      await expect(page).toHaveURL(/#component-select$/);
      await expect
        .poll(async () => {
          const box = await page.locator(".playground-header").boundingBox();
          return box?.y;
        })
        .toBe(initialHeaderY);
    });

    test("目录、示例标题和链接定位一一对应", async ({ page }) => {
      await openApp(page, app.url);
      await page.evaluate(() => document.fonts.ready);
      const links = page.locator(".component-anchor-nav a");
      const sections = page.locator("main > section");
      await expect(sections).toHaveCount(await links.count());
      for (const link of await links.all()) {
        const hash = (await link.getAttribute("href"))!;
        const section = page.locator(hash);
        await link.click();
        await expect(link).toHaveAttribute("aria-current", "location");
        await expect(section).toHaveAccessibleName(
          (await link.innerText()).replace(/\s+/g, " "),
        );
        await expect(
          section.getByRole("heading", { level: 2 }),
        ).toBeInViewport();
        await expect(section).toHaveAttribute("data-current", "");
        expect(
          await section.evaluate((el) =>
            Math.abs(
              el.getBoundingClientRect().top -
                el.parentElement!.getBoundingClientRect().top,
            ),
          ),
        ).toBeLessThan(2);
      }
    });

    test("直接打开 ActionMenu 并通过历史记录返回", async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await openApp(page, app.url + "#component-action-menu");
      await page.evaluate(() => document.fonts.ready);
      const selected = page.getByRole("link", { name: "ActionMenu 操作菜单" });
      const action = page.locator(
        '#component-action-menu [data-ui="qa-action-menu"]',
      );
      await expect(selected).toBeInViewport({ ratio: 0.95 });
      await expect(action).toBeInViewport();
      await page.getByRole("link", { name: "Table 表格", exact: true }).click();
      await expect(page).toHaveURL(/#component-table$/);
      await page.goBack();
      await expect(selected).toHaveAttribute("aria-current", "location");
      await expect(action).toBeInViewport();
    });

    test("浮层跟随视口并支持键盘", async ({ page }) => {
      await openApp(page, app.url);
      const action = page.locator('[data-ui="qa-action-menu"]');
      await action.scrollIntoViewIfNeeded();
      await action.getByRole("button").press("Enter");
      await expect(page.getByRole("menu")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(action.getByRole("button")).toBeFocused();
      const tooltip = page.locator('[data-ui="qa-tooltip"]');
      await tooltip.scrollIntoViewIfNeeded();
      await tooltip.getByRole("button").hover();
      const popup = page.getByRole("tooltip");
      await expect(popup).toBeVisible();
      const box = await popup.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      await page.evaluate(() => window.scrollBy(0, 32));
      await expect(popup).toBeVisible();
    });

    test("模态焦点、Escape 与焦点恢复", async ({ page }) => {
      await openApp(page, app.url);
      const trigger = page.getByRole("button", { name: "打开对话框 (Dialog)" });
      await trigger.scrollIntoViewIfNeeded();
      await trigger.click();
      await expect(
        page.getByRole("dialog", { name: "安全审计详情" }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      const drawerTrigger = page.getByRole("button", {
        name: "打开右侧抽屉 (Drawer)",
      });
      await drawerTrigger.click();
      await expect(
        page.getByRole("dialog", { name: "集群高级策略配置" }),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(drawerTrigger).toBeFocused();
    });

    test("ActionMenu 显示在模态层之上", async ({ page }) => {
      await openApp(page, app.url);
      await page.getByRole("button", { name: "打开右侧抽屉 (Drawer)" }).click();
      const drawer = page.getByRole("dialog", { name: "集群高级策略配置" });
      await expect(drawer).toBeVisible();

      const action = page.locator('[data-ui="qa-action-menu"]');
      await action
        .getByRole("button")
        .evaluate((button: HTMLButtonElement) => button.click());

      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      const layers = await page.evaluate(() => ({
        menu: Number(
          getComputedStyle(document.querySelector('[role="menu"]')!).zIndex,
        ),
        drawer: Number(
          getComputedStyle(document.querySelector(".vl-drawer-overlay")!)
            .zIndex,
        ),
      }));
      expect(layers.menu).toBeGreaterThan(layers.drawer);
    });

    test("文字与图标按钮加载时保持位置、尺寸和无障碍名称", async ({ page }) => {
      await openApp(page, app.url + "#component-button");
      const text = page.locator('[data-ui="demo-next"]');
      const icon = page.locator('[data-ui="demo-refresh"]');
      await text.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      const controls = [text, icon];
      const bounds = () =>
        Promise.all(controls.map((button) => button.boundingBox()));
      const original = await bounds();
      await expectCenteredIcon(icon, ".vl-icon svg");
      for (const [index, button] of controls.entries()) {
        await button.click();
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("aria-busy", "true");
        await expect(button).toHaveCSS("opacity", "1");
        await expect(button).toHaveAccessibleName(
          index === 0 ? "下一步" : "刷新",
        );
        await expect(button.locator(".vl-button-content")).toHaveCSS(
          "opacity",
          "0",
        );
        await expectCenteredIcon(button, ".vl-spinner");
        expect(await bounds()).toEqual(original);
      }
      for (const button of controls) {
        await expect(button).toBeEnabled();
        await expect(button).toHaveAttribute("aria-busy", "false");
        await expect(button.locator(".vl-button-content")).toHaveCSS(
          "opacity",
          "1",
        );
        await expect(button.locator(".vl-spinner")).toHaveCount(0);
      }
      expect(await bounds()).toEqual(original);
      await expectCenteredIcon(icon, ".vl-icon svg");
    });

    test("短内容切换局部加载时不改变高度", async ({ page }) => {
      await openApp(page, app.url + "#component-loading");
      const trigger = page.getByRole("button", { name: "触发 2 秒 Loading" });
      const host = page.locator(".vl-loading-host").filter({ has: trigger });
      await host.evaluate((el) => {
        (el.firstElementChild as HTMLElement).style.cssText =
          "height:60px;overflow:hidden;padding:0";
      });
      const height = await host.evaluate((el) => el.clientHeight);
      await trigger.evaluate((el) => (el as HTMLElement).click());
      await expect(host).toHaveAttribute("aria-busy", "true");
      await expect(host.getByRole("status")).toHaveAccessibleName("正在加载…");
      expect(await host.evaluate((el) => el.clientHeight)).toBe(height);
      await expect(host).toHaveAttribute("aria-busy", "false");
      expect(await host.evaluate((el) => el.clientHeight)).toBe(height);
    });
    test("Loading cover 覆盖父容器内的高层级内容", async ({ page }) => {
      await openApp(page, app.url);
      const fixture = page.locator('[data-ui="qa-loading-cover"]');
      await fixture.scrollIntoViewIfNeeded();

      const layers = await fixture.evaluate((container) => {
        const loadingHost = container.querySelector<HTMLElement>(
          ".vl-loading-host.is-cover.is-loading",
        )!;
        const stickyContent = container.querySelector<HTMLElement>(
          '[data-slot="sticky-content"]',
        )!;
        const stickyRect = stickyContent.getBoundingClientRect();
        const topElement = document.elementFromPoint(
          stickyRect.left + stickyRect.width / 2,
          stickyRect.top + stickyRect.height / 2,
        );

        return {
          loading: Number(getComputedStyle(loadingHost).zIndex),
          sticky: Number(getComputedStyle(stickyContent).zIndex),
          modal: Number(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--vdl-z-index-modal",
            ),
          ),
          maskIsTopmost: topElement?.closest(".vl-loading-mask") !== null,
        };
      });

      expect(layers.loading).toBeGreaterThan(layers.sticky);
      expect(layers.loading).toBeLessThan(layers.modal);
      expect(layers.maskIsTopmost).toBe(true);
    });

    test("导航组件支持纯键盘操作", async ({ page }) => {
      await openApp(page, app.url);
      const tabs = page.locator('[data-ui="qa-tabs"]');
      await tabs.scrollIntoViewIfNeeded();
      await tabs.getByRole("tab").first().focus();
      await page.keyboard.press("ArrowRight");
      await expect(tabs.getByRole("tab").nth(1)).toHaveAttribute(
        "aria-selected",
        "true",
      );
      const menuButtons = page
        .locator('[data-ui="qa-menu"]')
        .getByRole("button");
      await menuButtons.first().focus();
      await page.keyboard.press("ArrowDown");
      await expect(menuButtons.nth(1)).toBeFocused();
      const pagination = page.locator('[data-ui="qa-pagination"]');
      await pagination.scrollIntoViewIfNeeded();
      await pagination
        .getByRole("button", { name: /Next page|下一页/ })
        .click();
      await expect(pagination.locator('[aria-current="page"]')).toContainText(
        "2",
      );
    });

    test("桌面窗口变宽时目录保持固定，示例区填满剩余宽度", async ({ page }) => {
      await openApp(page, app.url);
      const header = page.locator(".playground-header");
      const sidebar = page.locator(".component-anchor-sidebar");
      const content = page.locator(".playground-content");
      const example = page.locator('#component-button > [data-slot="example"]');
      await expect(example).toBeVisible();
      for (const width of [1280, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const nav = (await sidebar.boundingBox())!;
        const pane = (await content.boundingBox())!;
        const demo = (await example.boundingBox())!;
        expect(await header.boundingBox()).toMatchObject({ x: 0, width });
        expect(nav.x).toBe(0);
        expect(nav.width).toBe(264);
        expect(pane.x).toBe(nav.width);
        expect(pane.x + pane.width).toBe(width);
        expect(pane.y + pane.height).toBe(900);
        expect(demo.width).toBeGreaterThanOrEqual(pane.width - 84);
      }
    });
  });
