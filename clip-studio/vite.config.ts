import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative addresses, so the app works at / and in a folder such as /clip-studio/.
  base: "./",
  plugins: [react()],
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 900,
    // Libraries change rarely, so phones can keep them when only the app changes.
    rollupOptions: { output: { manualChunks: { three: ["three"], supabase: ["@supabase/supabase-js"], react: ["react", "react-dom", "react-dom/client"] } } },
  },
});
