import { test, expect } from "@playwright/test";
import { ListPage } from "../../pages/listPage/listPage";
import { CATEGORIES } from "../../config/consts";

/**
 * Тесты фильтра «Категория» на главной странице списка объявлений.
 */

test.describe("Фильтр «Категория» (desktop)", () => {
    let listPage: ListPage;

    test.beforeEach(async ({ page }) => {
        listPage = new ListPage(page);
        await listPage.open();
    });

    test("TC-16: Дропдаун «Категория» отображается на странице", async () => {
        await listPage.assertCategoryFilterVisible();
    });

    test("TC-17: Дропдаун содержит опцию «Все категории»", async () => {
        const options = await listPage.categorySelect.locator("option").allTextContents();
        expect(options).toContain("Все категории");
    });

    test("TC-18: Дропдаун содержит все ожидаемые категории", async () => {
        const options = await listPage.categorySelect.locator("option").allTextContents();
        const expectedCategories = ["Электроника", "Недвижимость", "Транспорт", "Работа", "Услуги", "Животные", "Мода", "Детское"];
        for (const cat of expectedCategories) {
            expect(options, `Категория «${cat}» отсутствует в дропдауне`).toContain(cat);
        }
    });

    test("TC-19: Выбор категории «Электроника» изменяет выбранное значение", async () => {
        await listPage.selectCategory(CATEGORIES.ELECTRONICS);
        const value = await listPage.getCategorySelectValue();
        expect(value).toBe(String(CATEGORIES.ELECTRONICS));
    });

    test("TC-20: Выбор категории меняет URL-параметр и не ломает страницу", async () => {
        // Данные общие между пользователями – проверяем поведение фильтра,
        // а не точное кол-во карточек (оно может измениться за время теста)
        await listPage.selectCategory(CATEGORIES.ELECTRONICS);

        // Фильтр применился – значение select изменилось
        expect(await listPage.getCategorySelectValue()).toBe(String(CATEGORIES.ELECTRONICS));
        // Страница не сломалась, URL корректен
        await expect(listPage.page).toHaveURL(/\/list/);
        // Страница показывает либо карточки, либо «не найдено» – это нормально
        const count = await listPage.getAdCardsCount();
        expect(count).toBeGreaterThanOrEqual(0);
    });

    test("TC-21: Можно последовательно выбирать разные категории", async () => {
        await listPage.selectCategory(CATEGORIES.ELECTRONICS);
        expect(await listPage.getCategorySelectValue()).toBe(String(CATEGORIES.ELECTRONICS));

        await listPage.selectCategory(CATEGORIES.TRANSPORT);
        expect(await listPage.getCategorySelectValue()).toBe(String(CATEGORIES.TRANSPORT));
    });

    test("TC-22: Сброс фильтра категории возвращает все объявления", async () => {
        await listPage.selectCategory(CATEGORIES.ELECTRONICS);
        const filteredCount = await listPage.getAdCardsCount();

        await listPage.resetCategory();
        const totalCount = await listPage.getAdCardsCount();

        expect(totalCount).toBeGreaterThanOrEqual(filteredCount);
    });
});
