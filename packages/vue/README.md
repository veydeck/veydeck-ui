# @veydeck/vue

Veydeck Vue 3 基础组件库，实现 Veydeck Design Language（VDL）的通用交互和视觉规范。

适用表面默认采用 Liquid Glass，支持 `glass` 属性和 `VeyGlassProvider` 统一调节。产品壳层或套件自绘区域使用无布局约束的 `VeyGlassSurface`，不要在消费端重建折射渲染器。滑块、设置界面和偏好存储由消费项目实现。

完整接口、生效范围、降级行为和验证要求参见 [Liquid Glass 共享契约](../../docs/components/liquid-glass.md)。Vue 与 React 的参数语义和默认材质保持一致。

## 安装

```bash
pnpm add @veydeck/vue @veydeck/icons @veydeck/tokens
```

项目需要安装 Vue 3：

```bash
pnpm add vue
```

## 样式

在全局样式入口导入主题变量和组件样式：

```css
@import "@veydeck/tokens/index.css";
@import "@veydeck/vue/style.css";
```

## 使用

组件采用按需导入：

```vue
<script setup lang="ts">
import { VeyButton, VeyFormItem, VeyIcon, VeyInput } from "@veydeck/vue";

const keyword = defineModel<string>({ default: "" });
</script>

<template>
  <VeyFormItem
    label="关键词"
    for="search-keyword"
    label-id="search-keyword-label"
    hint="输入名称或标识"
    hint-id="search-keyword-hint"
  >
    <VeyInput
      id="search-keyword"
      v-model="keyword"
      name="keyword"
      aria-labelledby="search-keyword-label"
      aria-describedby="search-keyword-hint"
      placeholder="搜索"
    />
  </VeyFormItem>
  <VeyButton type="primary">
    <VeyIcon name="search" :size="16" />
    查询
  </VeyButton>
</template>
```

`VeyInput`、`VeyCheckbox` 和 `VeySelect` 未提供 `id` 时会自动生成；参与原生表单提交时应提供 `name`。复杂控件可通过 `aria-labelledby` 和 `aria-describedby` 显式关联 `VeyFormItem` 的标签、提示与错误节点。

受控组件的 `modelValue` 为必填；变化通过 `update:modelValue` 和必要的 `change` 事件返回。Vue 模板继续使用 `readonly`、`maxlength`、`autocomplete`、`for` 和 `class` 等惯用名称，业务参数、默认值及配置对象字段与 React 契约保持一致。

## 组件范围

- 操作：按钮、操作菜单
- 输入：输入框、选择器、开关、复选框、日期时间范围
- 数据：表格、分页、标签、描述列表
- 容器：卡片、对话框、抽屉、模态框
- 材质：全局 Provider、通用 Surface
- 反馈：告警、通知、加载、空状态、提示
- 导航：菜单、标签页、面包屑

完整用途、交互、无障碍语义及跨框架映射参见[共享组件契约](https://github.com/veydeck/veydeck-ui/tree/dev/docs/components)。实际 Props、事件和类型声明以发布包中的 TypeScript 类型为准。

## 约束

- 组件不依赖业务 API、Pinia Store 或 Vue Router。
- 视觉变量由 `@veydeck/tokens` 提供。
- 图标由 `@veydeck/icons` 提供。
- `vue` 是 peer dependency，不会被组件库重复打包。

## 组件国际化

在应用根部挂载 `VeyLocaleProvider` 并从应用的语言状态传入 `locale`。未配置时组件使用简体中文。弹层继承其声明位置的语言，切换语言会更新已打开弹层的文案。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { VeyEmpty, VeyLocaleProvider } from "@veydeck/vue";

const locale = ref("zh-CN");
</script>

<template>
  <VeyLocaleProvider :locale="locale">
    <button @click="locale = locale === 'zh-CN' ? 'en-US' : 'zh-CN'">
      中文 / English
    </button>
    <VeyEmpty />
    <VeyLocaleProvider
      locale="en"
      :messages="{ common: { empty: 'Nothing here' } }"
    >
      <VeyEmpty />
    </VeyLocaleProvider>
  </VeyLocaleProvider>
</template>
```

两端均导出 `zhCN`、`enUS`、`VeyLocalePack`、`VeyLocaleMessages` 和 `VeyLocaleOverrides`。`locale` 支持 BCP 47 字符串或自定义语言包，例如 `{ locale: "en-GB", weekStartsOn: 1, messages: { common: { empty: "Nothing here" } } }`。动态文案函数接收已经按语言格式化的页码或行号。

`zh` 和 `en` 分别解析为 `zh-CN` 和 `en-US`。其他有效语言标识用于日期和数字格式化，通用文案依次从对应内置语言、简体中文取值。空值和无效标识继承上层语言。显式文案属性优先，其后使用 Provider 的 `messages`、所选语言包及逐键回退。局部 Provider 可以叠加同语言文案，也可以指定另一种语言独立解析。

`VeyDateTimeRangePicker` 可仅传绑定值和事件。现有 `locale`、文案属性、`weekDays` 和 `shortcuts` 可继续覆盖默认行为。`weekDays` 输入顺序为周日到周六，组件会按语言的开周日重排。简体中文从周一开始，美式英语从周日开始。日期使用公历，时间采用 24 小时制，日期和“今天”快捷项使用浏览器本地时区，绑定值仍为 Unix 毫秒。

SSR 时请把相同的初始语言传给服务端和客户端。时间范围选择器先渲染当前语言的占位文案，挂载后再显示浏览器本地时间。
