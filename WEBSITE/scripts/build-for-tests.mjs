/**
 * Compila las dos variantes que prueban los tests: staging (out/, bajo subdirectorio, como GitHub Pages)
 * y producción (out-production/, en la raíz, con el formulario real). Ninguna se publica: la versión
 * publicada se compila en .github/workflows/deploy.yml.
 */
import { execSync } from "node:child_process";
import { rm, rename } from "node:fs/promises";

const build = (env) => execSync("npx next build", { stdio: "inherit", env: { ...process.env, ...env } });

await rm("out-production", { recursive: true, force: true });
build({ NEXT_PUBLIC_SITE_ENV: "production", NEXT_PUBLIC_SITE_URL: "https://phantomprod.com.ar", NEXT_PUBLIC_BASE_PATH: "", NEXT_PUBLIC_FORM_MODE: "live" });
await rename("out", "out-production");
build({ NEXT_PUBLIC_SITE_ENV: "staging", NEXT_PUBLIC_SITE_URL: "https://eggeo-lab.github.io/phantom-producciones", NEXT_PUBLIC_BASE_PATH: "/phantom-producciones", NEXT_PUBLIC_FORM_MODE: "test" });
