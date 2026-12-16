import { test, expect } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
const baseURL = "http://127.0.0.1:3185";
test.use({ channel: "chrome", baseURL });
test("Local OTP, role checks and catalogue editing", async ({ page }) => {
  test.setTimeout(90000);
  const api = (data: object) =>
    page.request.post("/api/preview", { data, headers: { origin: baseURL } });
  async function login(contact: string) {
    await page.goto("/account");
    await page.getByLabel("Email or mobile number").fill(contact);
    await page.getByText("Create local code").click();
    const field = page.getByLabel("Verification code");
    await expect(field).toBeVisible({ timeout: 10000 });
    const code = await readFile(
      ".local-otp/" +
        createHash("sha256").update(contact).digest("hex") +
        ".txt",
      "utf8",
    );
    await field.fill(code);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Sign out")).toBeVisible({ timeout: 10000 });
    expect((await api({ action: "verify", contact, code })).status()).toBe(401);
  }
  expect((await api({ action: "edit" })).status()).toBe(403);
  await login("customer@elegence.test");
  await expect(page.getByText("Save product")).toHaveCount(0);
  expect((await api({ action: "edit" })).status()).toBe(403);
  await page.getByText("Sign out").click();
  await expect(page.getByText("Create local code")).toBeVisible();
  await login("owner@elegence.test");
  await expect(page.getByText("Save product")).toBeVisible();
  await page.screenshot({ path: "preview/catalog-admin.png" });
  const price = page.getByLabel("Price in BDT");
  const previous = await price.inputValue();
  const changed = String(Number(previous) + 1);
  async function edit(value: string) {
    await price.fill(value);
    await Promise.all([
      page.waitForEvent("load"),
      page.getByText("Save product").click(),
    ]);
    await expect(price).toHaveValue(value);
  }
  try {
    await edit(changed);
    const product = await page.context().newPage();
    await product.goto("/product/piece0");
    await expect(product.locator("h3").first()).toContainText(
      Number(changed).toLocaleString("en-IN"),
    );
    await product.close();
  } finally {
    await edit(previous);
  }
  await page.getByText("Sign out").click();
  await expect(page.getByText("Create local code")).toBeVisible();
});
