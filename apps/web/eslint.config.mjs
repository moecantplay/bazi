import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: ["out/**", ".next/**", "next-env.d.ts", "e2e/**", "playwright-report/**", "src/themes/*/*.d.ts", "src/themes/*/*.doc.mjs"]
  }
];

export default config;
