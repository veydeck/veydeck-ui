import { mount } from "@vue/test-utils";
import { createSSRApp, h, nextTick, ref } from "vue";
import { renderToString } from "vue/server-renderer";
import { describe, expect, it, vi } from "vitest";
import {
  VeyDateTimeRangePicker,
  VeyEmpty,
  VeyLocaleProvider,
  VeyPagination,
  type VeyLocalePack,
} from "../../packages/vue/src";

const empty = { startAt: null, endAt: null };
const custom: VeyLocalePack = {
  locale: "fr-FR",
  messages: { pagination: { page: (page) => `Aller à la page ${page}` } },
};

describe("Vue component locale", () => {
  it("resolves defaults, aliases, nested overrides and missing messages", () => {
    const defaults = mount(VeyEmpty);
    expect(defaults.text()).toBe("暂无数据");
    defaults.unmount();

    const wrapper = mount({
      render: () =>
        h(VeyLocaleProvider, { locale: " EN " }, () => [
          h(VeyEmpty),
          h(
            VeyLocaleProvider,
            {
              locale: "invalid_locale",
              messages: { common: { empty: "Nothing here" } },
            },
            () => [
              h(VeyEmpty),
              h(VeyEmpty, { description: "Explicit" }),
              h(VeyPagination, { currentPage: 1, totalPages: 3 }),
            ],
          ),
          h(VeyLocaleProvider, { locale: custom }, () => [
            h(VeyEmpty),
            h(VeyPagination, { currentPage: 1, totalPages: 3 }),
          ]),
        ]),
    });

    for (const label of ["No data", "Nothing here", "Explicit", "暂无数据"]) {
      expect(wrapper.text()).toContain(label);
    }
    for (const label of ["Next page", "下一页", "Aller à la page 2"]) {
      expect(wrapper.find(`button[aria-label="${label}"]`).exists()).toBe(true);
    }
    wrapper.unmount();
  });

  it("localizes an open teleport without resetting the draft or firing model changes", async () => {
    const onApply = vi.fn();
    const onChange = vi.fn();
    const locale = ref("zh-CN");
    const wrapper = mount(
      {
        render: () =>
          h(VeyLocaleProvider, { locale: locale.value }, () =>
            h(VeyDateTimeRangePicker, {
              modelValue: empty,
              onApply,
              "onUpdate:modelValue": onChange,
            }),
          ),
      },
      { attachTo: document.body },
    );

    try {
      await wrapper.get("button").trigger("click");
      const panel = document.querySelector(".range-panel")!;
      const button = (label: string) =>
        [...panel.querySelectorAll("button")].find(
          (item) => item.textContent?.trim() === label,
        )!;
      button("今天").click();
      await nextTick();
      const day = panel.querySelector<HTMLButtonElement>(".is-selected-start")!;
      day.focus();
      expect(panel.querySelector(".week-grid span")?.textContent).toBe("周一");

      locale.value = "en-US";
      await nextTick();
      expect(panel.querySelector(".week-grid span")?.textContent).toBe("Sun");
      expect(document.activeElement).toBe(day);
      expect(day).toHaveClass("is-selected-start");
      expect(onChange).not.toHaveBeenCalled();
      button("Confirm").click();
      expect(onApply).toHaveBeenCalledWith({
        startAt: expect.any(Number),
        endAt: expect.any(Number),
      });
    } finally {
      wrapper.unmount();
    }
  });

  it("keeps explicit weekday order and shortcut overrides", async () => {
    const wrapper = mount({
      render: () =>
        h(VeyLocaleProvider, { locale: "en" }, () =>
          h(VeyDateTimeRangePicker, {
            locale: "zh",
            modelValue: empty,
            weekDays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
            shortcuts: [{ label: "Custom today", value: "today" }],
            confirmLabel: "Save",
          }),
        ),
    });
    try {
      expect(wrapper.get("button").text()).toBe("请选择时间范围");
      await wrapper.get("button").trigger("click");
      const panel = document.querySelector(".range-panel")!;
      expect(panel.querySelector(".week-grid span")?.textContent).toBe("Mo");
      expect(panel.querySelector(".shortcut-column")?.textContent).toBe(
        "常用范围Custom today",
      );
      expect(panel.querySelector(".confirm-button")?.textContent).toBe("Save");
    } finally {
      wrapper.unmount();
    }
  });

  it("hydrates the localized placeholder and displays a timestamp of zero in the client time zone", async () => {
    const native = Intl.DateTimeFormat;
    let timeZone = "UTC";
    class DateTimeFormat extends native {
      constructor(locale?: string, options?: Intl.DateTimeFormatOptions) {
        super(locale, { timeZone, ...options });
      }
    }
    vi.stubGlobal("Intl", {
      ...Intl,
      DateTimeFormat,
      NumberFormat: Intl.NumberFormat,
      getCanonicalLocales: Intl.getCanonicalLocales,
    });
    const app = () =>
      createSSRApp({
        render: () =>
          h(VeyLocaleProvider, { locale: "en" }, () =>
            h(VeyDateTimeRangePicker, {
              modelValue: { startAt: 0, endAt: null },
            }),
          ),
      });
    const node = document.createElement("div");
    document.body.append(node);
    try {
      node.innerHTML = await renderToString(app());
      expect(node).toHaveTextContent("Select a date and time range");
      timeZone = "America/Los_Angeles";
      const client = app();
      const warn = vi.fn();
      client.config.warnHandler = warn;
      client.mount(node);
      await nextTick();
      expect(warn).not.toHaveBeenCalled();
      expect(node).toHaveTextContent(/12\/31\/1969.*16:00/);
      client.unmount();
    } finally {
      node.remove();
      vi.unstubAllGlobals();
    }
  });
});
