# 操作组件

## Button

- **适用**：提交、确认、取消等明确命令；不用于页面导航或仅展示状态。
- **API**：`type`、`size`、`disabled`、`loading`；Vue 发出 `click`，React 使用 `onClick`；内容分别为默认 slot/`children`。
- **交互与语义**：渲染原生 `button`，只显示文字或单个图标。禁用或加载时不可触发。键盘遵循原生 Enter/Space。
- **加载反馈**：保持原文字或单个图标不变，只切换 `loading`。组件保留内容占位和无障碍名称，居中显示进度指示器并设置 `aria-busy`。不要把按钮文字改成“加载中”，以免重新计算宽度。
- **标准场景**：五种类型、三种尺寸、禁用、加载、纯图标和窄屏长文案。纯图标按钮需提供无障碍名称和提示。

## ActionMenu

- **适用**：同一对象的多个次要操作；单一主操作应使用 Button。
- **API**：`actions`、`label`、`disabled`、`defaultIcon`、`primaryAction`。普通触发按钮只显示文字，指定主操作时由独立箭头按钮打开菜单。菜单项可以同时显示图标和文字。动作包含 `label`、`className`、`icon`、`disabled`、`tooltip`、`handler`，两端配置对象字段完全一致。
- **交互与语义**：触发器为 menu button，下拉为 `menu/menuitem`；Enter、Space、ArrowDown 打开，方向键/Home/End 移动，Escape 关闭并恢复焦点。
- **标准场景**：正常、禁用动作、视口上下边缘、祖先滚动和窄屏长选项。
- **框架差异**：无业务差异；Vue 属性使用短横线模板命名，React 使用 camelCase。

## SplitButton

- **适用**：将一个主要动作和相关选项放在一起，例如「发送」和「发送并下载」。
- **API**：`label` 为主要动作名称，`menuLabel` 为下拉入口的无障碍名称，`actions` 沿用 ActionMenu 动作结构，`disabled` 同时禁用两段。Vue 发出 `click`，React 使用 `onClick`，两者均只处理主操作。
- **交互**：主按钮直接执行，箭头打开菜单。菜单与按钮间隔 6 px，靠右对齐，操作项可选配图标。支持方向键、Home、End 和 Escape。
