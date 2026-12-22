import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("packages/tokens/src/index.css", "utf8");

/** 从主题声明读取实际颜色，避免测试另存一份配色表。 */
function palette(selector: string) {
  const start = css.indexOf(selector + " {");
  expect(start).toBeGreaterThanOrEqual(0);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--vdl-([\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [
      key,
      value,
    ]),
  );
}

/** 将不透明 sRGB 色值换算为相对亮度。 */
function luminance(value: string) {
  expect(value).toMatch(/^#[\da-f]{6}$/i);
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(value.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const light = palette(":root");
const dark = { ...light, ...palette('html[data-theme="dark"]') };
for (const [name, colors] of Object.entries({ light, dark })) {
  describe(name + " 主题", () => {
    /** 正常字号的文字与底色至少保持 4.5 倍对比度。 */
    function check(fg: string, bg: string) {
      const a = luminance(colors[fg]),
        b = luminance(colors[bg]);
      expect(
        (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
        fg + " / " + bg,
      ).toBeGreaterThanOrEqual(4.5);
    }
    it("内容、输入与选中状态采用可读的实色组合", () => {
      for (const background of [
        "canvas",
        "base",
        "panel",
        "card",
        "muted",
        "input",
        "hover",
        "active",
      ]) {
        for (const text of ["primary", "secondary", "muted"])
          check("text-" + text, "bg-" + background);
      }
      check("text-subtle", "bg-input");
      check("primary", "bg-active");
    });
    it("按钮和状态标签在各自底色上可读", () => {
      for (const state of [
        "primary",
        "primary-hover",
        "primary-active",
        "warning",
      ])
        check("text-inverse", state);
      for (const state of ["danger", "danger-hover"])
        check("text-on-danger", state);
      for (const state of ["success", "warning", "danger", "info"])
        check(state, state + "-soft");
    });
  });
}
