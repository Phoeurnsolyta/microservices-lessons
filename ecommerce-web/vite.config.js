import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
      react(),
      tailwindcss()
  ],
  server: {
    port: 3000,
    host: "0.0.0.0",
    proxy: {

      "/api": {
        target: "http://localhost:9999",
        changeOrigin: true,
      },
      "/oauth2": {
        target: "http://localhost:9999",
        changeOrigin: true,
      },
      "/login": {
        target: "http://localhost:9999",
        changeOrigin: true,
      },
      "/logout": {
        target: "http://localhost:9999",
        changeOrigin: true,
      },
    },
  },
});