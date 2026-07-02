import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";

type ColorMode = "light" | "dark";

interface ColorModeContextValue {
  colorMode: ColorMode;
  isDark: boolean;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
}

const COLOR_MODE_STORAGE_KEY = "umf-color-mode";
const DARK_THEME_COLOR = "#08060d";
const LIGHT_THEME_COLOR = "#863bff";

const ColorModeContext = createContext<ColorModeContextValue | undefined>(undefined);

function isColorMode(value: string | null): value is ColorMode {
  return value === "light" || value === "dark";
}

function getPreferredColorMode(): ColorMode {
  if (typeof window === "undefined") return "light";

  try {
    const storedMode = window.localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    if (isColorMode(storedMode)) return storedMode;
  } catch {
    // Ignore unavailable storage and fall back to OS preference.
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyColorMode(mode: ColorMode) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");
  root.dataset.theme = mode;
  root.style.colorScheme = mode;

  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mode === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR);
}

export function ColorModeProvider({ children }: { children: ReactNode }) {
  const [colorMode, setColorModeState] = useState<ColorMode>(getPreferredColorMode);

  useLayoutEffect(() => {
    applyColorMode(colorMode);
    try {
      window.localStorage.setItem(COLOR_MODE_STORAGE_KEY, colorMode);
    } catch {
      // Ignore unavailable storage; the in-memory toggle still works.
    }
  }, [colorMode]);

  const setColorMode = useCallback((mode: ColorMode) => {
    setColorModeState(mode);
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorModeState((mode) => (mode === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo<ColorModeContextValue>(
    () => ({
      colorMode,
      isDark: colorMode === "dark",
      setColorMode,
      toggleColorMode,
    }),
    [colorMode, setColorMode, toggleColorMode],
  );

  return <ColorModeContext.Provider value={value}>{children}</ColorModeContext.Provider>;
}

export function useColorMode() {
  const context = useContext(ColorModeContext);
  if (!context) throw new Error("useColorMode must be used inside ColorModeProvider");
  return context;
}
