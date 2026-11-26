export type BackgroundThemeValue = "default" | "mint" | "sky" | "apricot" | "lavender" | "midnight";

export const BACKGROUND_THEME_OPTIONS: Array<{ value: BackgroundThemeValue; label: string }> = [
  { value: "default", label: "默认工作台" },
  { value: "mint", label: "薄荷绿" },
  { value: "sky", label: "天空蓝" },
  { value: "apricot", label: "暖杏" },
  { value: "lavender", label: "薰衣草" },
  { value: "midnight", label: "深夜" },
];

export const BACKGROUND_THEME_VALUES: BackgroundThemeValue[] = BACKGROUND_THEME_OPTIONS.map((background) => background.value);

export function normalizeBackgroundTheme(value: unknown): BackgroundThemeValue {
  return typeof value === "string" && BACKGROUND_THEME_VALUES.includes(value as BackgroundThemeValue)
    ? value as BackgroundThemeValue
    : "default";
}
