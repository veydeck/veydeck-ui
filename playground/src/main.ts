import { createApp, h, ref } from "vue";
import { VeyLocaleProvider } from "@veydeck/vue";
import App from "./App.vue";
import GlassLab from "./GlassLab.vue";
import "@veydeck/tokens/index.css";
import "@veydeck/vue/style.css";
import "./index.css";

const Playground = {
  setup() {
    const locale = ref("zh-CN");

    return () =>
      h(VeyLocaleProvider, { locale: locale.value }, () =>
        h(App, {
          locale: locale.value,
          onToggleLocale: () => {
            locale.value = locale.value === "en-US" ? "zh-CN" : "en-US";
          },
        }),
      );
  },
};

createApp(
  new URLSearchParams(location.search).has("glass") ? GlassLab : Playground,
).mount("#app");
