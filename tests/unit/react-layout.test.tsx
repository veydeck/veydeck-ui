import { expect, it, afterEach } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { VeyMenu, VeySidebar, VeyToolbar } from "../../packages/react/src";
afterEach(cleanup);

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
it("菜单保留零计数和图标，键盘跳过禁用项并支持自定义内容", () => {
  const selected: string[] = [];
  const menu = render(
    <VeyMenu value="a" items={items} onChange={(key) => selected.push(key)} />,
  );
  expect(menu.getByText("0")).toBeVisible();
  expect(menu.container.querySelector(".vl-menu-item-icon")).toBeTruthy();
  const [first, disabled, last] = menu.getAllByRole("button");
  first!.focus();
  fireEvent.keyDown(first!, { key: "ArrowDown" });
  expect(last).toHaveFocus();
  fireEvent.keyDown(last!, { key: "Home" });
  expect(first).toHaveFocus();
  fireEvent.click(disabled!);
  expect(selected).toEqual([]);
  fireEvent.click(last!);
  expect(selected).toEqual(["c"]);
  menu.rerender(
    <VeyMenu
      value="a"
      items={items}
      renderItem={(item, active) => <b>{active ? item.label : item.key}</b>}
    />,
  );
  expect(menu.container.querySelector("b")).toHaveTextContent("目录");
});
it("切换主题时保留侧栏底部入口和工具栏输入", async () => {
  const layout = (theme: string) => (
    <section data-theme={theme}>
      <VeySidebar footer={<button>设置</button>}>
        <VeyMenu value="a" items={items} />
      </VeySidebar>
      <VeyToolbar
        search={<input />}
        filters={<select />}
        actions={<button>刷新</button>}
      />
    </section>
  );
  const w = render(layout("light"));
  const input = w.getByRole("textbox");
  expect(w.container.querySelector('[data-slot="footer"]')).toHaveTextContent(
    "设置",
  );
  fireEvent.change(input, { target: { value: "HTTP" } });
  w.rerender(layout("dark"));
  expect(w.getByRole("textbox")).toBe(input);
  expect(input).toHaveValue("HTTP");
  expect(w.getByRole("complementary")).toContainElement(
    w.getByRole("navigation"),
  );
});
