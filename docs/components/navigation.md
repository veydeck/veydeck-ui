# 导航组件

## Tabs

- **适用**：同一上下文中的并列视图；跨页面导航不使用。
- **API**：当前值、`tabs` 和单一变化事件。Vue 使用必填 `modelValue`、`update:modelValue/change`；React 使用必填 `value`、`onChange`。
- **语义**：tablist/tab、`aria-selected`、roving tabindex；方向键/Home/End 切换并跳过禁用项。

Vue 和 React 版 `VeyTabs` 都提供三种 `variant`。两个 Playground 的「Tabs 标签页」区域都有可切换的示例。

| 值                | 用途                                             | 选中样式                                         |
| ----------------- | ------------------------------------------------ | ------------------------------------------------ |
| `default`（默认） | 工作区主导航或一级视图切换                       | 品牌色文字和底线                                 |
| `panel`           | 同一面板中的「请求 / 响应」等并列视图            | 通栏等分，选中背景、品牌色文字和底线             |
| `inline`          | 面板内的「查询参数 / 请求头 / 请求体」等内容切换 | 根据文字宽度排列，以主文字色和细下划线标记选中项 |

三种外观变体共用选中状态、事件和键盘操作。

在同一张面板中，通栏紧贴内容。由使用方设置面板的剩余高度，空响应状态也能占满内容区域。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VeyEmpty, VeyTabs } from "@veydeck/vue";

const view = ref("request");
const views = [
  { name: "request", label: "请求" },
  { name: "response", label: "响应" },
];
const section = ref("query");
const sections = [
  { name: "query", label: "查询参数" },
  { name: "headers", label: "请求头" },
  { name: "body", label: "请求体" },
];
</script>

<template>
  <section class="request-panel">
    <VeyTabs v-model="view" variant="panel" :tabs="views" />
    <div class="request-content">
      <VeyTabs
        v-if="view === 'request'"
        v-model="section"
        variant="inline"
        :tabs="sections"
      />
      <VeyEmpty v-else description="发送后在这里查看响应" />
    </div>
  </section>
</template>

<style scoped>
.request-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  border: 1px solid var(--vdl-border-subtle);
  border-radius: var(--vdl-radius-md);
  background: var(--vdl-bg-base);
}
.request-content {
  flex: 1;
  padding: var(--vdl-space-3);
}
</style>
```

## Menu

- **适用**：应用或设置区域导航；对象操作集合使用 ActionMenu。
- **API**：当前值、分组 items、变化事件和导航标签。Vue 使用必填 `modelValue`、`update:modelValue/change`；React 使用必填 `value`、`onChange`。
- **语义**：`nav` + 原生按钮，当前项 `aria-current="page"`；上下方向键循环移动焦点，Home 和 End 定位到首尾，均跳过禁用项。Enter 或空格确认选择。

每组提供 `key`、`label` 和 `children`。每项需要唯一的 `key` 和 `label`，可选 `icon`（公共图标名称）、`count`（数字，包含 0）和 `disabled`。Vue 的 `#item="{ item, selected }"` 与 React 的 `renderItem(item, selected)` 可替换按钮内部内容。保留可读名称，避免嵌套交互控件。

## Sidebar 和 Toolbar

侧栏使用 `VeySidebar`，宿主负责宽度和可用高度。主体使用 Vue 默认插槽或 React 的 `children`，内容过长时独立滚动。底部操作使用 `#footer` 或 `footer`。页面导航和分类各用一个受控 `VeyMenu`，分别传入不同的导航名称和选中值。两个菜单互不重置。

`VeyToolbar` 为控件分组，支持 `aria-label`。Vue 提供 `#search`、`#filters`、`#actions`，React 提供同名属性。三个区域可省略。搜索框占剩余宽度，窄容器中独占一行。筛选与操作按实际宽度换行，操作区靠右。控件按文档顺序使用 Tab 键切换。

侧栏和工具栏使用当前主题的面板底色。切换主题时保留菜单选中项、滚动位置和筛选值。示例见 [Vue Playground](../../playground/src/App.vue) 和 [React Playground](../../playground-react/src/App.tsx) 中的 Menu 区域。

## Breadcrumb

- **适用**：展示当前位置层级；不替代主导航。
- **API**：`separator` 和子项；允许自动分隔。
- **语义**：有名称的 breadcrumb navigation，最后一项表示当前位置。

## BreadcrumbItem

- **适用**：仅作为 Breadcrumb 子项。
- **API**：内容及可选链接/点击能力以公开类型为准。
- **语义**：可导航项使用原生链接或按钮；当前项不伪装为可点击控件。
