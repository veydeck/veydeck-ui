# 贡献指南

## 组件变更

新增组件必须至少有两个明确复用场景。新增或修改公共组件时必须同步完成：

1. Vue 与 React 实现及公开类型。
2. `tests/component-behavior-matrix.ts` 行为契约。
3. 分类组件文档和两端 Playground 标准场景。
4. 两端对称单元测试；浮层、模态、导航等高风险行为增加 Playwright。
5. 用户可感知变更写入两个包的 `Unreleased`。

## 主题与交互回归

在 Vue 和 React Playground 分别切换浅色、深色。保持菜单选中项、表单输入、列表滚动和键盘焦点，确认已打开的弹窗与下拉菜单同步更新。业务表面使用公共背景与边框变量。普通按钮使用纯文本或单个图标，加载时保持原尺寸。刷新已有结果时保留内容和可用操作。

`pnpm check` 会构建统一演示站，并检查实际 npm 归档的依赖、路径、样式和公开类型。如需分框架交付，再执行 `pnpm -C playground build` 和 `pnpm -C playground-react build`，避免复用旧输出。

## 验证

提交前运行：

```bash
pnpm format:check
pnpm check
pnpm test:e2e
```

视觉变更必须人工确认差异后显式运行 `pnpm test:e2e:update`，不得通过放宽截图阈值绕过回归。
