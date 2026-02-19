import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  // Garantiza que solo se carguen .env.[mode] según el modo activo
  envDir: ".",
  envPrefix: "VITE_",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq, req) => {
            const headers = req.headers as Record<string, string | undefined>;
            const authHeader = headers["authorization"] ?? headers["Authorization"];
            if (authHeader) {
              proxyReq.setHeader("Authorization", authHeader);
            }
          });
        },
      },
    },
  },
}));
