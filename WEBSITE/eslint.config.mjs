import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  ...next,
  ...ts,
  { ignores: ["out/**", "out-production/**", ".next/**", "node_modules/**", "test-results/**", "playwright-report/**", "next-env.d.ts"] },
  { rules: { "@next/next/no-img-element": "off" } }, // export estático: usamos <picture> con derivados propios
];

export default config;
