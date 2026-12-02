import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import fs from "node:fs";
import path from "node:path";

/**
 * Ensures GitHub Pages static SPA compatibility:
 * 1. Copies dist/index.html to dist/404.html so direct /projects reloads resolve properly.
 * 2. Ensures dist/.nojekyll exists to bypass Jekyll processing.
 */
function githubPagesHelper(): Plugin {
  return {
    name: "github-pages-helper",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      const indexPath = path.join(distDir, "index.html");
      const notFoundPath = path.join(distDir, "404.html");
      const noJekyllPath = path.join(distDir, ".nojekyll");

      if (fs.existsSync(indexPath)) {
        fs.copyFileSync(indexPath, notFoundPath);
      }
      if (!fs.existsSync(noJekyllPath)) {
        fs.writeFileSync(noJekyllPath, "");
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [
      tanstackRouter({
        target: "react",
        autoCodeSplitting: false,
      }),
      react(),
      tailwindcss(),
      tsconfigPaths(),
      githubPagesHelper(),
    ],
    base: env["VITE_BASE_PATH"] || (mode === "production" ? "/alwin-vj-portfolio/" : "/"),
    build: {
      outDir: "dist",
      assetsDir: "assets",
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom"],
            router: ["@tanstack/react-router"],
            icons: ["lucide-react"],
          },
        },
      },
    },
  };
});
