import { defineConfig } from "vite";

/**
 * Deriv Fighter: progetto separato dal gioco, nella stessa repository per
 * riusare il motore matematico (`game/verify.ts`, `game/keyboard.ts`) e i
 * contenuti verificati con SymPy (`content/fighter.json`). Non è pubblicato
 * con il Palazzo: la build va in `dist-fighter/`.
 */
export default defineConfig({
  root: "fighter",
  base: "./",
  build: {
    outDir: "../dist-fighter",
    emptyOutDir: true,
    target: "es2022",
  },
  server: {
    host: "0.0.0.0",
    port: 5174,
  },
  preview: {
    host: "0.0.0.0",
    port: 4174,
  },
});
