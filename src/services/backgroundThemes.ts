export type BackgroundThemeValue = "default" | "mint" | "sky" | "apricot" | "lavender" | "midnight";

export const BACKGROUND_THEME_VALUES: BackgroundThemeValue[] = ["default", "mint", "sky", "apricot", "lavender", "midnight"];

export function normalizeBackgroundTheme(value: unknown): BackgroundThemeValue {
  return typeof value === "string" && BACKGROUND_THEME_VALUES.includes(value as BackgroundThemeValue)
    ? value as BackgroundThemeValue
    : "default";
}
