import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import VeyTable from "../../packages/vue/src/components/VeyTable.vue";
import { tableFixture, rowIds } from "./table-sort-fixture";

describe("Vue 表头排序", () => {
  it("仅启用指定列，三态排序稳定且不改变原始数据", async () => {
    const props = tableFixture();
    const w = mount(VeyTable, { props });
    const ids = () => rowIds(w.element);
    expect(w.findAll("[data-ui=table-sort]")).toHaveLength(2);
    const name = w.get("[data-field=name]"),
      count = w.get("[data-field=count]");
    await name.trigger("click");
    expect(ids()).toBe("cbead");
    expect(w.get("th[aria-sort]").attributes("aria-sort")).toBe("ascending");
    await name.trigger("click");
    expect(ids()).toBe("aebcd");
    await count.trigger("click");
    expect(ids()).toBe("cdaeb");
    expect(w.findAll("th[aria-sort]")).toHaveLength(1);
    await count.trigger("click");
    expect(ids()).toBe("aedcb");
    expect(w.get("th[aria-sort]").attributes("aria-sort")).toBe("descending");
    expect(props.data.map((row) => row.id).join("")).toBe("abcde");
    await count.trigger("click");
    expect(ids()).toBe("abcde");
    expect(w.find("th[aria-sort]").exists()).toBe(false);
    expect(w.emitted("sortChange")?.at(-1)).toEqual([
      { sortBy: null, sortOrder: null },
    ]);
    w.unmount();
  });
  it("受控排序等待回写，远程模式不执行比较器，外部更新静默生效", async () => {
    const { data } = tableFixture();
    const compare = vi.fn(
      (a: (typeof data)[number], b: (typeof data)[number]) =>
        b.id.localeCompare(a.id),
    );
    const columns = [
      { prop: "id", label: "标识", sortable: true, sortMethod: compare },
    ];
    const w = mount(VeyTable, {
      props: { data, columns, sortBy: null, sortOrder: null, remoteSort: true },
    });
    await w.get("button").trigger("click");
    expect(w.emitted("update:sortBy")).toEqual([["id"]]);
    expect(w.emitted("update:sortOrder")).toEqual([["asc"]]);
    expect(w.emitted("sortChange")).toEqual([
      [{ sortBy: "id", sortOrder: "asc" }],
    ]);
    expect(w.find("th[aria-sort]").exists()).toBe(false);
    await w.setProps({ sortBy: "id", sortOrder: "asc" });
    expect(w.get("th").attributes("aria-sort")).toBe("ascending");
    expect(rowIds(w.element)).toBe("abcde");
    expect(compare).not.toHaveBeenCalled();
    await w.setProps({ remoteSort: false });
    expect(rowIds(w.element)).toBe("edcba");
    await w.setProps({ data: data.slice(1, 3) });
    expect(rowIds(w.element)).toBe("cb");
    await w.setProps({ columns: [{ prop: "id", label: "标识" }] });
    expect(rowIds(w.element)).toBe("bc");
    expect(w.find("th[aria-sort]").exists()).toBe(false);
    expect(w.emitted("sortChange")).toHaveLength(1);
    w.unmount();
  });
  it("自定义表头操作独立，排序后行选择和事件保留原始下标", async () => {
    const { data } = tableFixture();
    const w = mount(VeyTable, {
      props: {
        data,
        selectable: true,
        selectedRowKeys: [2],
        rowSelectable: (_row: unknown, i: number) => i !== 1,
        columns: [
          {
            prop: "name",
            label: "名称",
            sortable: true,
            headerSlot: "tools",
            fixed: "left",
          },
        ],
      },
      slots: { tools: '<button data-ui="tools">筛选</button>' },
    });
    await w.get("[data-ui=tools]").trigger("click");
    expect(w.emitted("sortChange")).toBeUndefined();
    await w.get("[data-ui=table-sort]").trigger("click");
    const rows = w.findAll("tbody tr");
    expect(rows[0].classes()).toContain("is-selected");
    expect(rows[0].get("input").attributes("aria-label")).toBe("选择第 1 行");
    expect(rows[1].get("input").attributes("disabled")).toBeDefined();
    await rows[0].trigger("contextmenu");
    expect(w.emitted("rowContextmenu")?.[0][2]).toBe(2);
    await rows[0].get("input").setValue(false);
    expect(w.emitted("selectionChange")).toEqual([[[]]]);
    w.unmount();
  });
});
