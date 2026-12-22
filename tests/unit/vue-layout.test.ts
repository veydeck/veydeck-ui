import { expect, it, afterEach } from "vitest";
import { mount, enableAutoUnmount } from "@vue/test-utils";
import { h, ref, nextTick } from "vue";
import { VeyMenu, VeySidebar, VeyToolbar } from "../../packages/vue/src";

enableAutoUnmount(afterEach);

const items = [
  {
    key: "main",
    label: "页面",
    children: [
      { key: "a", label: "目录", icon: "folder", count: 0 },
      { key: "b", label: "禁用", disabled: true },
      { key: "c", label: "本地" },
    ],
  },
];
it("菜单保留零计数和图标，键盘跳过禁用项并支持自定义内容", async () => {
  const menu = mount(VeyMenu, {
    attachTo: document.body,
    props: { modelValue: "a", items },
  });
  expect(menu.get(".vl-menu-item-count").text()).toBe("0");
  expect(menu.find(".vl-menu-item-icon").exists()).toBe(true);
  const [first, disabled, last] = menu.findAll("button");
  first!.element.focus();
  await first!.trigger("keydown", { key: "ArrowDown" });
  expect(document.activeElement).toBe(last!.element);
  await last!.trigger("keydown", { key: "Home" });
  expect(document.activeElement).toBe(first!.element);
  disabled!.element.click();
  expect(menu.emitted("change")).toBeUndefined();
  last!.element.click();
  expect(menu.emitted("change")).toEqual([["c"]]);
  const custom = mount(VeyMenu, {
    props: { modelValue: "a", items },
    slots: {
      item: ({ item, selected }) => h("b", selected ? item.label : item.key),
    },
  });
  expect(custom.get("b").text()).toBe("目录");
});
it("切换主题时保留侧栏底部入口和工具栏输入", async () => {
  const theme = ref("light");
  const w = mount({
    setup: () => () =>
      h("section", { "data-theme": theme.value }, [
        h(
          VeySidebar,
          {},
          {
            default: () => h(VeyMenu, { modelValue: "a", items }),
            footer: () => h("button", "设置"),
          },
        ),
        h(
          VeyToolbar,
          {},
          {
            search: () => h("input"),
            filters: () => h("select"),
            actions: () => h("button", "刷新"),
          },
        ),
      ]),
  });
  const input = w.get("input").element;
  expect(w.get('[data-slot="footer"]').text()).toBe("设置");
  input.value = "HTTP";
  theme.value = "dark";
  await nextTick();
  expect(w.get("input").element).toBe(input);
  expect(input.value).toBe("HTTP");
  expect(w.find("aside nav").exists()).toBe(true);
});
