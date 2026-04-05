import { test, expect } from "@playwright/test";
import { ListPage } from "../../pages/listPage/listPage";
import { CATEGORIES } from "../../config/consts";

/**
 * Тесты кнопок сброса фильтров.
 *
 * TC-48 и TC-49 помечены [BUG-003] – они намеренно падают,
 * фиксируя что onClick у обеих кнопок – пустая функция () => {}.
 */

test.describe("Сброс фильтров (desktop)", () => {
    let listPage: ListPage;

    test.beforeEach(async ({ page }) => {
        listPage = new ListPage(page);
        await listPage.open();
    });

    test("TC-55: Кнопка «✕ Сбросить» видна на странице со списком", async () => {
        await expect(listPage.sidebarResetButton).toBeVisible();
    });

    test("TC-56: Кнопка «✕ Сбросить» сбрасывает все фильтры [BUG-003]", async () => {
        // Применяем несколько фильтров
        await listPage.setMinPrice(1000);
        await listPage.selectCategory(CATEGORIES.ELECTRONICS);

        const minBefore = await listPage.priceMinInput.inputValue();
        const catBefore = await listPage.getCategorySelectValue();
        expect(minBefore).not.toBe("");
        expect(catBefore).toBe(String(CATEGORIES.ELECTRONICS));

        // Кликаем «✕ Сбросить»
        await listPage.sidebarResetButton.click();
        await listPage.page.waitForTimeout(1500);

        // Ожидаем: фильтры сброшены
        // ФАКТИЧЕСКИ: onClick = () => {} – кнопка ничего не делает (BUG-003)
        const minAfter = await listPage.priceMinInput.inputValue();
        const catAfter = await listPage.getCategorySelectValue();
        expect(minAfter, "Поле «От» должно очиститься после сброса").toBe("");
        expect(catAfter, "Категория должна сброситься до «Все»").toBe("");
    });

    test("TC-57: Кнопка «Сбросить фильтры» при пустой выдаче восстанавливает список [BUG-003]", async () => {
        // Вводим заведомо несуществующую цену, получаем пустую выдачу
        await listPage.setMinPrice(9_999_999);

        // Ждём появления кнопки «Сбросить фильтры»
        await expect(listPage.emptyStateResetButton).toBeVisible({ timeout: 8_000 });

        // Кликаем кнопку
        await listPage.emptyStateResetButton.click();
        await listPage.page.waitForTimeout(1500);

        // Ожидаем: фильтр очищен, объявления снова отображаются
        // ФАКТИЧЕСКИ: onClick = () => {} – кнопка ничего не делает (BUG-003)
        const minAfter = await listPage.priceMinInput.inputValue();
        expect(minAfter, "Поле «От» должно очиститься после нажатия «Сбросить фильтры»").toBe("");

        const cardCount = await listPage.getAdCardsCount();
        expect(cardCount, "После сброса должны появиться карточки объявлений").toBeGreaterThan(0);
    });

    test("TC-58: После ручного сброса категории возвращаются все объявления", async () => {
        // Этот тест проверяет обходной путь – ручной сброс через select
        // (не через сломанную кнопку) чтобы убедиться что фильтр сам по себе работает
        await listPage.selectCategory(CATEGORIES.ELECTRONICS);
        await listPage.resetCategory();

        const count = await listPage.getAdCardsCount();
        expect(count, "После сброса категории должны отобразиться объявления").toBeGreaterThan(0);
    });
});
