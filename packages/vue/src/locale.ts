import { computed, defineComponent, inject, provide } from "vue";
import type { ComputedRef, InjectionKey, PropType } from "vue";
import { defaultVeyLocale, resolveVeyLocale } from "@veydeck/locale";
import type {
  ResolvedVeyLocale,
  VeyLocaleOverrides,
  VeyLocalePack,
} from "@veydeck/locale";

const defaultLocale = computed(() => defaultVeyLocale);
const localeKey: InjectionKey<ComputedRef<ResolvedVeyLocale>> =
  Symbol("VeyLocale");

export function useVeyLocale(override?: () => string | undefined) {
  const locale = inject(localeKey, defaultLocale);
  return override
    ? computed(() => resolveVeyLocale(locale.value, override()))
    : locale;
}

export const VeyLocaleProvider = defineComponent({
  name: "VeyLocaleProvider",
  props: {
    locale: [String, Object] as PropType<string | VeyLocalePack>,
    messages: Object as PropType<VeyLocaleOverrides>,
  },
  setup(props, { slots }) {
    const parent = useVeyLocale();
    provide(
      localeKey,
      computed(() =>
        resolveVeyLocale(parent.value, props.locale, props.messages),
      ),
    );
    return () => slots.default?.();
  },
});
