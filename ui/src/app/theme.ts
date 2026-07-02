import {
  createSystem,
  defaultConfig,
  defineConfig,
  mergeConfigs,
} from "@chakra-ui/react";

// Palette sampled from ui/src/assets PNG/SVG artwork:
// purple #8c52ff, deep black #000000/#08060d, warm background #fbfaf9,
// white #ffffff, muted gray #999999, shadow purple #543199.
const customConfig = defineConfig({
  globalCss: {
    "html, body": {
      bg: "ui.bg",
      color: "ui.text",
    },
    "::selection": {
      bg: "brand.200",
      color: "ink.950",
    },
  },
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#f6f1ff" },
          100: { value: "#eadcff" },
          200: { value: "#d6bdff" },
          300: { value: "#bd91ff" },
          400: { value: "#a76cff" },
          500: { value: "#8c52ff" },
          600: { value: "#7440df" },
          700: { value: "#5f34b7" },
          800: { value: "#543199" },
          900: { value: "#351d66" },
          950: { value: "#21113f" },
        },
        ink: {
          50: { value: "#fbfaf9" },
          100: { value: "#f4f1ee" },
          200: { value: "#e8e2dc" },
          300: { value: "#d6cec7" },
          400: { value: "#b8afa8" },
          500: { value: "#7a7280" },
          600: { value: "#5a5262" },
          700: { value: "#393240" },
          800: { value: "#1d1826" },
          900: { value: "#100c18" },
          950: { value: "#08060d" },
        },
        umf: {
          50: { value: "#f6f1ff" },
          100: { value: "#eadcff" },
          200: { value: "#d6bdff" },
          300: { value: "#bd91ff" },
          400: { value: "#a76cff" },
          500: { value: "#8c52ff" },
          600: { value: "#7440df" },
          700: { value: "#5f34b7" },
          800: { value: "#543199" },
          900: { value: "#351d66" },
          950: { value: "#21113f" },
        },
      },
      radii: {
        lg: { value: "12px" },
        xl: { value: "16px" },
        "2xl": { value: "22px" },
      },
      shadows: {
        soft: { value: "0 18px 50px rgba(33, 17, 63, 0.10)" },
        glow: { value: "0 22px 70px rgba(140, 82, 255, 0.22)" },
      },
    },
    semanticTokens: {
      colors: {
        "ui.bg": { value: { base: "#fbfaf9", _dark: "#08060d" } },
        "ui.bg.canvas": { value: { base: "#f4f1ee", _dark: "#100c18" } },
        "ui.bg.gradient": {
          value: {
            base: "linear-gradient(145deg, #fbfaf9 0%, #f4f1ee 52%, #efe6ff 100%)",
            _dark: "linear-gradient(145deg, #08060d 0%, #100c18 52%, #21113f 100%)",
          },
        },
        "ui.bg.hover": { value: { base: "#eee8e3", _dark: "#21113f" } },
        "ui.surface": { value: { base: "#ffffff", _dark: "#14101c" } },
        "ui.surface.muted": { value: { base: "#f7f4f1", _dark: "#1d1826" } },
        "ui.text": { value: { base: "#393240", _dark: "#e8e2dc" } },
        "ui.text.muted": { value: { base: "#5a5262", _dark: "#c9bfcf" } },
        "ui.text.heading": { value: { base: "#08060d", _dark: "#ffffff" } },
        "ui.border": { value: { base: "#ddd4cc", _dark: "#2b2236" } },
        "ui.border.strong": { value: { base: "#c9bfc0", _dark: "#4a3c5f" } },
        "ui.accent": { value: { base: "#8c52ff", _dark: "#a76cff" } },
        "ui.accent.hover": { value: { base: "#7440df", _dark: "#bd91ff" } },
        "ui.accent.text": { value: "#ffffff" },
        "ui.accent.bg": { value: { base: "#efe6ff", _dark: "#21113f" } },
        "ui.accent.border": { value: { base: "#c8adff", _dark: "#543199" } },
        "ui.sidebar.bg": { value: { base: "#100c18", _dark: "#050308" } },
        "ui.sidebar.text": { value: "#f6f1ff" },
        "ui.sidebar.muted": { value: { base: "#c9bfcf", _dark: "#d6bdff" } },
        "ui.sidebar.hover": { value: "rgba(255, 255, 255, 0.10)" },
        "ui.navbar.bg": { value: { base: "rgba(251, 250, 249, 0.94)", _dark: "rgba(8, 6, 13, 0.90)" } },
        "ui.navbar.border": { value: { base: "#ddd4cc", _dark: "#2b2236" } },
        "ui.overlay": { value: { base: "rgba(8, 6, 13, 0.62)", _dark: "rgba(0, 0, 0, 0.72)" } },
        "ui.success.bg": { value: { base: "#ecfdf3", _dark: "#052e1a" } },
        "ui.success.border": { value: { base: "#bbf7d0", _dark: "#166534" } },
        "ui.success.text": { value: { base: "#166534", _dark: "#bbf7d0" } },
        "ui.error.bg": { value: { base: "#fef2f2", _dark: "#3f0a0a" } },
        "ui.error.border": { value: { base: "#fecaca", _dark: "#991b1b" } },
        "ui.error.text": { value: { base: "#991b1b", _dark: "#fecaca" } },
        "ui.warning.bg": { value: { base: "#fff7ed", _dark: "#3f2108" } },
        "ui.warning.border": { value: { base: "#fed7aa", _dark: "#9a3412" } },
        "ui.warning.text": { value: { base: "#9a3412", _dark: "#fed7aa" } },
        "ui.info.bg": { value: { base: "#eff6ff", _dark: "#0b2545" } },
        "ui.info.border": { value: { base: "#bfdbfe", _dark: "#1d4ed8" } },
        "ui.info.text": { value: { base: "#1e3a8a", _dark: "#bfdbfe" } },
      },
    },
  },
});

export const system = createSystem(mergeConfigs(defaultConfig, customConfig));
