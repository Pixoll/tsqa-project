import * as js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import a11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tsEslint from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    "dist",
    "src/api/client",
    "src/api/core",
    "src/api/client.gen.ts",
    "src/api/sdk.gen.ts",
    "src/api/types.gen.ts",
  ]),
  js.configs.recommended,
  tsEslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
  },
  tsEslint.configs.stylisticTypeChecked,
  react.configs.flat.recommended,
  reactHooks.configs.flat["recommended-latest"],
  reactRefresh.configs.vite,
  a11y.flatConfigs.strict,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "@stylistic": stylistic,
    },
    languageOptions: {
      ecmaVersion: 2024,
      globals: globals.browser,
    },
    rules: {
      "eol-last": ["error", "always"],
      "max-len": ["warn", {
        code: 120,
      }],
      "react/react-in-jsx-scope": "off",
      "react-refresh/only-export-components": ["error", {
        allowExportNames: ["useActiveWorkout", "useAuth"],
      }],
      "@stylistic/semi": ["error", "always"],
      "@typescript-eslint/consistent-type-definitions": ["warn", "type"],
      "@typescript-eslint/restrict-template-expressions": ["error", {
        allowNumber: true,
      }],
    },
  },
);
