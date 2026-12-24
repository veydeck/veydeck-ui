# 数据组件

## Table

- **适用**：结构化行列数据；卡片流或超大虚拟数据集不使用。
- **API**：`data`、`columns`、`border`、`emptyText`、`rowKey`、单元格/表头渲染和行事件。
- **行为**：`rowKey` 必须稳定；多个左右固定列累计偏移；容器负责横向滚动。
- **映射**：Vue scoped slots；React render/slots 回调。覆盖空态、重排、多个固定列和 320px 容器。

### 表头排序

在列上同时设置唯一的 `prop` 和 `sortable: true`。默认关闭排序，操作列、选择列和未提供字段的列保持原有行为。点击列头或在聚焦时按 Enter、空格，依次切换升序、降序和原始顺序。更换列从升序开始。只有当前排序列带有 `aria-sort`。自定义表头旁单独显示排序按钮，插槽内的操作不会触发排序。

| 接口                                     | 说明                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `VeyTableColumn<T>.sortMethod`           | 可选的 `(left: T, right: T) => number`，接收两条完整记录。只写升序比较，降序由组件反转。         |
| `sortBy`、`sortOrder`                    | 排序字段和方向。方向为 `"asc"`、`"desc"` 或 `null`，恢复原始顺序时两个字段均为 `null`。          |
| `remoteSort`                             | 默认 `false`。设为 `true` 时保留传入行序，不执行本地比较。                                       |
| Vue `@sort-change`、React `onSortChange` | 每次操作发出一次 `VeyTableSort` 对象，含 `sortBy` 与 `sortOrder`。外部更新属性不会重复发出事件。 |

省略两个排序属性即可由表格管理状态。传入其中任意一个即进入受控模式，应成对传入并同步更新。Vue 也支持 `v-model:sort-by` 和 `v-model:sort-order`。两端均导出 `VeyTableSort`、`VeyTableSortOrder` 和 `VeyTableColumn<T>`。

本地排序仅处理传入的行。数字按数值比较，文本按当前语言自然排序，例如 `node2` 排在 `node10` 前。比较前按 `prop` 判断空值，`null`、`undefined`、空白字符串和 `NaN` 始终置底，`0` 和 `false` 为有效值。同值保留输入顺序。排序不修改 `data`，行事件、选择判断与单元格渲染回调的索引仍指向输入数组。跨页或刷新数据时应提供稳定的 `rowKey`。

**Vue 本地排序示例**

```vue
<VeyTable
  row-key="id"
  :data="rows"
  :columns="[
    { prop: 'name', label: '服务名称', sortable: true },
    { prop: 'port', label: '端口', sortable: true },
  ]"
/>
```

**React 远程分页示例**

```tsx
const [sort, setSort] = useState<VeyTableSort>({
  sortBy: null,
  sortOrder: null,
});

<VeyTable
  rowKey="id"
  data={rows}
  columns={[{ prop: "name", label: "服务名称", sortable: true }]}
  {...sort}
  remoteSort
  onSortChange={(next) => {
    setSort(next);
    loadPage(1, next);
  }}
/>;
```

远程分页时由应用核对允许的排序字段、回到第一页并处理请求竞态。Vue 可使用 `:remote-sort="true"` 和 `@sort-change` 完成相同操作。

## SelectionBar

使用 `VeySelectionBar` 显示已选数量及批量操作。传入 `label` 和 `count`，通过 Vue 默认插槽或 React 的 `children` 放置操作按钮。设置 `clearLabel` 后显示清除按钮，`clearDisabled` 控制是否禁用。父组件通过 Vue 的 `clear` 事件或 React 的 `onClear` 回调更新选择。

## Pagination

- **适用**：已知总页数的数据分页；无限滚动不使用。
- **API**：`currentPage`、`totalPages`、`maxVisibleButtons` 和本地化无障碍标签。
- **语义**：`nav` 与原生按钮，当前页使用 `aria-current="page"`；边界按钮禁用。
- **映射**：Vue `page-change`；React `onPageChange`。

## Tag

- **适用**：紧凑状态、分类和属性；可点击操作不使用。
- **API**：`type`、`effect` 和内容。
- **行为**：纯展示，无焦点和点击语义；覆盖全部状态和三种效果。

## Descriptions

- **适用**：对象详情键值展示；可编辑数据应使用表单。
- **API**：`title`、`items`、`data`、`column`、`border` 和自定义值渲染。
- **行为**：按列布局，窄屏不得造成页面级溢出；布尔值和零值必须正常展示。
- **映射**：Vue named slots；React `slots` 回调。
