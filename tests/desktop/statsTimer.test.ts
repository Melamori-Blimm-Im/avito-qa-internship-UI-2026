import { test, expect } from "@playwright/test";
import { StatsPage } from "../../pages/statsPage/statsPage";

/**
 * Тесты контейнера управления таймером на странице статистики.
 *
 * ИЗВЕСТНЫЙ БАГ (BUG-002): кнопка «Включить автообновление» не работает.
 * После остановки таймера нажатие кнопки не возобновляет автообновление
 * из-за ошибки в логике условия (n && (...)) – при n=false действие не выполняется.
 */

test.describe("Страница статистики: управление таймером (desktop)", () => {
    let statsPage: StatsPage;

    test.beforeEach(async ({ page }) => {
        statsPage = new StatsPage(page);
        await statsPage.open();
    });

    test("TC-30: Кнопка «Обновить» отображается на странице", async () => {
        await statsPage.assertRefreshButtonVisible();
    });

    test("TC-31: Кнопка управления таймером отображается на странице", async () => {
        await statsPage.assertTimerToggleVisible();
    });

    test("TC-32: При открытии страницы таймер запущен (автообновление включено)", async () => {
        await statsPage.assertTimerIsRunning();
    });

    test("TC-33: Кнопка «Обновить» кликабельна и не вызывает ошибок", async () => {
        await statsPage.clickRefresh();
        // После обновления страница не должна ломаться
        await expect(statsPage.page).toHaveURL(/\/stats/);
        await statsPage.assertRefreshButtonVisible();
    });

    test("TC-34: Кнопка «Отключить автообновление» останавливает таймер", async () => {
        // Убеждаемся, что таймер запущен
        await statsPage.assertTimerIsRunning();

        // Останавливаем
        await statsPage.clickTimerToggle();

        // После остановки aria-label меняется на «Включить автообновление»
        await statsPage.assertTimerIsStopped();
    });

    test("TC-35: После остановки таймера кнопка меняет label на «Включить автообновление»", async () => {
        await statsPage.clickTimerToggle(); // стоп
        const label = await statsPage.getTimerToggleLabel();
        expect(label).toBe("Включить автообновление");
    });

    test("TC-36: Кнопка «Включить автообновление» возобновляет таймер [BUG-002]", async () => {
        // Останавливаем таймер
        await statsPage.clickTimerToggle();
        await statsPage.assertTimerIsStopped();

        // Пытаемся включить снова – BUG-002: клик не срабатывает
        await statsPage.clickTimerToggle();
        await statsPage.assertTimerIsRunning();
    });

    test("TC-37: Цикл Стоп→Старт→Стоп работает корректно", async () => {
        // Стоп
        await statsPage.clickTimerToggle();
        await statsPage.assertTimerIsStopped();

        // Старт (BUG-002: этот шаг падает из-за бага)
        await statsPage.clickTimerToggle();
        await statsPage.assertTimerIsRunning();

        // Снова стоп
        await statsPage.clickTimerToggle();
        await statsPage.assertTimerIsStopped();
    });

    test("TC-38: Кнопка «Обновить» работает независимо от состояния таймера", async () => {
        // Останавливаем таймер
        await statsPage.clickTimerToggle();
        await statsPage.assertTimerIsStopped();

        // Обновляем вручную
        await statsPage.clickRefresh();
        await expect(statsPage.page).toHaveURL(/\/stats/);
        await statsPage.assertRefreshButtonVisible();
    });
});
