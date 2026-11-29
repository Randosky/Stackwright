import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import prettier from "eslint-config-prettier/flat";
import jsdoc from "eslint-plugin-jsdoc";
import jsxA11y from "eslint-plugin-jsx-a11y";
import promise from "eslint-plugin-promise";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import sonarjs from "eslint-plugin-sonarjs";
import globals from "globals";
import tseslint from "typescript-eslint";

/** Максимальная длина строки в символах */
const MAX_LINE_LENGTH = 120;
/** Ширина таба в пробелах при подсчёте длины строки */
const TAB_WIDTH = 2;
/** Максимальная вложенность колбэков */
const MAX_NESTED_CALLBACKS = 3;
/** Максимальное количество параметров функции */
const MAX_PARAMS = 3;
/** Максимальная вложенность блоков */
const MAX_DEPTH = 4;

/** Файлы, которые проверяет линтер */
const LINTED_FILES = ["**/*.{js,mjs,cjs,ts,tsx}"];

/** Конфиг ESLint проекта */
export default [
  /** Файлы и папки, которые линтер не проверяет */
  {
    ignores: ["dist/", "sourcemaps/", "coverage/", "**/*.stories.*"],
  },

  /** Рекомендуемые наборы правил */
  js.configs.recommended,
  ...tseslint.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat["jsx-runtime"],
  reactHooks.configs.flat.recommended,
  jsxA11y.flatConfigs.recommended,
  promise.configs["flat/recommended"],
  sonarjs.configs.recommended,

  /** Правила проекта */
  {
    files: LINTED_FILES,
    plugins: {
      jsdoc,
      "@stylistic": stylistic,
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      /** Правила: отключённые из рекомендуемых наборов */
      "react/prop-types": "off",
      "jsx-a11y/anchor-has-content": "off",
      "jsx-a11y/no-autofocus": "off",
      "jsx-a11y/role-supports-aria-props": "off",
      "jsx-a11y/tabindex-no-positive": "off",
      "sonarjs/no-duplicate-string": "off",
      "sonarjs/no-nested-switch": "off",
      "sonarjs/parameterized-tests": "off",
      "no-empty-pattern": "off",
      "no-fallthrough": "off",
      "no-irregular-whitespace": "off",
      "no-shadow-restricted-names": "off",

      /** Правила: возможные ошибки */
      "no-constant-binary-expression": "warn",
      "no-magic-numbers": "off",
      "@typescript-eslint/no-magic-numbers": [
        "error",
        {
          ignore: [0, 1, 2, -1, 100],
          ignoreArrayIndexes: true,
          ignoreNumericLiteralTypes: true,
          ignoreTypeIndexes: true,
        },
      ],

      /** Правила: лучшие практики */
      "dot-notation": "error",
      eqeqeq: "error",
      "no-alert": "error",
      "no-else-return": "error",
      "no-eq-null": "error",
      "no-eval": "error",
      "no-object-constructor": "error",

      /** Правила: имена и переменные */
      camelcase: ["error", { properties: "never", ignoreDestructuring: true }],
      "consistent-this": ["error", "self"],
      "new-cap": "error",
      "sort-vars": ["error", { ignoreCase: true }],

      /** Правила: функции только стрелочные, кроме методов объектов и классов */
      "func-style": ["error", "expression"],
      "prefer-arrow-callback": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector:
            ":not(MethodDefinition, Property[method=true], Property[kind='get'], Property[kind='set'])" +
            " > FunctionExpression",
          message: "Используйте стрелочную функцию",
        },
      ],

      /** Правила: стиль кода, который не делает Prettier */
      "no-inline-comments": "error",
      "no-lonely-if": "error",
      "no-nested-ternary": "error",
      "@stylistic/spaced-comment": ["error", "always", { block: { exceptions: ["-+*"] } }],
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: ["const", "let"], next: "*" },
        { blankLine: "any", prev: ["const", "let"], next: ["const", "let"] },
        { blankLine: "always", prev: "*", next: "if" },
        { blankLine: "always", prev: ["case", "default"], next: "*" },
      ],

      /** Правила: размер и вложенность */
      "max-depth": ["error", MAX_DEPTH],
      "max-nested-callbacks": ["error", MAX_NESTED_CALLBACKS],
      "max-params": ["error", MAX_PARAMS],
      "no-bitwise": "off",

      /** Правила: React */
      "react-hooks/exhaustive-deps": "error",
      "react/no-array-index-key": "error",
      "react/jsx-no-literals": ["error", { noStrings: true, ignoreProps: true }],

      /** Правила: TypeScript */
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": "allow-with-description",
          "ts-ignore": "allow-with-description",
          "ts-nocheck": "allow-with-description",
        },
      ],

      /** Правила: JSDoc */
      "jsdoc/check-tag-names": ["warn", { definedTags: ["component", "effect", "ref", "hook"] }],
      "jsdoc/require-param": "warn",
      "jsdoc/require-returns": "warn",
    },
  },

  /** Глобальные переменные браузера для кода приложения */
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.browser,
    },
  },

  /** Глобальные переменные Node.js для конфигов и скриптов */
  {
    files: ["*.{js,mjs,cjs,ts}", "config/**/*.ts", "scripts/**/*.ts"],
    languageOptions: {
      globals: globals.node,
    },
  },

  /** JSDoc: смягчённые правила для UI-компонентов — достаточно описания над экспортом */
  {
    files: ["src/{pages,layout,components,ui}/**/*.tsx"],
    rules: {
      "jsdoc/require-jsdoc": ["warn", { publicOnly: true, require: { ArrowFunctionExpression: true } }],
      "jsdoc/require-param": "off",
      "jsdoc/require-returns": "off",
    },
  },

  /** JSDoc: строгие правила для сервисов, хуков и API — обязательны описание, @param и @returns */
  {
    files: ["src/{services,hooks,utils}/**/*.ts", "src/store/**/api/*.ts", "**/*.service.ts"],
    rules: {
      "jsdoc/require-jsdoc": ["warn", { publicOnly: true, require: { ArrowFunctionExpression: true } }],
      "jsdoc/require-returns": ["warn", { forceRequireReturn: true }],
    },
  },

  /** Тесты: эталонные числа пишутся прямо в проверках, а JSDoc у тестовых помощников не обязателен */
  {
    files: ["src/**/*.test.ts"],
    rules: {
      "@typescript-eslint/no-magic-numbers": "off",
      "jsdoc/require-jsdoc": "off",
      "jsdoc/require-param": "off",
      "jsdoc/require-returns": "off",
    },
  },

  /** Отключает правила, которые конфликтуют с Prettier */
  prettier,

  /**
   * Возвращает ограничение длины строки, которое отключил eslint-config-prettier:
   * Prettier не переносит комментарии и длинные строки
   */
  {
    files: LINTED_FILES,
    rules: {
      "@stylistic/max-len": [
        "error",
        MAX_LINE_LENGTH,
        TAB_WIDTH,
        { ignorePattern: "^import\\s.+\\sfrom\\s.+;$", ignoreUrls: true },
      ],
    },
  },
];
