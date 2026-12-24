/** 共用非有序输入，断言两端按同样的规则处理负数、空白、重复值和带数字的字段。 */
export function tableFixture() {
  const data = [
    { id: "a", name: "node10", count: 2 },
    { id: "b", name: "node2", count: null },
    { id: "c", name: "node1", count: -1 },
    { id: "d", name: "", count: 0 },
    { id: "e", name: "node3", count: 2 },
  ];
  const columns = [
    { prop: "id", label: "标识" },
    { prop: "name", label: "名称", sortable: true },
    { prop: "count", label: "数量", sortable: true },
    { label: "操作", sortable: true },
  ];
  return { data, columns };
}

/** 按显示顺序读取首列，避免排序图标和翻译文案混入断言。 */
export function rowIds(root: Element) {
  return Array.from(
    root.querySelectorAll("tbody tr"),
    (row) => row.querySelector("td")?.textContent,
  ).join("");
}
