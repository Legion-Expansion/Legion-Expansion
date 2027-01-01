import js from "@eslint/js";
import esX from "eslint-plugin-es-x";
import lodash from "eslint-plugin-lodash";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.js"],
    languageOptions: {
      // ES2026 is the newest edition PA's CEF (Chromium 150) runs in full, so later
      // syntax fails to parse even where es-x has no rule for it.
      ecmaVersion: 2026,
      parserOptions: {
        ecmaFeatures: {
          impliedStrict: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.jquery,
        ...globals.amd,
        api: "readonly",
        model: "readonly",
        _: "readonly",
        loc: "readonly",
        locTree: "readonly",
        ko: "readonly",
        engine: "readonly",
        loadCSS: "readonly",
        loadHtml: "readonly",
        loadScript: "readonly",
        Build: "readonly",
        handlers: "readonly",
      },
      sourceType: "script",
    },
    plugins: { js, lodash },
    extends: ["js/recommended", "lodash/v3"],
    rules: {
      curly: ["error", "all"],
      "lodash/prefer-lodash-method": ["error", { ignoreMethods: ["split"] }],
      "no-unused-vars": [
        "error",
        {
          caughtErrors: "none",
        },
      ],
    },
  },
  {
    // Shipped game code runs in PA's CEF (Chromium 150), which has all of ES2026.
    // es-x has no restrict-to-es2026, so this bans what came after it instead.
    files: ["src/**/*.js"],
    plugins: { "es-x": esX },
    rules: {
      ...esX.configs["flat/no-new-in-esnext"].rules,
      ...esX.configs["flat/no-new-in-esnext-intl-api"].rules,
      // Catches the iterator methods chunks, windows, join and includes, which
      // Chromium 150 lacks and the esnext rules of es-x 9.x miss.
      "es-x/no-nonstandard-iterator-prototype-properties": "error",
      // Scene scripts run in sloppy mode, where a function declared in a block
      // also replaces the enclosing function's variable of that name. ESLint
      // parses them as strict, so it cannot see that.
      "es-x/no-block-scoped-functions": "error",
    },
  },
  {
    // es-x 9.x still files these ES2026 features under esnext.
    files: ["src/**/*.js"],
    rules: {
      "es-x/no-array-fromasync": "off",
      "es-x/no-error-iserror": "off",
      "es-x/no-iterator-concat": "off",
      "es-x/no-json-israwjson": "off",
      "es-x/no-json-parse-reviver-context-parameter": "off",
      "es-x/no-json-rawjson": "off",
      "es-x/no-map-prototype-getorinsert": "off",
      "es-x/no-map-prototype-getorinsertcomputed": "off",
      "es-x/no-math-sumprecise": "off",
      "es-x/no-uint8array-frombase64": "off",
      "es-x/no-uint8array-fromhex": "off",
      "es-x/no-uint8array-prototype-setfrombase64": "off",
      "es-x/no-uint8array-prototype-setfromhex": "off",
      "es-x/no-uint8array-prototype-tobase64": "off",
      "es-x/no-uint8array-prototype-tohex": "off",
      "es-x/no-weakmap-prototype-getorinsert": "off",
      "es-x/no-weakmap-prototype-getorinsertcomputed": "off",
      "es-x/no-intl-locale-prototype-firstdayofweek": "off",
      "es-x/no-intl-locale-prototype-getcalendars": "off",
      "es-x/no-intl-locale-prototype-getcollations": "off",
      "es-x/no-intl-locale-prototype-gethourcycles": "off",
      "es-x/no-intl-locale-prototype-getnumberingsystems": "off",
      "es-x/no-intl-locale-prototype-gettextinfo": "off",
      "es-x/no-intl-locale-prototype-gettimezones": "off",
      "es-x/no-intl-locale-prototype-getweekinfo": "off",
    },
  },
  {
    // Scene scripts share one global scope. A top-level let, const or class
    // that another script also declares is a SyntaxError, and that script never runs.
    files: ["src/**/*.js"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Program > VariableDeclaration[kind!='var']",
          message:
            "Scene scripts share one global scope: use var, or declare it inside a function.",
        },
        {
          selector: "Program > ClassDeclaration",
          message:
            "Scene scripts share one global scope: declare the class inside a function.",
        },
      ],
    },
  },
  {
    // Tooling config, not shipped, so not bound by the CEF constraint. The
    // block above targets **/*.js, which does not match .mjs, so this restates
    // js/recommended rather than overriding it.
    files: ["**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
    plugins: { js },
    extends: ["js/recommended"],
    rules: {
      curly: ["error", "all"],
    },
  },
  // Prettier config last to disable conflicting rules
  prettier,
]);
