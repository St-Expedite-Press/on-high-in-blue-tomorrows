import { spawn } from "node:child_process";
import process from "node:process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

const PORT = Number(process.env.PORT || 4173);
const BASE_URL = `http://127.0.0.1:${PORT}/`;

function startServer() {
  const child = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let ready = false;
  child.stdout.on("data", (buf) => {
    const text = String(buf);
    if (text.includes("Signal Atlas running on port")) {
      ready = true;
    }
    process.stdout.write(text);
  });
  child.stderr.on("data", (buf) => process.stderr.write(String(buf)));

  return {
    child,
    async waitUntilReady(timeoutMs = 8000) {
      const start = Date.now();
      while (!ready) {
        if (Date.now() - start > timeoutMs) {
          throw new Error("Server did not become ready in time.");
        }
        await delay(100);
      }
    },
    stop() {
      child.kill();
    },
  };
}

async function main() {
  const server = startServer();
  try {
    await server.waitUntilReady();

    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 980 } });

    const consoleErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("text=Signal Atlas / New Orleans", { timeout: 8000 });
    await page.waitForSelector("text=Sources, events, and curated mixtapes", { timeout: 8000 });
    await page.waitForSelector("text=Classifieds", { timeout: 8000 });
    await page.screenshot({ path: "output/smoke-home.png", fullPage: true });

    const firstMixtape = page.locator("[data-open-mixtape]").first();
    await firstMixtape.click();
    await page.waitForSelector("text=Mixtape detail", { timeout: 8000 });
    await page.waitForSelector("text=Read the set card by card", { timeout: 8000 });
    await page.screenshot({ path: "output/smoke-mixtape.png", fullPage: true });

    await browser.close();

    if (consoleErrors.length) {
      throw new Error(`Console errors detected:\n${consoleErrors.join("\n")}`);
    }

    console.log("Playwright smoke test passed.");
  } finally {
    server.stop();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
