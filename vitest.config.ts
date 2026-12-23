import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/e2e/**"],
    environment: "node",
    coverage: {
      provider: "v8",
      // Anche i file che nessun test importa: altrimenti sparirebbero dal conto.
      include: ["game/**/*.ts", "fighter/**/*.ts", "shared/**/*.ts"],
      exclude: ["**/assets/**", "**/*.d.ts"],
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "coverage/web",
      // Soglie solo sulla logica: scene e dialoghi li provano i test E2E, che
      // qui non contano. Un modulo di logica nuovo va aggiunto all'elenco.
      thresholds: {
        "fighter/{battle,config,cpu,duel,exercises,themes}.ts": {
          statements: 90,
          branches: 80,
          functions: 90,
          lines: 90,
        },
        "shared/verify.ts": { statements: 90, branches: 80, functions: 90, lines: 90 },
        "shared/storage.ts": { statements: 90, branches: 80, functions: 90, lines: 90 },
        "game/{campaign,network,progress,verification}/*.ts": {
          statements: 90,
          branches: 80,
          functions: 90,
          lines: 90,
        },
        "game/duel/record.ts": { statements: 90, branches: 80, functions: 90, lines: 90 },
        "game/audio/tracks.ts": { statements: 90, branches: 80, functions: 80, lines: 90 },
      },
    },
  },
});
