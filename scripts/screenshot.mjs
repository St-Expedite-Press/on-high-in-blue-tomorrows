import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const PORT = process.env.PORT || "3000";
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const OUT_DIR = "docs/screenshots";

await mkdir(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });

await page.goto(BASE_URL, { waitUntil: "networkidle" });
await page.waitForTimeout(900);

await page.screenshot({ path: `${OUT_DIR}/signal-atlas-home.png`, fullPage: true });
await page.screenshot({ path: `${OUT_DIR}/01_local_lens.png`, fullPage: false });

await page.evaluate(() => {
  const button = document.querySelector("[data-select-signal]");
  if (button) {
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT_DIR}/02_signal_selected.png`, fullPage: false });

await page.locator("[data-lens=world]").click({ force: true });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT_DIR}/03_world_lens.png`, fullPage: false });

await page.locator("[data-lens=classifieds]").click({ force: true });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-classifieds.png`, fullPage: false });

await page.locator("[data-open-mixtape]").first().click({ force: true });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-mixtape.png`, fullPage: true });

await page.goto(BASE_URL, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.locator("[data-map-action=toggle-fullscreen]").click({ force: true });
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-map-fullscreen.png`, fullPage: false });

await browser.close();
console.log(`Screenshots written to ${OUT_DIR} from ${BASE_URL}`);
