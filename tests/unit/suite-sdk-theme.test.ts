import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createSuiteBridge,
  createSuiteHostBridge,
  SUITE_MESSAGE_TYPES,
  type SuiteThemePayload,
} from "../../packages/suite-sdk/src";
import { createMessage } from "../../packages/suite-sdk/src/protocol";
import { normalizeTheme } from "../../packages/suite-sdk/src/theme";

const bridges: { destroy(): void }[] = [];
afterEach(() => {
  for (const bridge of bridges.splice(0)) bridge.destroy();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

/** 构造可触发 change 的系统配色查询，便于验证订阅的生命周期。 */
function mockSystem() {
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  return (dark: boolean) => {
    media.matches = dark;
    media.dispatchEvent(new Event("change"));
  };
}

/** 使用独立窗口标识，验证主题消息只能来自指定的父窗口。 */
function frame() {
  const iframe = document.createElement("iframe");
  document.body.append(iframe);
  return iframe;
}

/** 模拟浏览器将消息转交给当前窗口。 */
function receive(source: Window, data: unknown) {
  window.dispatchEvent(new MessageEvent("message", { source, data }));
}

describe("套件明暗主题契约", () => {
  it("独立运行跟随系统，取消订阅和销毁后停止通知", () => {
    const system = mockSystem();
    const target = document.createElement("section");
    const bridge = createSuiteBridge({ target });
    bridges.push(bridge);
    const listener = vi.fn();
    const unsubscribe = bridge.subscribeTheme(listener);
    expect(listener).toHaveBeenCalledWith({
      theme: "auto",
      resolvedTheme: "light",
      source: "system",
    });
    system(true);
    expect(target.dataset.theme).toBe("dark");
    expect(target.style.colorScheme).toBe("dark");
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    system(false);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(target.dataset.theme).toBe("light");
    bridge.destroy();
    system(true);
    expect(target.dataset.theme).toBe("light");
  });
  it("首次握手和重复切换只发送两字段载荷，保留协议版本及主控解析结果", () => {
    const system = mockSystem();
    const iframe = frame();
    const child = iframe.contentWindow!;
    const parent = frame().contentWindow!;
    const sendReady = vi
      .spyOn(parent, "postMessage")
      .mockImplementation(() => {});
    const sendUpdate = vi
      .spyOn(child, "postMessage")
      .mockImplementation(() => {});
    let theme: SuiteThemePayload = { theme: "auto", resolvedTheme: "dark" };
    const host = createSuiteHostBridge({
      iframe,
      theme: () => ({ ...theme, source: "system" }),
    });
    const target = iframe.contentDocument!;
    const suite = createSuiteBridge({ parentWindow: parent, target });
    bridges.push(suite, host);
    const listener = vi.fn();
    suite.subscribeTheme(listener);
    suite.ready();
    const ready = sendReady.mock.calls[0][0];
    expect(ready).toEqual({
      protocolVersion: 1,
      source: "veydeck-suite",
      type: "suite:lifecycle:ready",
      payload: { capabilities: ["theme"] },
    });
    receive(child, ready);
    expect(sendUpdate).toHaveBeenCalledTimes(1);
    const applyUpdate = () => {
      const message = sendUpdate.mock.calls.at(-1)![0];
      expect(message).toEqual({
        protocolVersion: 1,
        source: "veydeck-host",
        type: "host:theme:update",
        payload: theme,
      });
      receive(parent, message);
      expect(suite.getThemeSnapshot()).toEqual({ ...theme, source: "host" });
      expect(target.documentElement.dataset.theme).toBe(theme.resolvedTheme);
      expect(target.documentElement.style.colorScheme).toBe(
        theme.resolvedTheme,
      );
    };
    applyUpdate();
    system(true);
    system(false);
    expect(listener).toHaveBeenCalledTimes(2);
    for (const mode of ["light", "dark", "light"] as const) {
      theme = { theme: mode, resolvedTheme: mode };
      host.sendTheme();
      applyUpdate();
    }
    expect(listener).toHaveBeenCalledTimes(5);
    suite.destroy();
    receive(
      parent,
      createMessage(
        "veydeck-host",
        SUITE_MESSAGE_TYPES.hostThemeUpdate,
        normalizeTheme("dark"),
      ),
    );
    expect(listener).toHaveBeenCalledTimes(5);
    expect(target.documentElement.dataset.theme).toBe("light");
    host.destroy();
    receive(child, ready);
    expect(sendUpdate).toHaveBeenCalledTimes(4);
  });
  it("无效主题和非父窗口消息不能接管主题，关闭自动应用后仅更新快照", () => {
    const system = mockSystem();
    const parent = frame().contentWindow!;
    const target = document.createElement("section");
    const suite = createSuiteBridge({
      parentWindow: parent,
      target,
      applyTheme: false,
    });
    bridges.push(suite);
    const update = (payload: unknown) =>
      createMessage(
        "veydeck-host",
        SUITE_MESSAGE_TYPES.hostThemeUpdate,
        payload,
      );
    for (const payload of [
      null,
      "dark",
      { theme: "auto" },
      { theme: "blue", resolvedTheme: "dark" },
      { theme: "dark", resolvedTheme: "light" },
    ]) {
      receive(parent, update(payload));
    }
    receive(window, update(normalizeTheme("dark")));
    system(true);
    expect(suite.getThemeSnapshot()).toEqual({
      theme: "auto",
      resolvedTheme: "dark",
      source: "system",
    });
    expect(normalizeTheme("auto")).toEqual({
      theme: "auto",
      resolvedTheme: "dark",
    });
    receive(parent, update(normalizeTheme("light")));
    expect(suite.getThemeSnapshot()).toEqual({
      theme: "light",
      resolvedTheme: "light",
      source: "host",
    });
    expect(target.dataset.theme).toBeUndefined();
    expect(target.style.colorScheme).toBe("");
  });
});
