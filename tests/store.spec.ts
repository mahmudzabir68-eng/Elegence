import { test, expect } from "@playwright/test";
test.use({ channel: "chrome", baseURL: "http://127.0.0.1:3185" });
test.describe.configure({ mode: "parallel" });
for (const width of [360, 1440]) {
  test("Preview " + width, async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: width === 360 ? 800 : 960 });
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const shot = async (name: string) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.screenshot({ path: "preview/" + name + width + ".png" });
    };
    await page.goto("/");
    await shot("home");
    await button("Next collection").click();
    await expect(page.locator("h1")).toContainText("Bedroom");
    await button("Previous collection").click();
    await page.getByText("Shop collection").click();
    await expect(page.locator("article")).toHaveCount(3);
    await page.getByLabel("Price range").selectOption("30000");
    await expect(page.locator("article")).toHaveCount(2);
    await page.getByLabel("Price range").selectOption("100000");
    await shot("listing");
    await button("Save Nira Sofa").click();
    await page.getByText("Nira Sofa").click();
    await page.getByLabel("Olive linen").click();
    await expect(page.getByText("৳72,000")).toBeVisible();
    await shot("product");
    await button("Zoom product").click();
    await page.keyboard.press("Escape");
    await button("Add to bag").click();
    await page.getByText("View bag", { exact: false }).click();
    await button("Increase quantity").click();
    await expect(button("Increase quantity")).toBeDisabled();
    await page.getByText("Preview checkout").click();
    await expect(page.getByText("Estimated total ৳1,44,800")).toBeVisible();
    await shot("checkout");
    await page.getByLabel("Full name").fill("Sample");
    await page.getByLabel("Phone").fill("123");
    await page.getByLabel("District").selectOption("Chattogram");
    await page
      .getByRole("combobox", { name: "Area", exact: true })
      .selectOption("Khulshi");
    await page.getByLabel("Street address").fill("Sample street");
    await page.getByLabel("Include assembly").check();
    await button("Review details").click();
    await expect(page.getByText(/Preview complete/)).toHaveCount(0);
    await page.getByLabel("Phone").fill("01700000000");
    await button("Review details").click();
    await expect(page.getByText(/Preview complete/)).toBeVisible();
    await expect(page.getByText("Estimated total ৳1,46,300")).toBeVisible();
    await expect(page.getByText("Server total ৳1,46,300")).toBeVisible();
    if(width===1440){
      await button("Place sample COD order").click();
      await expect(page.getByText("Sample order",{exact:true})).toBeVisible();
      await button("Cancel sample order").click();
      await expect(page.getByText("Cancelled",{exact:true})).toBeVisible();
    }
    await page.goto("/saved");
    await expect(page.locator("article")).toHaveCount(1);
    await button("Search").click();
    await page.getByPlaceholder(/Search furniture/).fill("desk");
    await page.getByText(/Linea Writing Desk/).click();
    await expect(page.locator("h1")).toHaveText("Linea Writing Desk");
    expect(errors).toEqual([]);
  });
}
test("Room spread at intermediate widths", async ({ page }) => {
  await page.goto("/");
  for (const width of [390, 430, 600, 640, 768, 851, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await expect(page.getByText("Shop collection")).toBeVisible();
    if (width === 768) await page.screenshot({ path: "preview/home768.png" });
  }
});
