import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
export default defineConfig(function (_a) {
    var mode = _a.mode;
    return ({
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
                    configure: function (proxy) {
                        proxy.on("proxyReq", function (proxyReq, req) {
                            var _a;
                            var headers = req.headers;
                            var authHeader = (_a = headers["authorization"]) !== null && _a !== void 0 ? _a : headers["Authorization"];
                            if (authHeader) {
                                proxyReq.setHeader("Authorization", authHeader);
                            }
                        });
                    },
                },
            },
        },
    });
});
