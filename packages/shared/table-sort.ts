/** Vue 和 React 共用的单列排序规则。框架组件仅负责状态来源、事件和渲染。 */
type Order = "asc" | "desc" | null;
interface SortState {
  sortBy: string | null;
  sortOrder: Order;
}
interface SortColumn<T> {
  prop?: string;
  sortable?: boolean;
  sortMethod?: (left: T, right: T) => number;
}

/** 只接受仍在表格中且可排序的列，避免列被移除后继续按隐藏字段排序。 */
export function activeSort<C extends { prop?: string; sortable?: boolean }>(
  columns: C[],
  state: SortState,
) {
  const column = columns.find(
    (col) => col.sortable && col.prop && col.prop === state.sortBy,
  );
  const order = state.sortOrder;
  if (!column || !order) return undefined;
  return {
    column,
    order,
    aria: order === "asc" ? ("ascending" as const) : ("descending" as const),
  };
}

/** 更换列时从升序开始，同一列第三次点击清除排序。 */
export function nextSort(prop: string, current?: Order): SortState {
  if (current === "desc") return { sortBy: null, sortOrder: null };
  return { sortBy: prop, sortOrder: current === "asc" ? "desc" : "asc" };
}

/** 缺失值不参与方向反转，保留 0 和 false 的有效排序语义。 */
function isEmpty(value: unknown) {
  return (
    value == null ||
    Number.isNaN(value) ||
    (typeof value === "string" && !value.trim())
  );
}

/** 仅重排临时行索引，保留数据源下标，确保行选择、插槽与事件始终指向同一条记录。 */
export function tableRows<T extends Record<string, unknown>>(
  data: T[],
  sort: { column: SortColumn<T>; order: NonNullable<Order> } | undefined,
  locale: string,
) {
  const rows = data.map((row, index) => ({ row, index }));
  if (!sort?.column.prop) return rows;
  const { prop, sortMethod } = sort.column;
  const collator = new Intl.Collator(locale, {
    numeric: true,
    sensitivity: "base",
  });
  return rows.sort(({ row: left }, { row: right }) => {
    const a = left[prop],
      b = right[prop];
    const emptyA = isEmpty(a),
      emptyB = isEmpty(b);
    if (emptyA || emptyB) return Number(emptyA) - Number(emptyB);
    const result = sortMethod
      ? sortMethod(left, right)
      : typeof a === "number" && typeof b === "number"
        ? a - b
        : collator.compare(String(a), String(b));
    return sort.order === "asc" ? result : -result;
  });
}
