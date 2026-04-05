import { test, expect } from "@playwright/test";
import { ListPage } from "../../pages/listPage/listPage";

/**
 * Тесты фильтра «Диапазон цен» на главной странице списка объявлений.
 *
 * ИЗВЕСТНЫЙ БАГ (BUG-001): фильтр отправляет в API значение с прибавкой +5000.
 * Если пользователь вводит 1000 в поле «От», API получает minPrice=6000.
 * Тесты ниже проверяют ОЖИДАЕМОЕ поведение и будут помечать баг как FAIL.
 */

test.describe("Фильтр «Диапазон цен» (desktop)", () => {
    let listPage: ListPage;

    test.beforeEach(async ({ page }) => {
        listPage = new ListPage(page);
        await listPage.open();
    });

    test("TC-01: Поля «От» и «До» отображаются на странице", async () => {
        await listPage.assertPriceFilterVisible();
    });

    test("TC-02: Поле «От» принимает числовое значение", async () => {
        await listPage.priceMinInput.fill("1000");
        await expect(listPage.priceMinInput).toHaveValue("1000");
    });

    test("TC-03: Поле «До» принимает числовое значение", async () => {
        await listPage.priceMaxInput.fill("5000");
        await expect(listPage.priceMaxInput).toHaveValue("5000");
    });

    test("TC-04: После задания диапазона все отображаемые цены попадают в него", async () => {
        // Ожидаемое поведение: ввод 1000–5000 показывает карточки с ценами 1000–5000 ₽
        // BUG-001: реально в API уходит 6000–10000, поэтому тест выявляет баг
        const min = 1000;
        const max = 5000;
        await listPage.setPriceRange(min, max);
        await listPage.assertAllPricesInRange(min, max);
    });

    test("TC-05: Фильтр только по минимальной цене", async () => {
        const min = 500;
        await listPage.setMinPrice(min);

        const prices = await listPage.getAllPrices();
        if (prices.length === 0) {
            test.skip(); // нет данных – тест неприменим
        }
        for (const price of prices) {
            expect(price, `Цена ${price} ₽ ниже установленного минимума ${min} ₽`).toBeGreaterThanOrEqual(min);
        }
    });

    test("TC-06: Фильтр только по максимальной цене", async () => {
        const max = 10000;
        await listPage.setMaxPrice(max);

        const prices = await listPage.getAllPrices();
        if (prices.length === 0) {
            test.skip();
        }
        for (const price of prices) {
            expect(price, `Цена ${price} ₽ выше установленного максимума ${max} ₽`).toBeLessThanOrEqual(max);
        }
    });

    test("TC-07: После очистки фильтра показываются все объявления", async () => {
        // Устанавливаем узкий диапазон
        await listPage.setPriceRange(100, 200);
        const countFiltered = await listPage.getAdCardsCount();

        // Очищаем
        await listPage.clearPriceRange();
        const countAfter = await listPage.getAdCardsCount();

        // После сброса должно быть не меньше, чем при узком фильтре
        expect(countAfter).toBeGreaterThanOrEqual(countFiltered);
    });

    test("TC-08: Нечисловые значения не применяются как фильтр", async () => {
        // input[type=number] – браузер блокирует нечисловые символы при вводе с клавиатуры
        // Проверяем через атрибут type
        const inputType = await listPage.priceMinInput.getAttribute("type");
        expect(inputType, "Поле фильтра цены должно иметь type=number").toBe("number");

        // Пытаемся ввести буквы через нажатия клавиш
        await listPage.priceMinInput.focus();
        await listPage.page.keyboard.type("abc");
        const value = await listPage.priceMinInput.inputValue();
        // Браузер должен заблокировать ввод – поле остаётся пустым
        expect(value, "Нечисловые символы не должны попасть в поле type=number").toBe("");
    });
});
