export const components = [
  {
    id: "button",
    name: "Button",
    label: "按钮",
    description: "点击「下一步」或刷新按钮，体验持续 2 秒的加载状态。",
  },
  {
    id: "input",
    name: "Input",
    label: "输入框",
    description: "输入和编辑文本，查看不同尺寸与交互状态。",
  },
  {
    id: "switch",
    name: "Switch",
    label: "开关",
    description: "在开启和关闭两种状态之间切换。",
  },
  {
    id: "tag",
    name: "Tag",
    label: "标签",
    description: "用颜色和短文本标记类型或状态。",
  },
  {
    id: "icon",
    name: "Icon",
    label: "图标",
    description: "通过图标名称引用矢量图形。",
  },
  {
    id: "card",
    name: "Card",
    label: "卡片",
    description: "将相关信息和操作放在同一个容器内。",
  },
  {
    id: "checkbox",
    name: "Checkbox",
    label: "复选框",
    description: "独立勾选或取消选项。",
  },
  {
    id: "alert",
    name: "Alert",
    label: "警告横幅",
    description: "在页面内展示需要关注的状态或消息。",
  },
  {
    id: "empty",
    name: "Empty",
    label: "空状态",
    description: "没有数据时，说明当前状态并提供下一步操作。",
  },
  {
    id: "loading",
    name: "Loading",
    label: "加载状态",
    description: "在内容加载期间显示进度提示并覆盖操作区域。",
  },
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    label: "面包屑",
    description: "展示当前页面在导航层级中的位置。",
  },
  {
    id: "tooltip",
    name: "Tooltip",
    label: "文字提示",
    description: "悬停或聚焦触发元素，查看补充说明。",
  },
  {
    id: "toast",
    name: "Toast",
    label: "通知",
    description: "点击下方按钮，查看不同类型的临时通知。",
  },
  {
    id: "tabs",
    name: "Tabs",
    label: "标签页",
    description: "在同一区域切换内容，支持方向键导航。",
  },
  {
    id: "action-menu",
    name: "ActionMenu",
    label: "操作菜单",
    description: "点击「管理操作」或按 Enter 展开服务操作，按 Esc 收起。",
  },
  {
    id: "menu",
    name: "Menu",
    label: "菜单",
    description:
      "组合 Menu、Sidebar 和 Toolbar，独立选择页面与分类，搜索套件并在列表设置中调整行距。",
  },
  {
    id: "descriptions",
    name: "Descriptions",
    label: "描述列表",
    description: "以键值对展示服务详情和运行状态。",
  },
  {
    id: "form-item",
    name: "FormItem",
    label: "表单项",
    description: "为输入控件关联标签、填写提示和校验信息。",
  },
  {
    id: "dialog",
    name: "Dialog",
    label: "对话框",
    description: "在对话框中查看安全审计详情。",
  },
  {
    id: "drawer",
    name: "Drawer",
    label: "抽屉",
    description: "从页面侧边展开集群策略配置。",
  },
  {
    id: "modal",
    name: "Modal",
    label: "模态框",
    description: "在独立浮层中处理需要确认的操作。",
  },
  {
    id: "select",
    name: "Select",
    label: "选择器",
    description: "从下拉列表中选择通信通道。",
  },
  {
    id: "pagination",
    name: "Pagination",
    label: "分页",
    description: "切换页码，查看当前页和总页数。",
  },
  {
    id: "date-time-range-picker",
    name: "DateTimeRangePicker",
    label: "时间范围",
    description: "选择起止日期与时间，应用后查看统计范围。",
  },
  {
    id: "table",
    name: "Table",
    label: "表格",
    description: "对比有数据和空数据时的表格展示。",
  },
] as const;

export type ComponentId = (typeof components)[number]["id"];

// Use the content pane's leading edge, including when several demos fit on screen.
export function observeCatalog(select: (id: ComponentId) => void) {
  const pane = document.querySelector<HTMLElement>(".playground-content")!;
  const entries = components.map(({ id }) => ({
    id,
    hash: `#component-${id}`,
    section: document.getElementById(`component-${id}`)!,
    link: document.querySelector<HTMLAnchorElement>(
      `.component-anchor-nav a[href="#component-${id}"]`,
    )!,
  }));
  let current: (typeof entries)[number] | undefined;
  function revealLink() {
    current?.link.scrollIntoView({ block: "nearest" });
  }
  function sync() {
    const line =
      pane.getBoundingClientRect().top + Math.min(96, pane.clientHeight / 4);
    let active = entries[0];
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top > line) break;
      active = entry;
    }
    if (active === current) return;
    current?.section.removeAttribute("data-current");
    current = active;
    current.section.setAttribute("data-current", "");
    select(active.id);
    revealLink();
    if (location.hash !== active.hash)
      history.replaceState(history.state, "", active.hash);
  }
  function navigate() {
    const target =
      entries.find((entry) => entry.hash === location.hash) ?? entries[0];
    target.section.scrollIntoView({ block: "start" });
    sync();
  }
  function resize() {
    sync();
    revealLink();
  }
  navigate();
  document.fonts.ready.then(revealLink);
  pane.addEventListener("scroll", sync);
  window.addEventListener("hashchange", navigate);
  window.addEventListener("resize", resize);
  return () => {
    current = undefined;
    pane.removeEventListener("scroll", sync);
    window.removeEventListener("hashchange", navigate);
    window.removeEventListener("resize", resize);
  };
}
