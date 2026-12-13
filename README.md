# Veydeck UI

`veydeck-ui` 是 Veydeck Design Language、通用图标、基础组件和套件集成 SDK 的工作区。主控、API 治理库和官方套件通过该仓库共享一致的视觉语言与交互基础。

## 包结构

| 包                   | 说明                                         |
| -------------------- | -------------------------------------------- |
| `@veydeck/tokens`    | VDL 主题变量、颜色、间距、圆角、阴影和层级。 |
| `@veydeck/icons`     | SVG 图标、命名空间图标表和兜底图标。         |
| `@veydeck/locale`    | Vue 与 React 共用的语言包和格式化。          |
| `@veydeck/vue`       | Vue 3 基础组件库。                           |
| `@veydeck/react`     | React 19 基础组件库。                        |
| `@veydeck/suite-sdk` | 套件 iframe 与主控通信 SDK。                 |

辅助项目：

| 目录                 | 说明                             |
| -------------------- | -------------------------------- |
| `playground/`        | Vue 组件预览。                   |
| `playground-react/`  | React 组件预览。                 |
| `playground-shared/` | 站点入口、导航、样式与构建配置。 |
| `scripts/`           | 包检查和发布辅助脚本。           |

## 开发命令

```bash
pnpm install
pnpm build
pnpm dev
pnpm check
pnpm test:e2e
```

Playground 使用工作区包的 `dist` 构建产物，首次启动前以及修改组件库源码后需执行 `pnpm build`。

## 组件展示站点

运行 `pnpm dev` 后访问 [本地站点](http://localhost:5173/veydeck-ui/)，默认进入 Vue。通过右上角的框架选择器切换到 React 时，站点会保留当前组件和明暗主题。左上角的版本号来自当前组件包，点击可查看该包的更新日志。

```bash
pnpm build:site
pnpm preview:site
```

`pnpm build:site` 构建工作区包、检查两个 Playground 的类型，并将静态站点输出到仓库根目录的 `dist/`。部署时将整个目录的内容挂载到 `/veydeck-ui/`，保留 `vue/`、`react/`、`assets/` 和入口文件。两个框架使用独立的 HTML 入口，共享静态资源。静态服务器需支持目录下的 `index.html`，无需配置单页应用回退。

## 文档与测试

- [组件契约](./docs/components/README.md)
- [Liquid Glass 共享契约](./docs/components/liquid-glass.md)
- [贡献指南](./CONTRIBUTING.md)
- `pnpm format:check`：检查代码格式，不改写文件。
- `pnpm check`：格式、类型、构建、单元测试、消费者构建和包归档检查。
- `pnpm test:e2e`：运行 Chromium 行为与视觉回归测试。
- `pnpm test:e2e:update`：人工确认视觉变更后更新截图基线。

Pull Request 和 `main` 分支推送必须通过完整质量检查；软件包发布前还会重复执行非浏览器检查。

单包构建：

```bash
pnpm --filter @veydeck/icons build
pnpm --filter @veydeck/locale build
pnpm --filter @veydeck/vue build
pnpm --filter @veydeck/react build
```

首次发布国际化功能时，先发布 `@veydeck/locale`，再发布依赖该版本的 Vue 和 React 包。

## 使用示例

样式入口：

```css
@import "@veydeck/tokens/index.css";
```

Vue：

```vue
<script setup lang="ts">
import { VeyButton, VeyIcon } from "@veydeck/vue";
</script>

<template>
  <VeyButton type="primary">
    <VeyIcon name="settings" :size="16" />
    设置
  </VeyButton>
</template>
```

React：

```tsx
import { VeyButton, VeyIcon } from "@veydeck/react";

export function SettingsButton() {
  return (
    <VeyButton type="primary">
      <VeyIcon name="settings" size={16} />
      设置
    </VeyButton>
  );
}
```
