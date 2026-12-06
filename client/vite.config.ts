import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, every request that starts with /api is passed on to the
// backend. The browser thinks everything comes from one place, so cookies
// work without any extra CORS setup.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
