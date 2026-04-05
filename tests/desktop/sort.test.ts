import { test, expect } from "@playwright/test";
import { ListPage } from "../../pages/listPage/listPage";

/**
 * Тесты сортировки «По цене» на главной странице списка объявлений.
 */

test.describe("Сортировка «По цене» (desktop)", () => {
    let listPage: ListPage;

    test.beforeEach(async ({ page }) => {
        listPage = new ListPage(page);
        await listPage.open();
    });

    test("TC-09: Элементы управления сортировкой отображаются", async () => {
        await listPage.assertSortControlsVisible();
    });

    test("TC-10: Дропдаун «Сортировать по» содержит опцию «Цене»", async () => {
        const options = await listPage.sortBySelect.locator("option").allTextContents();
        const hasPrice = options.some((o) => o.includes("Цен"));
        expect(hasPrice, `Среди опций сортировки нет «Цене». Найдено: ${options.join(", ")}`).toBe(true);
    });

    test("TC-11: Дропдаун «Порядок» содержит опции «По возрастанию» и «По убыванию»", async () => {
        const options = await listPage.sortOrderSelect.locator("option").allTextContents();
        const hasAsc = options.some((o) => o.includes("возрастан"));
        const hasDesc = options.some((o) => o.includes("убыван"));
        expect(hasAsc, "Отсутствует опция «По возрастанию»").toBe(true);
        expect(hasDesc, "Отсутствует опция «По убыванию»").toBe(true);
    });

    test("TC-12: Сортировка по цене «По возрастанию» – карточки идут от дешёвых к дорогим", async () => {
        await listPage.sortByPrice("asc");

        const prices = await listPage.getAllPrices();
        expect(prices.length, "Нет карточек для проверки сортировки").toBeGreaterThan(1);

        await listPage.assertPricesSortedAscending();
    });

    test("TC-13: Сортировка по цене «По убыванию» – карточки идут от дорогих к дешёвым", async () => {
        await listPage.sortByPrice("desc");

        const prices = await listPage.getAllPrices();
        expect(prices.length, "Нет карточек для проверки сортировки").toBeGreaterThan(1);

        await listPage.assertPricesSortedDescending();
    });

    test("TC-14: Переключение между «По возрастанию» и «По убыванию» работает корректно", async () => {
        await listPage.sortByPrice("asc");
        await listPage.assertPricesSortedAscending();

        await listPage.sortByPrice("desc");
        await listPage.assertPricesSortedDescending();

        await listPage.sortByPrice("asc");
        await listPage.assertPricesSortedAscending();
    });

    test("TC-15: Выбор поля сортировки «Дате создания» не вызывает ошибок", async () => {
        await listPage.setSortBy("createdAt");
        // Страница должна оставаться рабочей
        await expect(listPage.page).toHaveURL(/\/list/);
        const count = await listPage.getAdCardsCount();
        expect(count).toBeGreaterThan(0);
    });
});
