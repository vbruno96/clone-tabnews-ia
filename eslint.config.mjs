import vitest from "@vitest/eslint-plugin";
import nextConfig from "eslint-config-next/core-web-vitals";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = [
  ...nextConfig,
  {
    files: ["tests/**/*.test.js"],
    ...vitest.configs.recommended,
  },
  prettierConfig,
];

export default eslintConfig;
