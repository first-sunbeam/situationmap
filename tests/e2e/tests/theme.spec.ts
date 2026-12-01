import { expect, test } from "@playwright/test";

test.use({ locale: "pl-PL" });

test("legacy theme migrates, while later shared choices control the palette", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("situationmap-theme", "dark"));
  await page.reload();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(24, 32, 44)");
  await expect(page.locator("body")).toHaveCSS("color", "rgb(226, 229, 234)");
  await expect(page.locator(".hero p")).toHaveCSS("color", "rgb(182, 190, 204)");
  await expect(page.locator(".panel").first()).toHaveCSS("background-color", "rgb(36, 47, 64)");
  expect(await page.evaluate(() => localStorage.getItem("analiza-tools-theme"))).toBe("dark");
  const toggle = page.getByRole("button", { name: "Włącz jasny motyw", exact: true });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(229, 229, 229)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("system changes and choices in another tab synchronize", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Włącz ciemny motyw", exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const other = await context.newPage();
  await other.goto("/");
  await other.getByRole("button", { name: "Włącz jasny motyw", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await other.close();
});

test("theme switching remains usable when preference storage is blocked", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    const getItem = Storage.prototype.getItem;
    const setItem = Storage.prototype.setItem;
    const blocked = (key: string) => key === "analiza-tools-theme" || key === "situationmap-theme";
    // Scope the failure to preferences; Vue Router's development tools also use storage.
    Storage.prototype.getItem = function (key) {
      if (blocked(key)) throw new Error("Storage blocked");
      return getItem.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      if (blocked(key)) throw new Error("Storage blocked");
      setItem.call(this, key, value);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Włącz jasny motyw", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Włącz ciemny motyw", exact: true })).toBeVisible();
});
