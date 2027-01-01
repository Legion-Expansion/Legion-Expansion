// PA renders its UI with CEF (Chromium 150) and drops CSS it cannot parse
// without a warning. The stylelint-no-unsupported-browser-features plugin
// checks declarations against caniuse for .browserslistrc; the lists below hold
// what Chromium 150 drops that caniuse does not track. All CSS in this repo is
// shipped to PA, so every file gets these rules. The `overrides` block at the
// end turns the legion/theme-class rule, defined below, on for the in-game
// sheets and off for the two main menu sheets.

import stylelint from "stylelint";

const themeClassRule = "legion/theme-class";
const themeClasses = [
  "legionui",
  "mixedui",
  "legion",
  "mixed",
  "legcom",
  "mixcom",
];
const themeClass = new RegExp(
  String.raw`\.(?:${themeClasses.join("|")})(?![\w-])`
);
const themeClassMessages = stylelint.utils.ruleMessages(themeClassRule, {
  rejected: (selector) =>
    `Expected selector "${selector}" to include a Legion theme class (${themeClasses.map((name) => "." + name).join(", ")})`,
});

// The in-game sheets load in every game, whatever the commanders are, so a
// selector without a Legion theme class restyles vanilla games too.
const themeClassPlugin = stylelint.createPlugin(
  themeClassRule,
  () => (root, result) => {
    root.walkRules((rule) => {
      if (
        rule.parent.type === "atrule" &&
        /keyframes$/i.test(rule.parent.name)
      ) {
        return;
      }
      for (const selector of rule.selectors) {
        const counted = selector
          .replace(/\[[^\]]*\]?/g, "")
          .replace(/:not\([^)]*\)?/gi, "");
        if (!themeClass.test(counted)) {
          stylelint.utils.report({
            result,
            ruleName: themeClassRule,
            message: themeClassMessages.rejected(selector),
            node: rule,
            word: selector,
          });
        }
      }
    });
  }
);

export default {
  extends: ["stylelint-config-standard"],
  plugins: ["stylelint-no-unsupported-browser-features", themeClassPlugin],
  rules: {
    "plugin/no-unsupported-browser-features": [
      true,
      {
        severity: "error",
        ignorePartialSupport: false,
      },
    ],

    // Relaxed so the shipped CSS, written for Chrome 40, passes unchanged.
    "alpha-value-notation": "number",
    "color-function-alias-notation": null,
    "color-function-notation": "legacy",
    "property-no-vendor-prefix": [
      true,
      { ignoreProperties: ["/^-webkit-mask/"] },
    ],
    "selector-not-notation": "simple",

    "at-rule-disallowed-list": [
      "custom-media",
      "custom-selector",
      "document",
      "viewport",
    ],
    "property-disallowed-list": [
      "line-clamp",
      "-webkit-backdrop-filter",
      "-webkit-hyphens",
      "/^-webkit-mask-(border|mode|type)/",
      "-webkit-overflow-scrolling",
      "-webkit-text-decoration-color",
    ],
    "function-disallowed-list": ["constant", "cross-fade", "element"],
    "selector-pseudo-class-disallowed-list": [
      "local-link",
      "matches",
      "target-within",
    ],
    "declaration-property-value-disallowed-list": {
      position: ["-webkit-sticky"],
    },
    // --fix unprefixes -webkit-linear-gradient(0deg, ...) without converting
    // the angle, which turns the gradient.
    "value-no-vendor-prefix": [true, { disableFix: true }],

    "selector-class-pattern": [
      "^([a-z][a-z0-9]*)((_|-)[a-z0-9]+)*$",
      {
        message: (selector) =>
          `Expected class selector "${selector}" to be kebab-case or snake_case`,
      },
    ],
    "selector-id-pattern": [
      "^([a-z][a-z0-9]*)((_|-)[a-z0-9]+)*$",
      {
        message: (selector) =>
          `Expected id selector "${selector}" to be kebab-case or snake_case`,
      },
    ],
  },

  overrides: [
    {
      files: ["src/client/ui/mods/com.pa.legion-expansion/css/**/*.css"],
      rules: {
        [themeClassRule]: true,
      },
    },
    // The main menu sheets: start.js loads them only when it also adds .legion
    // to the body, so their selectors cannot apply without the theme.
    {
      files: [
        "src/client/ui/mods/com.pa.legion-expansion/css/legion_buttons.css",
        "src/client/ui/mods/com.pa.legion-expansion/css/start.css",
      ],
      rules: {
        [themeClassRule]: null,
      },
    },
  ],
};
