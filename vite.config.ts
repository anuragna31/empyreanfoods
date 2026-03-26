import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
    server: {
        host: "::",
        port: 8080,
        // optional: allow dev server asset requests from other hosts
        cors: true,
        // Proxy API calls to your local Laravel Herd backend
        proxy: {
            // forward any request starting with /api to your backend
            '/api': {
                // target: 'https://admin.empyreanfood.com/api',
                target: 'http://backend.test/api',
                changeOrigin: true,
                secure: false, // set true if backend uses valid HTTPS; false works with http
                rewrite: (path) => path.replace(/^\/api/, '/api'), // optional, keeps same path
                // If you need to tweak cookies, you can add cookieDomainRewrite:
                // cookieDomainRewrite: "localhost"
            }
        }
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.ts'],
    },
}));
