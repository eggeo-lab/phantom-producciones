import { expect, hit, jump, scrollThrough, test } from "./helpers";

test("la raíz lleva al idioma del navegador y conserva el subdirectorio", async ({ page }) => {
  await page.goto("./");
  await page.waitForURL(/\/es\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tu canción");
});

test.describe("navegador en inglés", () => {
  test.use({ locale: "en-US" });
  test("la raíz abre /en/ y después respeta la preferencia guardada", async ({ page }) => {
    await page.goto("./");
    await page.waitForURL(/\/en\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your song");
    await page.evaluate(() => localStorage.setItem("phantom:lang", "es"));
    await page.goto("./");
    await page.waitForURL(/\/es\/$/);
  });
});

test("cambiar de idioma conserva la sección y recuerda la elección", async ({ page, isMobile }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  await jump(page, "#servicios", 200);
  if (isMobile) { await page.evaluate(() => window.scrollBy(0, -40)); await hit(page.locator("header .hdr__menu")); await hit(page.locator(".menu .lang a[hreflang=en]")); }
  else { await page.evaluate(() => window.scrollBy(0, -40)); await hit(page.locator("header .lang a[hreflang=en]")); }
  await page.waitForURL(/\/en\/#servicios$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#servicios h2")).toBeInViewport();
  expect(await page.evaluate(() => localStorage.getItem("phantom:lang"))).toBe("en");
});

test("todos los enlaces internos tienen destino y los externos son seguros", async ({ page }) => {
  for (const lang of ["es", "en"]) {
    await page.goto(`${lang}/`);
    const links = await page.$$eval("a[href]", (as) => as.map((a) => ({ href: a.getAttribute("href")!, rel: a.getAttribute("rel") ?? "", target: a.getAttribute("target"), ok: !a.getAttribute("href")!.startsWith("#") || !!document.getElementById(a.getAttribute("href")!.slice(1)) })));
    expect(links.filter((l) => !l.ok)).toEqual([]);
    for (const l of links.filter((x) => x.target === "_blank")) expect(l.rel).toContain("noopener");
    const base = new URL(page.url()).pathname.replace(/(es|en)\/$/, "");
    for (const href of new Set(links.map((l) => l.href).filter((h) => h.startsWith("/")))) {
      expect(href.startsWith(base), href).toBe(true);
      expect((await page.request.get(new URL(href, page.url()).href)).status(), href).toBe(200);
    }
  }
});

test("la navegación lleva a cada sección", async ({ page, isMobile }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  if (isMobile) {
    const open = page.locator("header .hdr__menu");
    await hit(open);
    await expect(page.locator(".menu")).toBeVisible();
    await hit(page.locator(".menu li a[href='#equipo']"));
    await expect(page.locator(".menu")).toBeHidden();
  } else await hit(page.locator(".hdr__nav a[href='#equipo']"));
  await expect(page.locator("#equipo h2")).toBeInViewport({ timeout: 8000 });
});

test("el menú móvil se cierra con Escape y devuelve el foco", async ({ page, isMobile }) => {
  test.skip(!isMobile, "solo móvil");
  await page.goto("es/");
  const open = page.locator("header .hdr__menu");
  await hit(open);
  await expect(page.locator(".menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".menu")).toBeHidden();
  await expect(open).toBeFocused();
});

test("las imágenes cargan al recorrer la página", async ({ page }) => {
  await page.goto("es/");
  await scrollThrough(page);
  await page.waitForLoadState("networkidle");
  const broken = await page.$$eval("img", (is) => is.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc));
  expect(broken).toEqual([]);
});

test("el acordeón de preguntas abre una por vez", async ({ page }) => {
  await page.goto("es/");
  const items = page.locator("#faq details");
  await hit(items.nth(0).locator("summary"));
  await expect(items.nth(0)).toHaveAttribute("open", "");
  await hit(items.nth(2).locator("summary"));
  await expect(items.nth(2)).toHaveAttribute("open", "");
  await expect(items.nth(0)).not.toHaveAttribute("open", "");
});

test("404 y privacidad", async ({ page }) => {
  expect((await page.goto("no-existe/"))!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("sombras");
  await page.goto("es/privacidad/");
  await hit(page.locator(".lang a[hreflang=en]").first());
  await page.waitForURL(/\/en\/privacy\/$/);
});

test("staging no se indexa ni se declara definitivo", async ({ page, baseURL }) => {
  test.skip(!!process.env.SITE_URL, "la web publicada sí se indexa");
  for (const path of ["./", "es/", "en/", "es/privacidad/"]) {
    const html = await (await page.request.get(new URL(path, baseURL).href)).text();
    expect(html, path).toMatch(/<meta name="robots" content="noindex, nofollow/);
    expect(html, path).not.toContain('rel="canonical"');
    expect(html, path).not.toContain("googletagmanager");
  }
});

test("el menú superior vuelve aunque se suba despacio", async ({ page }) => {
  await page.goto("es/");
  await page.waitForLoadState("networkidle");
  await jump(page, "#servicios", 200);
  await expect(page.locator("header.hdr")).toHaveAttribute("data-state", "hidden");
  await page.evaluate(async () => { for (let i = 0; i < 20; i++) { window.scrollBy({ top: -2, behavior: "instant" }); await new Promise(requestAnimationFrame); } });
  await expect(page.locator("header.hdr")).toHaveAttribute("data-state", "bar");
});

test("la página responde a la rueda sin demora", async ({ page, isMobile, browserName }) => {
  test.skip(isMobile || browserName === "webkit", "rueda de mouse");
  await page.goto("es/");
  await page.waitForTimeout(1500);
  await page.mouse.move(400, 400);
  const took = page.evaluate(() => new Promise<number>((ok) => {
    let t0 = 0; const y0 = scrollY;
    addEventListener("wheel", () => { t0 ||= performance.now(); }, { passive: true });
    const look = () => { if (t0 && scrollY - y0 > 270) ok(performance.now() - t0); else requestAnimationFrame(look); };
    requestAnimationFrame(look);
  }));
  await page.waitForTimeout(150);
  await page.mouse.wheel(0, 300);
  expect(await took).toBeLessThan(150);
});

test("el crédito del pie lleva a la web de EGGEO", async ({ page }) => {
  for (const [path, name] of [["es/", "Diseño y desarrollo: EGGEO"], ["en/", "Design and development: EGGEO"], ["es/privacidad/", "Diseño y desarrollo: EGGEO"]]) {
    await page.goto(path);
    const credit = page.locator(".foot__end a[href='https://www.eggeo.com.ar/']");
    await expect(credit).toHaveAccessibleName(new RegExp(`^${name}`));
    await expect(credit).toHaveAttribute("target", "_blank");
  }
});

test("créditos de Lavanda Ámbar y packs sin rondas de revisión", async ({ page }) => {
  for (const [lang, credit, rounds] of [["es", "Con la participación de Ismael Salguero y Gianna Degliantoni", /rondas/i], ["en", "With Ismael Salguero and Gianna Degliantoni", /rounds/i]] as const) {
    await page.goto(`${lang}/`);
    await expect(page.locator(".work").filter({ hasText: "Lavanda Ámbar" }).getByText(credit)).toHaveCount(2);
    await expect(page.locator(".work").filter({ hasText: "Joaquin Mineti" }).getByText(credit)).toHaveCount(0);
    await expect(page.locator("#servicios")).not.toContainText(rounds);
  }
});

test("la web publicada se indexa con el dominio definitivo", async ({ page, baseURL }) => {
  test.skip(!process.env.SITE_URL, "solo contra la web publicada");
  const get = async (path: string) => (await page.request.get(new URL(path, baseURL).href)).text();
  for (const path of ["es/", "en/", "es/privacidad/", "en/privacy/"]) {
    const html = await get(path);
    expect(html, path).toMatch(/<meta name="robots" content="index, follow"/);
    expect(html, path).toContain(`<link rel="canonical" href="https://phantomprod.com.ar/${path}"`);
    expect(await get("sitemap.xml")).toContain(`<loc>https://phantomprod.com.ar/${path}</loc>`);
  }
  expect(await get("./")).not.toContain("noindex");
  expect(await get("robots.txt")).toContain("Sitemap: https://phantomprod.com.ar/sitemap.xml");
});
