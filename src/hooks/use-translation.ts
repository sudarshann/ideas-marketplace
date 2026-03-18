import { useUIStore } from "@/stores/ui-store";
import translations, { type TranslationKey } from "@/lib/i18n/translations";

export function useTranslation() {
  const language = useUIStore((s) => s.language);

  function t(key: TranslationKey): string {
    return translations[language][key] ?? key;
  }

  return { t, language };
}
