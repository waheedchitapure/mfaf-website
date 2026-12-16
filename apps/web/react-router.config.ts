import type { Config } from "@react-router/dev/config";

// Static site: every page is rendered to HTML at build time (good for SEO and speed).
export default {
  ssr: false,
  basename: process.env.BASE_PATH || "/",
  prerender: ["/", "/donate", "/hi", "/hi/donate", "/ur", "/ur/donate", "/volunteer", "/hi/volunteer", "/ur/volunteer"],
} satisfies Config;
