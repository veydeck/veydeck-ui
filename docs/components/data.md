# 数据组件

## Table

- **适用**：结构化行列数据；卡片流或超大虚拟数据集不使用。
- **API**：`data`、`columns`、`border`、`emptyText`、`rowKey`、单元格/表头渲染和行事件。
- **行为**：`rowKey` 必须稳定；多个左右固定列累计偏移；容器负责横向滚动。
- **映射**：Vue scoped slots；React render/slots 回调。覆盖空态、重排、多个固定列和 320px 容器。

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
