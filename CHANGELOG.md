# Changelog

格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### Added

- `VeyTable` 支持点击表头切换升序、降序和原始顺序，可自定义比较规则或交由服务端排序。

### Changed

- Vue 和 React 的 `VeyInput` 默认请求浏览器和 Bitwarden 跳过自动填充，减少运维表单误填。需要密码管理器的登录页升级后请在用户名和密码框上开启 `allowAutofill`（Vue 模板使用 `allow-autofill`）。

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

### Added

- 发布 Veydeck UI 首个正式版本，包含 `@veydeck/tokens`、`@veydeck/icons`、`@veydeck/locale`、`@veydeck/suite-sdk`、`@veydeck/vue` 和 `@veydeck/react`。
- Playground 支持在 Vue 和 React 之间切换，并保留当前组件位置和明暗主题。
- 页头显示当前组件库的版本号，提供对应的更新日志和 GitHub 仓库链接。
- 新增 `pnpm build:site` 和 `pnpm preview:site`，用于构建和预览统一站点。

### Changed

- Vue 和 React Playground 合并为一个全屏桌面站点，默认进入 Vue。两个框架的静态页面和共享资源统一输出到根目录的 `dist/`。
- 每个组件都有独立的中英文标题、用途说明和交互示例。主题切换改用图标按钮，语言切换移至时间范围选择器示例，仅对该示例生效。

### Fixed

- 修复点击目录或滚动浏览时，目录高亮项与右侧组件示例不一致的问题。

### Removed

- 移除 `pnpm dev:react`，统一使用 `pnpm dev` 启动展示站点。

## [0.1.0-alpha.3] - 2026-12-13

### Added

- Vue 和 React 新增 `VeySplitButton` 分裂按钮，可将「发送」与「发送并下载」等相关操作放在一起。`VeyActionMenu` 也支持通过 `primaryAction` 设置主操作。
- `VeyTabs` 新增通栏等分的 `panel` 和紧凑的 `inline` 两种样式，便于区分主导航、面板视图和面板内的内容切换。
- 两端 Playground 新增分裂按钮、标签页样式和全局语言切换示例。

### Fixed

- 修复同页多组 `VeyTabs` 含有同名标签时，使用方向键切换会将焦点移到其他标签组的问题。
- Vue 和 React 的 `VeyActionMenu` 在禁用时自动收起，焦点位于菜单入口时也可按 Escape 关闭。

## [0.1.0-alpha.2] - 2026-11-30

### Added

- Vue 和 React 新增国际化 Provider，支持简体中文、美式英语及局部文案覆盖。同期发布共享语言包 `@veydeck/locale@0.1.0-alpha.1`。
- `VeyTooltip` 新增可选的 `followCursor` 模式，支持气泡跟随鼠标移动，默认关闭。

### Changed

- 时间范围选择器的通用文案属性改为可选，日期、时间和星期按语言格式化。

### Fixed

- 时间范围选择器默认按内容宽度显示，避免在宽容器内留下多余空白。

## [0.1.0-alpha.1] - 2026-10-13

### Added

- 首次发布 Veydeck UI，提供 `@veydeck/tokens`、`@veydeck/icons`、`@veydeck/vue`、`@veydeck/react` 和 `@veydeck/suite-sdk`。
- 基于 VDL（Veydeck Design Language）提供统一的浅色与深色主题、设计变量和 SVG 图标。
- 提供 Vue 3 与 React 19 基础组件，组件及带品牌前缀的公开类型统一使用 `Vey` 前缀。
- 支持 Liquid Glass 材质、全局与局部材质配置、通用材质表面及实色降级。
- 提供套件与主控之间的桥接、主题与语言同步、材质偏好同步、导航请求和统一通知。
- 提供 Vue 与 React Playground，便于浏览组件并体验交互和材质效果。
