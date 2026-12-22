/**
 * @file theme.ts
 * @description 主题状态解析与 DOM 应用逻辑。
 */

import { isBrowser } from "./environment";
import type {
  SuiteResolvedTheme,
  SuiteThemeMode,
  SuiteThemePayload,
  SuiteThemeSource,
  SuiteThemeState,
} from "./types";

/** 独立运行或主控选择自动模式时，读取当前环境的配色。 */
function resolveSystemTheme(): SuiteResolvedTheme {
  if (!isBrowser() || typeof window.matchMedia !== "function") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** 仅自动模式允许偏好与实际配色不同，拒绝无效消息接管系统主题。 */
export function isThemePayload(value: unknown): value is SuiteThemePayload {
  if (!value || typeof value !== "object") return false;
  const { theme, resolvedTheme } = value as Partial<SuiteThemePayload>;
  return (
    (resolvedTheme === "light" || resolvedTheme === "dark") &&
    (theme === "auto" || theme === resolvedTheme)
  );
}

/** 主控传入自动模式时就地解析，显式提供配色时保留主控的解析结果。 */
export function normalizeTheme(
  input: SuiteThemeMode | SuiteThemePayload,
): SuiteThemePayload {
  if (typeof input === "string") {
    return {
      theme: input,
      resolvedTheme: input === "auto" ? resolveSystemTheme() : input,
    };
  }
  return { theme: input.theme, resolvedTheme: input.resolvedTheme };
}

/** 只把主题字段写入快照，避免外部对象的附加属性进入订阅回调。 */
export function resolveThemeState(
  input: SuiteThemeMode | SuiteThemePayload,
  source: SuiteThemeSource,
): SuiteThemeState {
  return { ...normalizeTheme(input), source };
}

/** 同步组件样式和浏览器原生控件的配色，不重建页面。 */
export function applyThemeToTarget(
  target: Document | HTMLElement,
  theme: SuiteThemeState,
) {
  const element = "documentElement" in target ? target.documentElement : target;
  element.dataset.theme = theme.resolvedTheme;
  element.style.colorScheme = theme.resolvedTheme;
}
