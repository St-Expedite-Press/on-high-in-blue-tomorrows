import { chromium } from "playwright";
import { mkdir } from "fs/promises";

const OUT_DIR = "docs/screenshots";
await mkdir(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });

await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(1000);

// 01 — default view (local lens)
await page.screenshot({ path: `${OUT_DIR}/01_local_lens.png` });

// 02 — select a signal via JS to avoid viewport issues
await page.evaluate(() => {
  const btn = document.querySelector("[data-select-signal]");
  if (btn) btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
});
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT_DIR}/02_signal_selected.png` });

// 03 — world lens
await page.locator("[data-lens=world]").click({ force: true });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT_DIR}/03_world_lens.png` });

// 04 — filter: Now only
await page.locator("[data-filter-key=window][data-filter-value=now]").click({ force: true });
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT_DIR}/04_filter_now.png` });

await browser.close();
console.log("Screenshots written to docs/screenshots/");
