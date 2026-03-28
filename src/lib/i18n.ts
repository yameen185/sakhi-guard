import en from "./translations/en.json";
import hi from "./translations/hi.json";

export type Language = "en" | "hi";

const translations = { en, hi } as const;

type TranslationKeys = typeof en;

export function getTranslations(lang: Language): TranslationKeys {
  return translations[lang];
}

export function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current && typeof current === "object" && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path;
    }
  }
  return typeof current === "string" ? current : path;
}
