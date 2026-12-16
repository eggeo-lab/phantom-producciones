import { expect, test as base, type Locator, type Page } from "@playwright/test";

/** Falla si hay errores de consola, recursos rotos o si algo intenta llegar a Formspree. */
export const test = base.extend<{ guard: void }>({
  guard: [async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("console", (m) => { if (m.type() === "error" && !/no-existe|404/.test(m.text() + m.location().url)) problems.push(`console: ${m.text()}`); });
    page.on("response", (r) => { if (r.status() >= 400 && !/no-existe/.test(r.url())) problems.push(`${r.status()} ${r.url()}`); });
    await page.route(/formspree\.io/, (route) => { problems.push("petición a Formspree"); return route.abort(); });
    await use();
    expect(problems).toEqual([]);
  }, { auto: true }],
});
export { expect };

export async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight), step = (page.viewportSize()?.height ?? 800) * 0.8;
  for (let y = 0; y <= h; y += step) { await page.evaluate((t) => window.scrollTo({ top: t, behavior: "instant" }), y); await page.waitForTimeout(90); }
}

/** Lleva una sección a la vista sin animación. */
export async function jump(page: Page, selector: string, offset = 0) {
  await page.evaluate(([s, o]) => window.scrollTo({ top: document.querySelector(s as string)!.getBoundingClientRect().top + scrollY + (o as number), behavior: "instant" }), [selector, offset] as const);
  await page.waitForTimeout(350);
}

/** Toque en móvil, clic en escritorio. (WebKit no procesa clics de mouse con la pantalla del equipo bloqueada.) */
export const hit = (l: Locator) => (base.info().project.use.hasTouch ? l.tap() : l.click());
