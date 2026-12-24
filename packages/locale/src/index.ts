export const rangeShortcutValues = ["15m", "1h", "24h", "7d", "today"] as const;
type ShortcutValue = (typeof rangeShortcutValues)[number];

export interface VeyLocaleMessages {
  common: {
    confirm: string;
    cancel: string;
    clear: string;
    empty: string;
    loading: string;
  };
  range: {
    placeholder: string;
    startLabel: string;
    endLabel: string;
    shortcutsLabel: string;
    calendarLabel: string;
    timeLabel: string;
    previousMonth: string;
    nextMonth: string;
  };
  rangeShortcuts: Record<ShortcutValue, string>;
  pagination: {
    label: string;
    previous: string;
    next: string;
    page: (formattedPage: string) => string;
  };
  table: {
    sortAscending: string;
    sortDescending: string;
    resetSort: string;
    selectAll: string;
    selectRow: (formattedRow: string) => string;
  };
  controls: {
    selectPlaceholder: string;
    actionMenu: string;
    menu: string;
    breadcrumb: string;
    showPassword: string;
    hidePassword: string;
    closeAlert: string;
    closeNotification: string;
    closeDialog: string;
    closeDrawer: string;
  };
}

export type VeyLocaleOverrides = {
  [Group in keyof VeyLocaleMessages]?: Partial<VeyLocaleMessages[Group]>;
};

export interface VeyLocalePack {
  locale: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  messages: VeyLocaleOverrides;
}

export const zhCN = {
  locale: "zh-CN",
  weekStartsOn: 1,
  messages: {
    common: {
      confirm: "确定",
      cancel: "取消",
      clear: "清空",
      empty: "暂无数据",
      loading: "加载中",
    },
    range: {
      placeholder: "请选择时间范围",
      startLabel: "开始时间",
      endLabel: "结束时间",
      shortcutsLabel: "常用范围",
      calendarLabel: "选择日期",
      timeLabel: "选择时间",
      previousMonth: "上个月",
      nextMonth: "下个月",
    },
    rangeShortcuts: {
      "15m": "最近 15 分钟",
      "1h": "最近 1 小时",
      "24h": "最近 24 小时",
      "7d": "最近 7 天",
      today: "今天",
    },
    pagination: {
      label: "分页",
      previous: "上一页",
      next: "下一页",
      page: (page) => `第 ${page} 页`,
    },
    table: {
      sortAscending: "升序排列",
      sortDescending: "降序排列",
      resetSort: "恢复原始顺序",
      selectAll: "选择当前页的所有行",
      selectRow: (row) => `选择第 ${row} 行`,
    },
    controls: {
      selectPlaceholder: "请选择",
      actionMenu: "操作",
      menu: "菜单",
      breadcrumb: "面包屑导航",
      showPassword: "显示密码",
      hidePassword: "隐藏密码",
      closeAlert: "关闭提示",
      closeNotification: "关闭通知",
      closeDialog: "关闭对话框",
      closeDrawer: "关闭抽屉",
    },
  },
} satisfies VeyLocalePack & { messages: VeyLocaleMessages };

export const enUS = {
  locale: "en-US",
  weekStartsOn: 0,
  messages: {
    common: {
      confirm: "Confirm",
      cancel: "Cancel",
      clear: "Clear",
      empty: "No data",
      loading: "Loading",
    },
    range: {
      placeholder: "Select a date and time range",
      startLabel: "Start time",
      endLabel: "End time",
      shortcutsLabel: "Quick ranges",
      calendarLabel: "Select a date",
      timeLabel: "Select a time",
      previousMonth: "Previous month",
      nextMonth: "Next month",
    },
    rangeShortcuts: {
      "15m": "Last 15 minutes",
      "1h": "Last hour",
      "24h": "Last 24 hours",
      "7d": "Last 7 days",
      today: "Today",
    },
    pagination: {
      label: "Pagination",
      previous: "Previous page",
      next: "Next page",
      page: (page) => `Page ${page}`,
    },
    table: {
      sortAscending: "Sort ascending",
      sortDescending: "Sort descending",
      resetSort: "Restore original order",
      selectAll: "Select all rows on this page",
      selectRow: (row) => `Select row ${row}`,
    },
    controls: {
      selectPlaceholder: "Select an option",
      actionMenu: "Actions",
      menu: "Menu",
      breadcrumb: "Breadcrumb",
      showPassword: "Show password",
      hidePassword: "Hide password",
      closeAlert: "Close alert",
      closeNotification: "Close notification",
      closeDialog: "Close dialog",
      closeDrawer: "Close drawer",
    },
  },
} satisfies VeyLocalePack & { messages: VeyLocaleMessages };

