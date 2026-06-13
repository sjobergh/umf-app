import {
  createSystem,
  defaultConfig,
  mergeConfigs,
} from "@chakra-ui/react";

// Colors extracted from assets directory SVGs
// Primary: #8c52ff (purple - consistent across all SVGs)
// Background: #fbfaf9 (warm light)

const customConfig = {
  theme: {
    tokens: {
      colors: {
        umf: {
          50: "#f5eeff",
          100: "#e9d9fe",
          200: "#d4b3fd",
          300: "#b87efb",
          400: "#9d4bf8",
          500: "#8c52ff", // primary
          600: "#7a3de6",
          700: "#652ec0",
          800: "#502399",
          900: "#3c1a73",
          950: "#220f44",
        },
        warm: {
          50: "#fbfaf9", // background
          100: "#f4f3ec", // code bg
          200: "#e5e4e7", // border
          300: "#d1cfd6",
          400: "#a8a4b3",
          500: "#6b6375", // text
          600: "#4a4356",
          700: "#332d3f",
          800: "#1f1b2b",
          900: "#0f0c18",
          950: "#08060d", // heading text
        },
        "ui-bg": "#fbfaf9",
        "ui-bg-hover": "#f4f3ec",
        "ui-text": "#6b6375",
        "ui-text-heading": "#08060d",
        "ui-border": "#e5e4e7",
        "ui-accent": "#8c52ff",
        "ui-accent-bg": "rgba(140, 82, 255, 0.1)",
        "ui-accent-border": "rgba(140, 82, 255, 0.5)",
        "ui-sidebar-bg": "#f4f3ec",
        "ui-navbar-bg": "#fbfaf9",
        "ui-navbar-border": "#e5e4e7",
        "ui-overlay": "rgba(8, 6, 13, 0.4)",
      },
      radii: {
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },
    },
    semanticTokens: {
      colors: {
        "ui.bg": "var(--ui-bg)",
        "ui.bg.hover": "var(--ui-bg-hover)",
        "ui.text": "var(--ui-text)",
        "ui.text.heading": "var(--ui-text-heading)",
        "ui.border": "var(--ui-border)",
        "ui.accent": "var(--ui-accent)",
        "ui.accent.bg": "var(--ui-accent-bg)",
        "ui.accent.border": "var(--ui-accent-border)",
        "ui.sidebar.bg": "var(--ui-sidebar-bg)",
        "ui.navbar.bg": "var(--ui-navbar-bg)",
        "ui.navbar.border": "var(--ui-navbar-border)",
        "ui.overlay": "var(--ui-overlay)",
      },
    },
  },
};

export const system = mergeConfigs(defaultConfig, customConfig);
