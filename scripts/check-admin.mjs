import { chromium } from "@playwright/test";
import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : { channel: "chrome" },
);
try {
  const page = await browser.newPage({ baseURL: "https://elegence.web.app" });
  page.setDefaultTimeout(6000);
  const data = {},
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.route("**/*", (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      path = url.pathname;
    if (url.hostname.endsWith(".firebasedatabase.app")) {
      const id = path.split("/").pop().split(".")[0];
      if (req.method() === "PUT") {
        assert.equal(req.headers()["if-match"], '"v1"');
        const value = req.postDataJSON();
        if (value) data[id] = value;
        else delete data[id];
      }
      return route.fulfill({
        headers: {
          "access-control-allow-origin": "*",
          "access-control-expose-headers": "etag",
          etag: '"v1"',
        },
        json: id === "elegence" ? data : data[id] || null,
      });
    }
    if (path.endsWith("firebase-app.js"))
      return route.fulfill({
        contentType: "application/javascript",
        body: "export const initializeApp=()=>({})",
      });
    if (path.endsWith("firebase-auth.js"))
      return route.fulfill({
        contentType: "application/javascript",
        body: `export const getAuth=()=>({}),setPersistence=()=>{}, browserSessionPersistence={}, onAuthStateChanged=(_,fn)=>fn({email:'islamzunaed120@gmail.com',emailVerified:true,getIdToken:async()=>'test'})`,
      });
    if (path === "/__/firebase/init.json") return route.fulfill({ json: {} });
    const file = "hosting-bn" + path + (path.includes(".") ? "" : ".html");
    return existsSync(file) ? route.fulfill({ path: file }) : route.abort();
  });
  await page.goto("/admin");
  await page.click("#add");
  await page.fill("[name=title]", "নতুন টেবিল");
  await page.setInputFiles("[name=image]", "public/design-0.webp");
  await page.click("button.button[type=submit]");
  await page.waitForSelector("#edit", { state: "hidden" });
  const id = Object.keys(data)[0].slice(1);
  assert.match(data["p" + id].photo, /^data:image\/webp/);
  await page.goto("/catalogue");
  await page.getByText("নতুন টেবিল", { exact: true }).click();
  await page.locator(".detail").waitFor();
  assert.equal(await page.locator("h1").innerText(), "নতুন টেবিল");
  await page.goto("/admin");
  await page.click('[data-edit="' + id + '"]');
  await page.selectOption("[name=type]", "interior");
  await page.fill("[name=title]", "নতুন প্রকল্প");
  await page.click("button.button[type=submit]");
  await page.waitForSelector("#edit", { state: "hidden" });
  await page.goto("/interior");
  await page.getByText("নতুন প্রকল্প", { exact: true }).waitFor();
  await page.goto("/admin");
  await page.click('[data-edit="' + id + '"]');
  await page.click("#delete");
  await page.waitForSelector("#edit", { state: "hidden" });
  assert.equal(Object.keys(data).length, 0);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.setInputFiles("#batch", [
    "public/design-0.webp",
    "public/design-1.webp",
    "public/design-4.webp",
  ]);
  await page.waitForSelector("#preview");
  assert.equal(await page.inputValue("[name=title]"), "design 0");
  await page.fill("[name=title]", "বোর্ডের টেবিল");
  await page.click("button.button[type=submit]");
  await page.getByText(/2 \/ 3/).waitFor();
  await page.click("#skip");
  await page.getByText(/3 \/ 3/).waitFor();
  assert.equal(await page.inputValue("[name=title]"), "design 4");
  await page.click("button.button[type=submit]");
  await page.waitForSelector("#edit", { state: "hidden" });
  assert.deepEqual(
    Object.values(data).map((p) => p.name),
    ["বোর্ডের টেবিল", "design 4"],
  );
  assert.notEqual(...Object.values(data).map((p) => p.photo));
  assert.deepEqual(errors, []);
  console.log("Mock Firebase CRUD and image upload passed");
} finally {
  await browser.close();
}