export interface ResolvedVeyLocale {
  locale: string;
  weekStartsOn: NonNullable<VeyLocalePack["weekStartsOn"]>;
  messages: VeyLocaleMessages;
}

export const defaultVeyLocale: ResolvedVeyLocale = zhCN;

function canonicalLocale(input?: string) {
  if (!input?.trim()) return undefined;
  try {
    const [tag] = Intl.getCanonicalLocales(input.trim());
    if (tag === "en") return "en-US";
    if (tag === "zh") return "zh-CN";
    return tag;
  } catch {
    return undefined;
  }
}

function mergeMessages(
  base: VeyLocaleMessages,
  overrides?: VeyLocaleOverrides,
) {
  if (!overrides) return base;

  function mergeGroup<Group extends keyof VeyLocaleMessages>(group: Group) {
    const result = { ...base[group] };
    const values = overrides?.[group];
    if (values) {
      for (const key of Object.keys(values) as (keyof typeof values)[]) {
        const value = values[key];
        if (value !== undefined) result[key] = value;
      }
    }
    return result;
  }

  return {
    common: mergeGroup("common"),
    range: mergeGroup("range"),
    rangeShortcuts: mergeGroup("rangeShortcuts"),
    pagination: mergeGroup("pagination"),
    table: mergeGroup("table"),
    controls: mergeGroup("controls"),
  };
}

export function resolveVeyLocale(
  parent: ResolvedVeyLocale,
  input?: string | VeyLocalePack,
  overrides?: VeyLocaleOverrides,
): ResolvedVeyLocale {
  const pack = typeof input === "object" ? input : undefined;
  const locale = canonicalLocale(
    typeof input === "string" ? input : pack?.locale,
  );
  const language = locale?.split("-")[0];
  const builtIn = language === "en" ? enUS : zhCN;
  const base = locale && locale !== parent.locale ? builtIn : parent;
  if (base === parent && !pack && !overrides) return parent;
  return {
    locale: locale ?? parent.locale,
    weekStartsOn:
      (locale ? pack?.weekStartsOn : undefined) ?? base.weekStartsOn,
    messages: mergeMessages(
      mergeMessages(base.messages, locale ? pack?.messages : undefined),
      overrides,
    ),
  };
}

export function createRangeFormatters(locale: string) {
  const dateTime = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const month = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    year: "numeric",
    month: "long",
  });
  const day = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    dateStyle: "full",
  });
  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  });
  const number = new Intl.NumberFormat(locale);
  const timeNumber = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  return {
    dateTime: (value: number | null) =>
      value !== null && Number.isFinite(value) && Math.abs(value) <= 8.64e15
        ? dateTime.format(value)
        : "–",
    month: month.format,
    day: day.format,
    number: number.format,
    timeNumber: timeNumber.format,
    weekdays: Array.from({ length: 7 }, (_, index) =>
      weekday.format(Date.UTC(2024, 0, 7 + index)),
    ),
  };
}

export function getRangeWeekdays(
  labels: string[],
  fallback: string[],
  weekStartsOn: ResolvedVeyLocale["weekStartsOn"],
) {
  return Array.from({ length: 7 }, (_, index) => {
    const weekday = (index + weekStartsOn) % 7;
    return labels[weekday] ?? fallback[weekday];
  });
}
