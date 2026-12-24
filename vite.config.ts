import { defineConfig } from "vite";

/**
 * Il gioco vive in `game/` e legge i contenuti da `content/campaign.json`.
 * In sviluppo `/api` va al backend FastAPI (verifica SymPy); online, su GitHub
 * Pages, il backend non c'è e il gioco usa la verifica di prova locale.
 */
export default defineConfig({
  root: "game",
  base: "./",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    target: "es2022",
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    // Vale per ogni indirizzo che inizia così: in `game/` non può esserci una cartella `api/`.
    proxy: {
      "/api": "http://127.0.0.1:8000",
    },
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
