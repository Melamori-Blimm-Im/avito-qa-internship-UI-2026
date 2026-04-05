import { test, expect } from "@playwright/test";
import { ThemePage } from "../../pages/themePage/themePage";

/**
 * Тесты переключения тёмной/светлой темы на мобильной версии.
 * Запускаются в проекте «mobile» (Pixel 5, 393×851).
 */

test.describe("Переключение темы (mobile)", () => {
    let themePage: ThemePage;

    test.beforeEach(async ({ page }) => {
        themePage = new ThemePage(page);
        await themePage.open();
    });

    test("TC-39: Кнопка переключения темы отображается на мобильной версии", async () => {
        await themePage.assertThemeToggleVisible();
    });

    test("TC-40: При открытии страницы атрибут data-theme установлен на html-элементе", async () => {
        const theme = await themePage.getCurrentTheme();
        expect(["dark", "light"]).toContain(theme);
    });

    test("TC-41: Клик по кнопке переключает тему", async () => {
        await themePage.assertThemeSwitches();
    });

    test("TC-42: Переключение со светлой на тёмную тему", async () => {
        // Устанавливаем светлую тему при необходимости
        if (await themePage.isDarkTheme()) {
            await themePage.clickThemeToggle();
        }
        await themePage.assertLightTheme();

        // Переключаем на тёмную
        await themePage.clickThemeToggle();
        await themePage.assertDarkTheme();
    });

    test("TC-43: Переключение с тёмной на светлую тему", async () => {
        // Устанавливаем тёмную тему при необходимости
        if (await themePage.isLightTheme()) {
            await themePage.clickThemeToggle();
        }
        await themePage.assertDarkTheme();

        // Переключаем на светлую
        await themePage.clickThemeToggle();
        await themePage.assertLightTheme();
    });

    test("TC-44: Двойное переключение возвращает исходную тему", async () => {
        await themePage.assertThemeTogglesBackAndForth();
    });

    test("TC-45: Цвет фона соответствует активной теме", async () => {
        await themePage.assertBackgroundColorMatchesTheme();

        // Переключаем и проверяем снова
        await themePage.clickThemeToggle();
        await themePage.assertBackgroundColorMatchesTheme();
    });

    test("TC-46: Тема сохраняется после перезагрузки страницы", async () => {
        await themePage.assertThemePersistedAfterReload();
    });

    test("TC-47: aria-label кнопки корректно отражает текущую тему", async () => {
        const theme = await themePage.getCurrentTheme();
        const label = await themePage.themeToggleButton.getAttribute("aria-label");

        if (theme === "light") {
            // Светлая тема – кнопка предлагает переключиться на тёмную
            expect(label).toBe("Switch to dark theme");
        } else {
            // Тёмная тема – кнопка предлагает переключиться на светлую
            expect(label).toBe("Switch to light theme");
        }
    });
});
