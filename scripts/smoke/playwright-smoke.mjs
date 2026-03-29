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
    const page = await browser.newPage();

    const consoleErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("text=Signal Atlas / New Orleans", { timeout: 8000 });
    await page.waitForSelector("text=Where attention is clustering.", { timeout: 8000 });

    await page.setViewportSize({ width: 1400, height: 900 });
    await page.screenshot({ path: "output/smoke-home.png", fullPage: true });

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
