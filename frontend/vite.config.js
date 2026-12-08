import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En développement (npm run dev), les appels /api sont redirigés vers le backend Express.
// Au build (npm run build), les fichiers sont écrits dans ../backend/public,
// le dossier que server.js sert déjà avec express.static("public").
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:3000" },
  },
  build: {
    outDir: "../backend/public",
    emptyOutDir: true,
  },
});
