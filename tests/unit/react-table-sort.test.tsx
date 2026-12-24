import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VeyTable } from "../../packages/react/src/components/VeyTable/VeyTable";
import { tableFixture, rowIds } from "./table-sort-fixture";
afterEach(cleanup);
describe("React 表头排序", () => {
  it("仅启用指定列，三态排序稳定且不改变原始数据", () => {
    const props = tableFixture(),
      onSortChange = vi.fn();
    const { container } = render(
      <VeyTable {...props} onSortChange={onSortChange} />,
    );
    const ids = () => rowIds(container);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    const name = screen.getByRole("button", { name: "名称" }),
      count = screen.getByRole("button", { name: "数量" });
    fireEvent.click(name);
    expect(ids()).toBe("cbead");
    expect(name.closest("th")).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(name);
    expect(ids()).toBe("aebcd");
    fireEvent.click(count);
    expect(ids()).toBe("cdaeb");
    expect(container.querySelectorAll("th[aria-sort]")).toHaveLength(1);
    fireEvent.click(count);
    expect(ids()).toBe("aedcb");
    expect(count.closest("th")).toHaveAttribute("aria-sort", "descending");
    expect(props.data.map((row) => row.id).join("")).toBe("abcde");
    fireEvent.click(count);
    expect(ids()).toBe("abcde");
    expect(container.querySelector("th[aria-sort]")).toBeNull();
    expect(onSortChange).toHaveBeenLastCalledWith({
      sortBy: null,
      sortOrder: null,
    });
  });
  it("受控排序等待回写，远程模式不执行比较器，外部更新静默生效", () => {
    const { data } = tableFixture();
    const compare = vi.fn(
      (a: (typeof data)[number], b: (typeof data)[number]) =>
        b.id.localeCompare(a.id),
    );
    const columns = [
      { prop: "id", label: "标识", sortable: true, sortMethod: compare },
    ];
    const props = { data, columns, onSortChange: vi.fn() };
    const { container, rerender } = render(
      <VeyTable {...props} sortBy={null} sortOrder={null} remoteSort />,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(props.onSortChange).toHaveBeenCalledWith({
      sortBy: "id",
      sortOrder: "asc",
    });
    expect(container.querySelector("th[aria-sort]")).toBeNull();
    rerender(<VeyTable {...props} sortBy="id" sortOrder="asc" remoteSort />);
    expect(screen.getByRole("columnheader")).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(rowIds(container)).toBe("abcde");
    expect(compare).not.toHaveBeenCalled();
    rerender(<VeyTable {...props} sortBy="id" sortOrder="asc" />);
    expect(rowIds(container)).toBe("edcba");
    rerender(
      <VeyTable
        {...props}
        data={data.slice(1, 3)}
        sortBy="id"
        sortOrder="asc"
      />,
    );
    expect(rowIds(container)).toBe("cb");
    rerender(
      <VeyTable
        {...props}
        data={data.slice(1, 3)}
        columns={[{ prop: "id", label: "标识" }]}
        sortBy="id"
        sortOrder="asc"
      />,
    );
    expect(rowIds(container)).toBe("bc");
    expect(container.querySelector("th[aria-sort]")).toBeNull();
    expect(props.onSortChange).toHaveBeenCalledTimes(1);
  });
  it("自定义表头操作独立，排序后行选择和事件保留原始下标", () => {
    const { data } = tableFixture();
    const onSortChange = vi.fn(),
      onSelectionChange = vi.fn(),
      onRowContextMenu = vi.fn();
    const { container } = render(
      <VeyTable
        data={data}
        selectable
        selectedRowKeys={[2]}
        rowSelectable={(_, i) => i !== 1}
        columns={[
          {
            prop: "name",
            label: "名称",
            sortable: true,
            renderHeader: () => <button>筛选</button>,
            fixed: "left",
          },
        ]}
        onSelectionChange={onSelectionChange}
        onSortChange={onSortChange}
        onRowContextMenu={onRowContextMenu}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "筛选" }));
    expect(onSortChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "名称" }));
    const rows = container.querySelectorAll("tbody tr");
    expect(rows[0]).toHaveClass("is-selected");
    expect(rows[0].querySelector("input")).toHaveAccessibleName("选择第 1 行");
    expect(rows[1].querySelector("input")).toBeDisabled();
    fireEvent.contextMenu(rows[0]);
    expect(onRowContextMenu).toHaveBeenCalledWith(
      data[2],
      expect.anything(),
      2,
    );
    fireEvent.click(rows[0].querySelector("input")!);
    expect(onSelectionChange).toHaveBeenCalledWith([]);
  });
});
