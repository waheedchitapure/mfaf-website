import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// BASE_PATH is set only for hosting under a sub-folder (GitHub Pages preview).
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  // Pre-bundle up front so the dev server doesn't re-optimize mid-load (which splits React in two).
  optimizeDeps: {
    include: ["react", "react-dom", "react-dom/client", "react-router", "lucide-react", "gsap", "gsap/ScrollTrigger", "lenis", "three", "three/examples/jsm/environments/RoomEnvironment.js"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[\\/]three/.test(id)) return "three";
          if (/node_modules[\\/](gsap|lenis)/.test(id)) return "motion-scroll";
        },
      },
    },
  },
});
