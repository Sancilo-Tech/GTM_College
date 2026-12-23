import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import { resolve } from "path";
import type { ServerResponse } from "http";

export default defineConfig({
  root: "frontend",
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    TanStackRouterVite({
      routesDirectory: "./src/routes",
      generatedRouteTree: "./src/routeTree.gen.ts",
      // Each page's screen is built as its own file and fetched on first
      // visit, so a visitor to the home page never downloads the admin panel.
      autoCodeSplitting: true,
    }),
    viteReact(),
  ],
  resolve: {
    alias: { "@": resolve(__dirname, "frontend/src") },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Libraries change far less often than pages; kept in their own files
        // they stay in the browser cache across deployments.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
          if (id.includes("node_modules/@tanstack/")) return "tanstack";
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(id)) return "motion";
          // One file for every icon in use, instead of a tiny request per icon.
          if (id.includes("node_modules/lucide-react/")) return "icons";
        },
      },
    },
  },
  server: {
    host: "::",
    port: Number(process.env.VITE_PORT ?? 8080),
    proxy: {
      "/api": {
        target: `http://localhost:${process.env.API_PORT ?? 3001}`,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("error", (err, _req, res) => {
            console.error("[proxy error]", err.message);
            const sres = res as ServerResponse;
            if (!sres.headersSent) {
              sres.writeHead(502, { "Content-Type": "application/json" });
              sres.end(JSON.stringify({ message: "API server unavailable" }));
            }
          });
        },
      },
    },
  },
});
