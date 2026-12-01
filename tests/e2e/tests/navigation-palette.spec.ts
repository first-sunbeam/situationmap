import { expect, test } from "@playwright/test";
import { getFormLabels } from "../../../src/config/formLabels";

test.use({ locale: "pl-PL" });

for (const language of ["pl", "en"] as const) {
  test(`${language}: visible tools link and restrained palette remain consistent across views`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    if (language === "en") {
      await page.getByRole("button", { name: "Switch language to English", exact: true }).click();
    }
    const labels = getFormLabels(language);
    const tools = page.getByRole("banner").getByRole("link", { name: labels.ui.allTools, exact: true });
    await expect(tools).toBeVisible();
    await expect(tools).toHaveAttribute("href", "https://analiza.tools");
    await expect(page.locator(".primary-button").first()).toHaveCSS("background-color", "rgb(23, 59, 55)");
    await expect(page.locator(".primary-button").first()).toHaveCSS("color", "rgb(255, 255, 255)");
    await page.getByRole("button", { name: labels.ui.enableDarkTheme, exact: true }).click();
    await expect(page.locator(".primary-button").first()).toHaveCSS("background-color", "rgb(145, 201, 194)");
    await expect(page.locator(".primary-button").first()).toHaveCSS("color", "rgb(36, 47, 64)");
    await page.getByRole("button", { name: labels.ui.aboutFormsView, exact: true }).click();
    await expect(tools).toBeVisible();
    await page.getByRole("button", { name: labels.ui.extendedVariant, exact: true }).click();
    await expect(tools).toBeVisible();
    await expect(page.locator(".primary-button").first()).toHaveCSS("background-color", "rgb(145, 201, 194)");
    const stepPicker = page.locator(".stepper-mobile").getByRole("combobox");
    const minControlHeight = await page.evaluate(() => matchMedia("(pointer: coarse)").matches ? "44px" : "34px");
    await expect(stepPicker).toHaveCSS("min-height", minControlHeight);
    await expect(stepPicker).toHaveCSS("padding", "4px 12px");
    const descriptionGap = await page.locator(".form-heading + .section-hint").evaluate((description) =>
      description.getBoundingClientRect().top - description.previousElementSibling!.getBoundingClientRect().bottom,
    );
    expect(descriptionGap).toBeGreaterThanOrEqual(16);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
