import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://mntr.cafecito.app/**", (route) => route.abort());
  await page.route("https://platform.twitter.com/**", (route) => route.abort());
});

test("timeline en español y vuelta al hito de origen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.locator("#milestone-2 time")).toHaveText(/Octubre.*2008/);
  await page.getByRole("link", { name: "Leer más: Argentum Online y los foros", exact: true }).click();
  await expect(page).toHaveURL(/\/posts\/argentum-online$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Argentum Online y los foros");
  await page.getByRole("link", { name: "← Volver", exact: true }).click();
  await expect(page).toHaveURL(/\/#milestone-2$/);
  await expect(page.locator("#milestone-2")).toBeInViewport();
});

test("post inexistente devuelve 404 real", async ({ page }) => {
  const response = await page.goto("/posts/no-existe");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No encontramos esta página");
});

test("metadata y navegación de posts", async ({ page }) => {
  await page.goto("/posts/europe");
  await expect(page).toHaveTitle("Europa | Damián Catanzaro");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Primer viaje en avión y fuera del país.");
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(page.getByRole("navigation", { name: "Otros hitos" }).getByRole("link", { name: /Anterior/ })).toHaveAttribute("href", "/posts/garbarino");
  await expect(page.locator("img").first()).toHaveAttribute("sizes", /704px/);
});

test("sitemap, robots e imagen social disponibles", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const configured = process.env.SITE_URL;
  if (configured) {
    const origin = new URL(configured).origin;
    expect(await sitemap.text()).toContain(`${origin}/posts/europe`);
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain(`${origin}/sitemap.xml`);
    const post = await request.get("/posts/europe");
    expect(await post.text()).toContain(`<link rel="canonical" href="${origin}/posts/europe"`);
  }
  const image = await request.get("/opengraph-image");
  expect(image.ok()).toBe(true);
  expect(image.headers()["content-type"]).toContain("image/png");
});

test("galería: foco, teclado, cierre y restauración de scroll", async ({ page }) => {
  await page.goto("/posts/europe");
  const opener = page.getByRole("button", { name: "Ampliar imagen 1 de 8: Europa", exact: true });
  await opener.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => window.scrollY);
  await opener.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Galería: Europa" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Cerrar galería" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Imagen siguiente" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Cerrar galería" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("2 / 8", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByText("1 / 8", { exact: true })).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.closest("dialog") !== null)).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
});

test("un toque sin swipe no avanza la galería", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/posts/europe");
  await page.getByRole("button", { name: "Ampliar imagen 1 de 8: Europa", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.evaluate((element) => {
    const touch = new Touch({ identifier: 1, target: element, clientX: 200, clientY: 200 });
    element.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [touch] }));
    element.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [touch] }));
  });
  await expect(dialog.getByText("1 / 8", { exact: true })).toBeVisible();
  await dialog.evaluate((element) => {
    const start = new Touch({ identifier: 1, target: element, clientX: 280, clientY: 200 });
    const end = new Touch({ identifier: 1, target: element, clientX: 80, clientY: 205 });
    element.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [start] }));
    element.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [end] }));
  });
  await expect(dialog.getByText("2 / 8", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("X bloqueado conserva enlaces de respaldo", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/posts/cafecito-part2");
  await expect(page.getByRole("link", { name: "Ver publicación en X ↗" })).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Ver publicación en X ↗" }).first()).toHaveAttribute("href", "https://x.com/i/status/1237515432141045760");
  expect(errors).toEqual([]);
});

test("varios tweets comparten un solo script", async ({ page }) => {
  let loads = 0;
  await page.route("https://platform.twitter.com/widgets.js", async (route) => {
    loads++;
    await route.fulfill({ contentType: "text/javascript", body: `window.twttr = { widgets: { createTweet: async function(id, container) { const node = document.createElement('div'); node.dataset.tweetId = id; node.textContent = 'Tweet ' + id; container.appendChild(node); return node; } } };` });
  });
  await page.goto("/posts/cafecito-part2");
  await page.getByRole("link", { name: "Ver publicación en X ↗" }).last().scrollIntoViewIfNeeded();
  await expect(page.locator("[data-tweet-id]")).toHaveCount(3);
  expect(loads).toBe(1);
  expect(await page.locator("script#twitter-widgets").count()).toBe(1);
});
