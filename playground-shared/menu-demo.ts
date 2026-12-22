/** 两个 Playground 使用相同的套件与筛选条件，便于比对布局和交互。 */
export const pages = [
  {
    key: "pages",
    label: "套件中心",
    children: [
      { key: "catalog", label: "套件目录", icon: "app-library" },
      { key: "local", label: "本地套件", icon: "folder" },
      { key: "storage", label: "套件数据", icon: "database", disabled: true },
    ],
  },
];
export const suites = [
  { name: "主机扫描", category: "tools", status: "installed", local: true },
  { name: "HTTP 测试", category: "tools", status: "available", local: true },
  { name: "服务监测", category: "monitor", status: "installed", local: false },
  { name: "流量解析", category: "tools", status: "available", local: false },
  { name: "主机体检", category: "monitor", status: "available", local: true },
  { name: "站点管理", category: "web", status: "installed", local: false },
];
export const statuses = [
  { label: "全部状态", value: "all" },
  { label: "已安装", value: "installed" },
  { label: "可安装", value: "available" },
];
/** 根据页面计算分类数量，搜索和状态筛选仅影响结果列表。 */
export function menuDemo(
  page: string,
  category: string,
  query: string,
  status: string,
) {
  const entries = suites.filter((s) => page === "catalog" || s.local);
  const groups = [
    {
      key: "categories",
      label: "分类",
      children: [
        { key: "all", label: "全部套件" },
        { key: "tools", label: "工具" },
        { key: "monitor", label: "监控" },
        { key: "web", label: "网站" },
      ].map((item) => ({
        ...item,
        count: entries.filter(
          (s) => item.key === "all" || item.key === s.category,
        ).length,
      })),
    },
  ];
  const results = entries.filter(
    (s) =>
      (category === "all" || s.category === category) &&
      (status === "all" || s.status === status) &&
      s.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return { groups, results };
}
