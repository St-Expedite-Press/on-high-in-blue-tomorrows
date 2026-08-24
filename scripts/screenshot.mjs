import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const PORT = process.env.PORT || "3000";
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const OUT_DIR = "docs/screenshots";

await mkdir(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });

const settle = (ms = 500) => page.waitForTimeout(ms);

await page.goto(BASE_URL, { waitUntil: "networkidle" });
await settle(900);

// Viewport-sized, not fullPage. A full-page capture of this app is over 5,000px
// tall and unusable anywhere it needs to be looked at rather than scrolled.
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-home.png` });
await page.screenshot({ path: `${OUT_DIR}/01_local_lens.png` });

await page.evaluate(() => {
  const button = document.querySelector("[data-select-signal]");
  if (button) {
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});
await settle();
await page.screenshot({ path: `${OUT_DIR}/02_signal_selected.png` });

await page.locator("[data-lens=world]").click({ force: true });
await settle();
await page.screenshot({ path: `${OUT_DIR}/03_world_lens.png` });

await page.locator("[data-lens=classifieds]").click({ force: true });
await settle();
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-classifieds.png` });

// Open a seeded mixtape rather than the draft. `[data-open-mixtape]` matches the
// empty "Your Mixtape" draft first, which is why this shot used to capture a
// mixtape with nothing in it.
await page.goto(BASE_URL, { waitUntil: "networkidle" });
await settle(600);
const seeded = page.locator('[data-open-mixtape]:not([data-open-mixtape="mixtape-draft"])').first();
await seeded.click({ force: true });
await settle(700);
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-mixtape.png` });

// Fit, then zoom toward the cluster before capturing. At the default 84% the
// parish sits in a corner of a mostly empty frame and the downtown places are
// packed too tightly for their labels to read.
await page.goto(BASE_URL, { waitUntil: "networkidle" });
await settle(400);
await page.locator("[data-map-action=toggle-fullscreen]").click({ force: true });
await settle(500);
await page.locator("[data-map-action=fit-map]").click({ force: true });
await settle(400);
for (let i = 0; i < 3; i += 1) {
  await page.locator("[data-map-action=zoom-in]").click({ force: true });
  await settle(250);
}
await settle(700);
await page.screenshot({ path: `${OUT_DIR}/signal-atlas-map-fullscreen.png` });

await browser.close();
console.log(`Screenshots written to ${OUT_DIR} from ${BASE_URL}`);
