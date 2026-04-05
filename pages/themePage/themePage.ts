import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../basePage";
import { SELECTORS, TIMEOUTS } from "../../config/consts";

export class ThemePage extends BasePage {
    protected pageName = "Страница с переключателем темы";

    readonly themeToggleButton: Locator;

    constructor(page: Page) {
        super(page);
        this.themeToggleButton = page.locator(SELECTORS.THEME_TOGGLE);
    }

    async open() {
        const currentUrl = this.page.url();
        if (!currentUrl.includes("cerulean-praline-8e5aa6.netlify.app") || currentUrl.endsWith("404")) {
            await this.page.goto("/");
        }
        const listLink = this.page.locator('a[href="/list"]');
        await listLink.waitFor({ state: "visible", timeout: TIMEOUTS.NAVIGATION });
        await listLink.click();
        await expect(this.page).toHaveURL(/\/list/, { timeout: TIMEOUTS.NAVIGATION });
        // Тема применяется через useEffect – ждём появления атрибута data-theme
        await this.page.waitForFunction(
            () => document.documentElement.hasAttribute("data-theme"),
            { timeout: TIMEOUTS.NAVIGATION }
        );
    }

    async clickThemeToggle() {
        await this.themeToggleButton.click();
        // Небольшая пауза для CSS-перехода темы
        await this.page.waitForTimeout(300);
    }

    async getCurrentTheme(): Promise<"dark" | "light"> {
        const attr = await this.page.evaluate(() =>
            document.documentElement.getAttribute("data-theme")
        );
        return attr === "dark" ? "dark" : "light";
    }

    async isDarkTheme(): Promise<boolean> {
        return (await this.getCurrentTheme()) === "dark";
    }

    async isLightTheme(): Promise<boolean> {
        return (await this.getCurrentTheme()) === "light";
    }

    // --- Assertions ---

    async assertThemeToggleVisible() {
        await this.expectVisible(this.themeToggleButton, "Кнопка переключения темы не отображается");
    }

    async assertDarkTheme() {
        const theme = await this.getCurrentTheme();
        expect(theme, "Ожидалась тёмная тема, но атрибут data-theme != 'dark'").toBe("dark");
    }

    async assertLightTheme() {
        const theme = await this.getCurrentTheme();
        expect(theme, "Ожидалась светлая тема, но атрибут data-theme != 'light'").toBe("light");
    }

    async assertThemeSwitches() {
        const before = await this.getCurrentTheme();
        await this.clickThemeToggle();
        const after = await this.getCurrentTheme();
        expect(after, `Тема не изменилась после клика: была ${before}, стала ${after}`).not.toBe(before);
    }

    async assertThemeTogglesBackAndForth() {
        const initial = await this.getCurrentTheme();
        await this.clickThemeToggle();
        const afterFirst = await this.getCurrentTheme();
        expect(afterFirst).not.toBe(initial);

        await this.clickThemeToggle();
        const afterSecond = await this.getCurrentTheme();
        expect(afterSecond, `После двойного переключения тема должна вернуться к исходной (${initial})`).toBe(initial);
    }

    async assertBackgroundColorMatchesTheme() {
        const theme = await this.getCurrentTheme();
        const bgColor = await this.page.evaluate(() =>
            window.getComputedStyle(document.body).backgroundColor
        );
        // Тёмная тема: bg-primary = #1a1a1a (rgb(26, 26, 26))
        // Светлая тема: bg-primary = #ffffff (rgb(255, 255, 255))
        const rgbValues = bgColor.match(/\d+/g)?.map(Number) ?? [];
        const brightness = rgbValues.length >= 3
            ? (rgbValues[0] + rgbValues[1] + rgbValues[2]) / 3
            : 128;

        if (theme === "dark") {
            expect(brightness, `Тёмная тема: яркость фона (${brightness}) должна быть < 100`).toBeLessThan(100);
        } else {
            expect(brightness, `Светлая тема: яркость фона (${brightness}) должна быть > 200`).toBeGreaterThan(200);
        }
    }

    async assertThemePersistedAfterReload() {
        const themeBefore = await this.getCurrentTheme();

        // Netlify не поддерживает SPA-редиректы: reload на /list даёт 404.
        // Симулируем перезагрузку через возврат на корень и повторную навигацию –
        // это соответствует тому, как пользователь возвращается на сайт.
        await this.page.goto("/");
        const listLink = this.page.locator('a[href="/list"]');
        await listLink.waitFor({ state: "visible", timeout: TIMEOUTS.NAVIGATION });
        await listLink.click();
        await expect(this.page).toHaveURL(/\/list/, { timeout: TIMEOUTS.NAVIGATION });
        await this.page.waitForFunction(
            () => document.documentElement.hasAttribute("data-theme"),
            { timeout: TIMEOUTS.NAVIGATION }
        );
        const themeAfter = await this.getCurrentTheme();
        expect(themeAfter, `Тема должна сохраняться после перезагрузки: была ${themeBefore}`).toBe(themeBefore);
    }
}
