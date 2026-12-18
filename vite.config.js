import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default {
  plugins: [
    tailwind(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Mehfil • Vocal Studio",
        short_name: "Mehfil",
        start_url: "/",
        display: "standalone",
        theme_color: "#10101b",
        background_color: "#10101b",
        icons: [192, 512].map((n) => ({
          src: "/icon" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{js,css,svg,png,html,woff2}"],
        navigateFallback: "/index.html",
      },
    }),
  ],
};
