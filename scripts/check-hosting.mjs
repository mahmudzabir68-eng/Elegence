import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
const local = process.argv.includes("--local");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ baseURL: "https://elegence.web.app" });
  if (local)
    await page.route("**/*", (route) => {
      if (new URL(route.request().url()).hostname.endsWith(".firebasedatabase.app"))
        return route.fulfill({headers:{"Access-Control-Allow-Origin":"*"},json:{}})
      const name = new URL(route.request().url()).pathname.slice(1) || "index";
      const path = "hosting-bn/" + name + (name.includes(".") ? "" : ".html");
      return existsSync(path)
        ? route.fulfill({ path })
        : route.fulfill({ status: 404, path: "hosting-bn/404.html" });
    });
  const errors = [];
  page.on("pageerror", (e) => console.log(e.stack) || errors.push(e.message));
  page.setDefaultTimeout(15000);
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const shot = async (key) => {
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        key,
      );
      await page.screenshot({ path: "preview/bn-" + key + width + ".png" });
    };
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload(); await page.waitForSelector("html[data-ready]");
    await shot("home");
    await page.locator('nav a[href="/catalogue"]').click();
    await shot("shop");
    assert.equal(await page.locator("article").count(), 42);
    await page.selectOption("#material", "ওক");
    assert.ok((await page.locator("article").count()) > 3);
    await page.selectOption("#material", "");
    await page.click('[data-compare="0"]');
    await page.click('[data-compare="1"]');
    await page.click('[data-open="compare"]');
    assert.equal(await page.locator(".entry").count(), 2);
    await page.click("#close");
    await page.fill("[name=q]", "আলমারি");
    await page.click("header form button");
    await page.waitForSelector("html[data-ready] #results article");
    assert.equal(await page.locator("article").count(), 3);
    await page.locator("article a").first().click();
    await page.click(".purchase [data-save]");
    await page.reload(); await page.waitForSelector("html[data-ready]");
    await page.click('[data-open="save"]');
    assert.match(await page.locator("dialog").innerText(), /আলমারি/);
    await page.click("#close");
    await page.click("[data-add]");
    await page.click("[data-inc]");
    assert.match(await page.locator("dialog").innerText(), /২/);
    assert.ok(
      (await page.getAttribute("dialog .button", "href")).startsWith(
        "https://wa.me/8801324679931?",
      ),
    );
    await page.click("[data-remove]");
    await page.click("#close");
    await page.click(".detail a.button");
    await page.waitForSelector("html[data-ready]"); await shot("custom");
    await page.waitForSelector("html[data-ready]");assert.equal(await page.inputValue("[name=kind]"), "স্লাইডিং দরজার আলমারি");
    for (const path of ["custom", "interior"]) {
      if (path === "interior") {
        await page.click('nav a[href="/interior"]');
        await shot("interior");
        await page.click('.inspiration a[href="/interior?item=5#brief"]');
        await page.waitForSelector("html[data-ready]");assert.equal(await page.inputValue("[name=kind]"), "বেবি রুম");
      }
      await page.fill("[name=size]", "৭ × ৮ ফুট");
      await page.fill("[name=link]", "https://www.pinterest.com/pin/123/");
      const link = new URL(await page.getAttribute("#send", "href"));
      assert.equal(link.origin + link.pathname, "https://wa.me/8801324679931");
      if (path === "custom")
        assert.match(link.searchParams.get("text"), /ম্যাট সাদা/);
      assert.match(link.searchParams.get("text"), /৭ × ৮ ফুট/);
      assert.match(link.searchParams.get("text"), /pin\/123/);
      await page
        .locator(".finishes button")
        .filter({ hasText: "ওক ও আইভরি" })
        .click();
      await page.waitForSelector("html[data-ready]");assert.equal(await page.inputValue("[name=finish]"), "ওক ও আইভরি");
      assert.match(
        new URL(await page.getAttribute("#send", "href")).searchParams.get(
          "text",
        ),
        /ওক ও আইভরি/,
      );
    }
    console.log("passed", width);
  }
  for (const path of [
    "/",
    "/catalogue",
    "/custom",
    "/interior",
    "/sources",
    ...[
      "bedroom",
      "living-room",
      "home-office",
      "kitchen",
      "dining-room",
      "baby-room",
      "kids-room",
      "storage",
      "entryway",
      "bathroom",
    ].map((s) => "/room-" + s),
    ...Array.from({ length: 42 }, (_, i) => "/furniture-" + i),
  ]) {
    console.log(path); const response = await page.goto(path);
    assert.equal(response.status(), 200, path);
    assert.doesNotMatch(
      await page.content(),
      /দাম|price|৳|বাজেট|খরচ|টাকা|মূল্য/i,
    );
    await page
      .locator("img")
      .evaluateAll((imgs) => Promise.all(imgs.map((i) => (i.loading="eager",i.decode()))));
  }
  assert.equal((await page.goto("/missing-test-page")).status(), 404);
  assert.deepEqual(errors, []);
  console.log(local ? "Local checks passed" : "Live checks passed");
} finally {
  await browser.close();
}



