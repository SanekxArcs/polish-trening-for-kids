/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Słówko",
        short_name: "Słówko",
        description: "Polska ortografia i gramatyka dla dzieci z klas 2-4.",
        lang: "pl",
        theme_color: "#7c4dd8",
        background_color: "#faf7fd",
        display: "standalone",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "pwa-512-maskable.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // The recorded words are close to the default limit of 2 MB.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // Everything is precached: one visit online, and the app is whole.
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,bin}"],
        // Nunito also ships Vietnamese and old Cyrillic, which nothing here uses.
        globIgnores: ["**/*vietnamese*", "**/*cyrillic-ext*"],
      },
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // Pure logic is the default. Files that need a DOM opt in with the
    // `@vitest-environment jsdom` docblock, as in the sibling apps.
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    setupFiles: ["./src/test-setup.ts"],
  },
});
