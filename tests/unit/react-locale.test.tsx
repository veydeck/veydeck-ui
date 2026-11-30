import { act, fireEvent, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  VeyDateTimeRangePicker,
  VeyEmpty,
  VeyLocaleProvider,
  VeyPagination,
  type VeyLocalePack,
} from "../../packages/react/src";

const empty = { startAt: null, endAt: null };
const custom: VeyLocalePack = {
  locale: "fr-FR",
  messages: { pagination: { page: (page) => `Aller à la page ${page}` } },
};

describe("React component locale", () => {
  it("resolves defaults, aliases, nested overrides and missing messages", () => {
    const { rerender } = render(<VeyEmpty />);
    expect(screen.getByText("暂无数据")).toBeVisible();

    rerender(
      <VeyLocaleProvider locale=" EN ">
        <VeyEmpty />
        <VeyLocaleProvider
          locale="invalid_locale"
          messages={{ common: { empty: "Nothing here" } }}
        >
          <VeyEmpty />
          <VeyEmpty description="Explicit" />
          <VeyPagination currentPage={1} totalPages={3} />
        </VeyLocaleProvider>
        <VeyLocaleProvider locale={custom}>
          <VeyEmpty />
          <VeyPagination currentPage={1} totalPages={3} />
        </VeyLocaleProvider>
      </VeyLocaleProvider>,
    );

    for (const label of ["No data", "Nothing here", "Explicit", "暂无数据"]) {
      expect(screen.getByText(label)).toBeVisible();
    }
    expect(screen.getByRole("button", { name: "Next page" })).toBeVisible();
    expect(screen.getByRole("button", { name: "下一页" })).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Aller à la page 2" }),
    ).toBeVisible();
  });

  it("localizes an open portal without resetting the draft or firing model changes", () => {
    const onApply = vi.fn();
    const onChange = vi.fn();
    const picker = (locale: string) => (
      <VeyLocaleProvider locale={locale}>
        <VeyDateTimeRangePicker
          value={empty}
          onApply={onApply}
          onChange={onChange}
        />
      </VeyLocaleProvider>
    );
    const { rerender } = render(picker("zh-CN"));
    fireEvent.click(screen.getByRole("button", { name: "请选择时间范围" }));
    fireEvent.click(screen.getByRole("button", { name: "今天" }));
    const day =
      document.querySelector<HTMLButtonElement>(".is-selected-start")!;
    day.focus();
    expect(document.querySelector(".week-grid span")?.textContent).toBe("周一");
    rerender(picker("en-US"));
    expect(document.querySelector(".week-grid span")?.textContent).toBe("Sun");
    expect(document.activeElement).toBe(day);
    expect(day).toHaveClass("is-selected-start");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onApply).toHaveBeenCalledWith({
      startAt: expect.any(Number),
      endAt: expect.any(Number),
    });
  });

  it("keeps explicit weekday order and shortcut overrides", () => {
    render(
      <VeyLocaleProvider locale="en">
        <VeyDateTimeRangePicker
          locale="zh"
          value={empty}
          weekDays={["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]}
          shortcuts={[{ label: "Custom today", value: "today" }]}
          confirmLabel="Save"
        />
      </VeyLocaleProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "请选择时间范围" }));
    expect(document.querySelector(".week-grid span")?.textContent).toBe("Mo");
    expect(screen.getByRole("button", { name: "Custom today" })).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "今天" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeVisible();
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
    const element = (
      <VeyLocaleProvider locale="en">
        <VeyDateTimeRangePicker value={{ startAt: 0, endAt: null }} />
      </VeyLocaleProvider>
    );
    const node = document.createElement("div");
    document.body.append(node);
    const onRecoverableError = vi.fn();
    try {
      node.innerHTML = renderToString(element);
      expect(node).toHaveTextContent("Select a date and time range");
      timeZone = "America/Los_Angeles";
      const root = await act(() =>
        hydrateRoot(node, element, { onRecoverableError }),
      );
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(node).toHaveTextContent(/12\/31\/1969.*16:00/);
      act(() => root.unmount());
    } finally {
      node.remove();
      vi.unstubAllGlobals();
    }
  });
});
