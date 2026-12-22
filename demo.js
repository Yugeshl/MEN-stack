import { chromium } from "playwright-core";

import { MongoClient } from "mongodb";
import { createApp } from "./app.js";
import assert from "node:assert/strict";

const database = "test_" + crypto.randomUUID();
const client = new MongoClient(process.env.MONGODB_URI);
const app = await createApp(client.db(database));
const server = app.listen(0, "127.0.0.1");
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
try {
  for (const width of [1360, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 920 } });
    page.setDefaultTimeout(5000);
    await page.goto("http://127.0.0.1:" + server.address().port);
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    await click("Fresh");
    assert.equal(await page.locator("article").count(), 21);
    await click("View Tomatoes");
    await click("Add to cart · ₹32");
    await click("Decrease quantity");
    await click("Back to store");
    await click("Add Green peas");
    await click("Remove one Green peas");
    await click("Tools");
    assert.equal(await page.locator("article").count(), 8);
    await click("All");
    await page.getByRole("searchbox").fill("coffee");
    assert.equal(await page.locator("article").count(), 1);
    await click("All");
    await click("Add Grid notebook");
    await click("Add another Grid notebook");
    await click("Add Studio pencil set");
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width === 1360)
      await page.screenshot({ path: "/shots/store.png", fullPage: false });
    await click("Checkout");
    await page.getByLabel("Pickup name").fill("Demo");
    await click("Continue to payment");
    await click("Edit order");
    await click("Continue to payment");
    if (width === 1360) {
      await page.screenshot({ path: "/shots/payment.png" });
      await click("Simulate payment · ₹617");
      await page.getByText(/Demo payment complete/).waitFor();
    } else {
      await page.getByText("Pay at pickup").click();
      await page.locator(".paySummary").getByText("₹617").waitFor();
      await click("Place order");
      await page.getByText(/Pay at pickup/).waitFor();
    }
    await page.getByText(/Show this reference/).waitFor();
    await page.close();
    console.log(width, "passed");
  }
} finally {
  await browser.close();
  server.close();
  await client.db(database).dropDatabase();
  await client.close();
}
