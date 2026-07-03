import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { languageLocales, translations, type Language } from "./translations";

const storageKey = "umf.language";

export type TranslationParams = Record<string, string | number | boolean | null | undefined>;

export type LocalizationContextValue = {
  language: Language;
  locale: string;
  setLanguage: (language: Language) => void;
  t: (key: string, params?: TranslationParams) => string;
};

const LocalizationContext = createContext<LocalizationContextValue | null>(null);

function isLanguage(value: string | null | undefined): value is Language {
  return value === "en" || value === "fi";
}

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";

  const stored = window.localStorage.getItem(storageKey);
  if (isLanguage(stored)) return stored;

  const browserLanguage = window.navigator.language.toLowerCase();
  return browserLanguage.startsWith("fi") ? "fi" : "en";
}

function interpolate(value: string, params?: TranslationParams): string {
  if (!params) return value;

  return value.replace(/{{\s*(\w+)\s*}}/g, (match, name: string) => {
    const replacement = params[name];
    return replacement === null || replacement === undefined ? match : String(replacement);
  });
}

export function LocalizationProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    window.localStorage.setItem(storageKey, nextLanguage);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LocalizationContextValue>(() => {
    const locale = languageLocales[language];

    return {
      language,
      locale,
      setLanguage,
      t: (key, params) => interpolate(translations[language][key] ?? key, params),
    };
  }, [language]);

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
}

export function useLocalization(): LocalizationContextValue {
  const context = useContext(LocalizationContext);
  if (!context) throw new Error("useLocalization must be used inside LocalizationProvider");
  return context;
}
