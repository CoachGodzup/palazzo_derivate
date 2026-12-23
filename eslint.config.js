import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { importX } from "eslint-plugin-import-x";
import tseslint from "typescript-eslint";

/**
 * Chi può importare che cosa. Le dipendenze vanno in una sola direzione:
 * `game` → `fighter` → `shared`, mai al contrario. Dentro `game/`, le regole
 * del gioco e l'accesso ai dati non sanno come si presentano: niente DOM.
 */
const LAYERS = [
  {
    target: "./shared",
    from: ["./game", "./fighter"],
    message: "shared/ è la base comune: non dipende da game/ né da fighter/.",
  },
  {
    target: "./fighter",
    from: "./game",
    // Font, suoni e azzeramento degli stili sono gli stessi file del gioco.
    except: ["./assets", "./styles/base.css"],
    message: "Il motore di Derivator non conosce il Palazzo.",
  },
  {
    target: ["./game/campaign", "./game/progress", "./game/api", "./game/verification"],
    from: "./game",
    except: ["./campaign", "./progress", "./api", "./verification"],
    message: "Regole e dati non dipendono dall'interfaccia: passa ciò che serve da fuori.",
  },
];

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/",
      "dist/",
      "dist-fighter/",
      ".claude/",
      "coverage/",
      "playwright-report/",
      "test-results/",
      ".cache/",
      "**/.venv/",
      "artifacts/",
      "server/",
      "content/",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.ts"],
    extends: [
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      "import-x/resolver-next": [createTypeScriptImportResolver()],
    },
    rules: {
      // Correttezza
      eqeqeq: ["error", "smart"],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-param-reassign": "error",
      "@typescript-eslint/no-shadow": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      // I numeri nei template sono la norma in un gioco che scrive SVG.
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // `element<HTMLDialogElement>(id)`: come `querySelector<T>`, il tipo lo sa chi chiama.
      "@typescript-eslint/no-unnecessary-type-parameters": "off",
      // `void el.offsetWidth` forza il ricalcolo e fa ripartire un'animazione.
      "@typescript-eslint/no-meaningless-void-operator": "off",
      // Il costruttore di MathLive sostituisce quello globale: il cast è voluto.
      "@typescript-eslint/no-unsafe-class-instance-assignment": "off",

      // Leggibilità
      curly: ["error", "multi-line"],
      "no-else-return": "error",
      "no-nested-ternary": "error",
      "object-shorthand": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
      // `false || x` e `false ?? x` danno risultati diversi.
      "@typescript-eslint/prefer-nullish-coalescing": [
        "error",
        { ignorePrimitives: { boolean: true } },
      ],
      "@typescript-eslint/no-unnecessary-condition": [
        "error",
        { allowConstantLoopConditions: "only-allowed-literals" },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      complexity: ["error", { max: 18, variant: "modified" }],
      "max-depth": ["error", 4],

      // Moduli
      "import-x/no-cycle": "error",
      "import-x/no-default-export": "error",
      // `file.svg` e `file.svg?raw` sono due cose diverse: l'indirizzo e il contenuto.
      "import-x/no-duplicates": ["error", { considerQueryString: true }],
      "import-x/no-restricted-paths": ["error", { zones: LAYERS }],
      "import-x/order": [
        "error",
        {
          groups: ["builtin", "external", "parent", "sibling", "index"],
          alphabetize: { order: "asc", caseInsensitive: true },
          "newlines-between": "never",
        },
      ],
    },
  },
  {
    files: ["**/*.config.ts"],
    rules: { "import-x/no-default-export": "off" },
  },
  {
    // Nei test un `!` che fallisce è già un test fallito.
    files: ["tests/**/*.ts"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-unnecessary-condition": "off",
      "@typescript-eslint/no-misused-spread": "off",
    },
  },
  prettier,
);
