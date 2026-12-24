# @veydeck/react

Veydeck React 19 基础组件库，实现 Veydeck Design Language（VDL）的通用交互和视觉规范。

## 安装

```bash
pnpm add @veydeck/react @veydeck/icons @veydeck/tokens
```

项目需要安装 React 19：

```bash
pnpm add react react-dom
```

## 样式

在全局样式入口导入主题变量和组件样式：

```css
@import "@veydeck/tokens/index.css";
@import "@veydeck/react/style.css";
```

## 使用

组件采用按需导入：

```tsx
import { useState } from "react";
import { VeyButton, VeyFormItem, VeyInput } from "@veydeck/react";

export default function SearchPanel() {
  const [keyword, setKeyword] = useState("");

  return (
    <div>
      <VeyFormItem
        label="关键词"
        htmlFor="search-keyword"
        labelId="search-keyword-label"
        hint="输入名称或标识"
        hintId="search-keyword-hint"
      >
        <VeyInput
          id="search-keyword"
          value={keyword}
          name="keyword"
          ariaLabelledby="search-keyword-label"
          ariaDescribedby="search-keyword-hint"
          onChange={setKeyword}
          placeholder="搜索"
        />
      </VeyFormItem>
      <VeyButton type="primary">查询</VeyButton>
    </div>
  );
}
```

`VeyInput`、`VeyCheckbox` 和 `VeySelect` 未提供 `id` 时会自动生成；参与原生表单提交时应提供 `name`。复杂控件可通过 `ariaLabelledby` 和 `ariaDescribedby` 显式关联 `VeyFormItem` 的标签、提示与错误节点。

受控组件的 `value`（Checkbox 为 `checked`）为必填，变化统一通过 `onChange` 返回。React DOM 属性使用 `readOnly`、`maxLength`、`autoComplete`、`htmlFor` 和 `className` 等惯用名称，不提供小写兼容别名；业务参数、默认值及配置对象字段与 Vue 契约保持一致。

## 输入框自动填充

`VeyInput` 默认在原生 `input` 和 `textarea` 上设置 `autocomplete="off"` 和 `data-bwignore="true"`，减少运维表单被误填的情况。浏览器和密码管理器可能忽略这些提示。若 Bitwarden 扩展提供“允许网站排除自动填充字段”设置，需开启该选项才能让扩展遵守 `data-bwignore`。

升级后，需要密码管理器的登录表单应在用户名和密码字段上同时开启 `allowAutofill`。

```tsx
<VeyInput value={username} onChange={setUsername} allowAutofill autoComplete="username" />
<VeyInput value={password} onChange={setPassword} type="password" allowAutofill autoComplete="current-password" />
```

开启后，组件移除 `data-bwignore`，并将原生 `autocomplete` 默认值改为 `on`。显式传入的 `autoComplete` 始终优先，只影响原生自动填充语义。单独设置它不会移除 Bitwarden 忽略标记。

## 主题

组件使用浅色和深色两套纯色主题。在文档根元素上设置 `data-theme="light"` 或 `data-theme="dark"`，已打开的弹层会同步更新。切换时保留组件实例和输入状态。

## 组件范围

- 操作：按钮、分裂按钮、操作菜单
- 输入：输入框、选择器、开关、复选框、日期时间范围
- 数据：表格、选择栏、分页、标签、描述列表
- 容器：卡片、对话框、抽屉、模态框
- 布局：VeySidebar、VeyToolbar
- 反馈：告警、通知、加载、空状态、提示
- 导航：菜单、标签页、面包屑

完整用途、交互、无障碍语义及跨框架映射参见[共享组件契约](https://github.com/veydeck/veydeck-ui/tree/dev/docs/components)。实际 Props、事件和类型声明以发布包中的 TypeScript 类型为准。

## 约束

- 组件不依赖业务 API、任何全局状态管理库或路由。
- 视觉变量由 `@veydeck/tokens` 提供。
- 图标由 `@veydeck/icons` 提供。
- `react` 和 `react-dom` 是 peer dependencies，不会被组件库重复打包。

## 组件国际化

在应用根部挂载 `VeyLocaleProvider` 并从应用的语言状态传入 `locale`。未配置时组件使用简体中文。弹层继承其声明位置的语言，切换语言会更新已打开弹层的文案。

```tsx
import { useState } from "react";
import { VeyEmpty, VeyLocaleProvider } from "@veydeck/react";

export function App() {
  const [locale, setLocale] = useState("zh-CN");
  return (
    <VeyLocaleProvider locale={locale}>
      <button onClick={() => setLocale(locale === "zh-CN" ? "en-US" : "zh-CN")}>
        中文 / English
      </button>
      <VeyEmpty />
      <VeyLocaleProvider
        locale="en"
        messages={{ common: { empty: "Nothing here" } }}
      >
        <VeyEmpty />
      </VeyLocaleProvider>
    </VeyLocaleProvider>
  );
}
```

两端均导出 `zhCN`、`enUS`、`VeyLocalePack`、`VeyLocaleMessages` 和 `VeyLocaleOverrides`。`locale` 支持 BCP 47 字符串或自定义语言包，例如 `{ locale: "en-GB", weekStartsOn: 1, messages: { common: { empty: "Nothing here" } } }`。动态文案函数接收已经按语言格式化的页码或行号。

`zh` 和 `en` 分别解析为 `zh-CN` 和 `en-US`。其他有效语言标识用于日期和数字格式化，通用文案依次从对应内置语言、简体中文取值。空值和无效标识继承上层语言。显式文案属性优先，其后使用 Provider 的 `messages`、所选语言包及逐键回退。局部 Provider 可以叠加同语言文案，也可以指定另一种语言独立解析。

`VeyDateTimeRangePicker` 可仅传绑定值和事件。现有 `locale`、文案属性、`weekDays` 和 `shortcuts` 可继续覆盖默认行为。`weekDays` 输入顺序为周日到周六，组件会按语言的开周日重排。简体中文从周一开始，美式英语从周日开始。日期使用公历，时间采用 24 小时制，日期和“今天”快捷项使用浏览器本地时区，绑定值仍为 Unix 毫秒。

SSR 时请把相同的初始语言传给服务端和客户端。时间范围选择器先渲染当前语言的占位文案，挂载后再显示浏览器本地时间。
