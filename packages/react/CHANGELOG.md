# Changelog

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [0.2.0] - 2026-12-26

### Added

- `VeyTable` 支持点击表头切换升序、降序和原始顺序，可自定义比较规则或交由服务端排序。

### Changed

- `VeyInput` 默认请求浏览器和 Bitwarden 跳过自动填充，减少运维表单误填。登录表单如需使用密码管理器，请在用户名和密码框上都开启 `allowAutofill`。

### Removed

- 移除 `VeyGlassProvider`、`VeyGlassSurface` 和组件的 `glass` 属性。从 `0.1.0` 升级时，请移除相关引用，改用文档根元素的 `data-theme` 切换浅色和深色主题。

## [0.2.0-beta.1] - 2026-12-22

### Added

- 新增 `VeySidebar` 和 `VeyToolbar`，支持侧栏底部操作固定和工具栏窄窗口自动换行。
- `VeyMenu` 支持图标、数量、禁用项和自定义内容，键盘导航自动跳过禁用项。

### Changed

- 统一使用浅色和深色两套纯色主题，调整输入框、选中项和状态提示的对比度。
- 操作菜单的普通触发按钮仅显示文字，菜单项仍可同时显示图标和文字。

### Fixed

- 修复图标按钮垂直偏移、加载时按钮变宽和局部加载撑高已有内容的问题。

## [0.1.0] - 2026-12-17

- 发布 React 19 组件库的首个正式版本，包含国际化、分裂按钮和多种标签页样式。
- 使用正式版 `@veydeck/tokens`、`@veydeck/icons` 和 `@veydeck/locale`。

## [0.1.0-alpha.3] - 2026-12-13

### Added

- 新增 `VeySplitButton` 分裂按钮。主按钮触发 `onClick`，右侧箭头展开相关操作。菜单支持键盘导航，按 Escape 关闭并将焦点移回箭头按钮。
- `VeyTabs` 新增 `variant="panel"` 和 `variant="inline"`。前者将标签等分铺满面板，后者按文字宽度紧凑排列。两种样式默认使用实色，可通过 `glass` 开启玻璃效果。未指定 `variant` 时沿用原有样式。
- `VeyActionMenu` 新增可选的 `primaryAction` 属性，可在菜单入口旁显示主操作。包入口新增导出 `VeySplitButtonProps` 类型。

### Fixed

- 修复同页多组 `VeyTabs` 含有同名标签时，使用方向键切换会将焦点移到其他标签组的问题。
- `VeyActionMenu` 在禁用时会关闭已展开的菜单。焦点停留在菜单入口时，也可以按 Escape 收起菜单。

## [0.1.0-alpha.2] - 2026-11-30

- 新增组件国际化 Provider、简体中文和美式英语语言包，以及局部语言和文案覆盖。
- 时间范围选择器的通用文案属性改为可选，按语言格式化日期、时间和星期。组件默认通用文案及无障碍名称统一为简体中文。

### Fixed

- 时间范围选择器默认按内容宽度显示，消除宽容器内的多余留白；窄容器内保持文字省略，并支持显式设置满宽。

### Added

- `VeyTooltip` 新增 `followCursor` 属性（默认 `false`），启用后以鼠标位置为基准定位并跟随移动，保留方向设置、显示延迟、边缘翻转和视口约束，支持动态切换。
- Tooltip 内部鼠标处理与传入的 `onMouseEnter`、`onMouseLeave`、`onMouseMove` 回调组合执行。

## [0.1.0-alpha.1] - 2026-10-13

### Added

- 首次发布 `@veydeck/react` React 19 基础组件库，组件统一使用 `Vey` 前缀和 VDL 主题 Token。
- 提供按钮、输入、选择、开关、复选框、日期范围和表单组件。
- 提供表格、分页、选择操作栏、标签、描述列表、卡片和空状态组件。
- 提供弹窗、抽屉、模态框、菜单、操作菜单、标签页和面包屑组件。
- 提供提示、通知、加载、告警和统一 SVG 图标组件。
- 适用组件默认支持 Liquid Glass 材质，可通过 `glass` 属性动态调整或关闭。
- 提供 `VeyGlassProvider`，统一管理材质并同步 Portal 浮层的主题与公共 Token。
- 提供 `VeyGlassSurface`，供产品壳层和套件自绘区域复用公共材质。
