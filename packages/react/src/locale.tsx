import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { defaultVeyLocale, resolveVeyLocale } from "@veydeck/locale";
import type { VeyLocaleOverrides, VeyLocalePack } from "@veydeck/locale";

const LocaleContext = createContext(defaultVeyLocale);

export function useVeyLocale(override?: string) {
  const parent = useContext(LocaleContext);
  return useMemo(() => resolveVeyLocale(parent, override), [parent, override]);
}

export interface VeyLocaleProviderProps {
  locale?: string | VeyLocalePack;
  messages?: VeyLocaleOverrides;
  children?: ReactNode;
}

export function VeyLocaleProvider({
  locale,
  messages,
  children,
}: VeyLocaleProviderProps) {
  const parent = useVeyLocale();
  const resolved = useMemo(
    () => resolveVeyLocale(parent, locale, messages),
    [parent, locale, messages],
  );
  return (
    <LocaleContext.Provider value={resolved}>{children}</LocaleContext.Provider>
  );
}
