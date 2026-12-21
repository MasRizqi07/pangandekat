import ts from "typescript-eslint";
export default ts.config(
  {
    ignores: [
      "**/dist/**",
      "**/.next/**",
      "**/generated/**",
      "**/next-env.d.ts",
      "**/.private/**",
      "test-results/**",
    ],
  },
  ...ts.configs.recommended,
);
