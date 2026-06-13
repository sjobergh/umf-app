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
        "ui.bg": { value: "#fbfaf9" },
        "ui.bg.canvas": { value: "#f4f1ee" },
        "ui.bg.hover": { value: "#eee8e3" },
        "ui.surface": { value: "#ffffff" },
        "ui.surface.muted": { value: "#f7f4f1" },
        "ui.text": { value: "#393240" },
        "ui.text.muted": { value: "#5a5262" },
        "ui.text.heading": { value: "#08060d" },
        "ui.border": { value: "#ddd4cc" },
        "ui.border.strong": { value: "#c9bfc0" },
        "ui.accent": { value: "#8c52ff" },
        "ui.accent.hover": { value: "#7440df" },
        "ui.accent.text": { value: "#ffffff" },
        "ui.accent.bg": { value: "#efe6ff" },
        "ui.accent.border": { value: "#c8adff" },
        "ui.sidebar.bg": { value: "#100c18" },
        "ui.sidebar.text": { value: "#f6f1ff" },
        "ui.sidebar.muted": { value: "#c9bfcf" },
        "ui.sidebar.hover": { value: "rgba(255, 255, 255, 0.10)" },
        "ui.navbar.bg": { value: "rgba(251, 250, 249, 0.94)" },
        "ui.navbar.border": { value: "#ddd4cc" },
        "ui.overlay": { value: "rgba(8, 6, 13, 0.62)" },
      },
    },
  },
});

export const system = createSystem(mergeConfigs(defaultConfig, customConfig));
