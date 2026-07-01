import { defineConfig } from "vitest/config";
import path from "path";
import fs from "fs";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const localHttpsKeyPath = path.resolve(__dirname, "certs/umf-local-key.pem");
const localHttpsCertPath = path.resolve(__dirname, "certs/umf-local.pem");

function getLocalHttpsOptions() {
  if (process.env.UMF_LOCAL_HTTPS !== "true") {
    return undefined;
  }

  if (!fs.existsSync(localHttpsKeyPath) || !fs.existsSync(localHttpsCertPath)) {
    throw new Error(
      'Local HTTPS certificates not found. Run "pnpm --filter ui cert:mkcert" first.',
    );
  }

  return {
    key: fs.readFileSync(localHttpsKeyPath),
    cert: fs.readFileSync(localHttpsCertPath),
  };
}

const localHttpsOptions = getLocalHttpsOptions();

const apiProxy = {
  "/api": {
    target: "http://localhost:3000",
    changeOrigin: true,
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "autoUpdate",
      manifest: {
        name: "Ulvila Movie Festival",
        short_name: "UMF",
        description: "Private movie festival app for Ulvila Movie Festival.",
        start_url: "/dashboard",
        scope: "/",
        display: "standalone",
        background_color: "#111827",
        theme_color: "#863bff",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],

  resolve: {
    alias: {
      "@/": path.resolve(__dirname, "src") + "/",
      "@": path.resolve(__dirname, "src"),
    },
  },

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    https: localHttpsOptions,
    proxy: apiProxy,
  },

  preview: {
    host: "0.0.0.0",
    port: 4173,
    strictPort: true,
    https: localHttpsOptions,
    proxy: apiProxy,
  },

  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
});
