export const frameworks = [
  { value: "vue", label: "Vue" },
  { value: "react", label: "React" },
];

export function switchFramework(value: string | number | null) {
  if (value !== "vue" && value !== "react") return;
  const target = new URL(`../${value}/`, location.href);
  target.search = location.search;
  target.hash = location.hash;
  if (target.href !== location.href) location.assign(target);
}

const themeKey = "veydeck-ui:theme";
export function initialTheme(): "light" | "dark" {
  try {
    return localStorage.getItem(themeKey) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // The current page can still switch themes when storage is disabled.
  }
}
