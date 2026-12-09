import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // User text always renders as text (NFR-13).
      "react/no-danger": "error",
      // Import icons one by one: `import { Plus } from "lucide-react"` (PERF-42).
      // No namespace import, no `icons` map, no dist or dynamic entry points.
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "lucide-react",
              importNames: ["icons", "default"],
              message: "Import icons one by one from lucide-react (PERF-42).",
            },
          ],
          patterns: [
            {
              group: ["lucide-react/dist/*", "lucide-react/dynamic*"],
              message: "Import icons one by one from lucide-react (PERF-42).",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated contract output (PRD 13.5): never edited by hand.
    "src/api/generated/**",
    // Other agent sessions' git worktrees.
    ".claude/**",
  ]),
]);

export default eslintConfig;
