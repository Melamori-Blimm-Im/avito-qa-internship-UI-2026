import { test, expect } from "@playwright/test";
import { ListPage } from "../../pages/listPage/listPage";

/**
 * Тесты фильтра «Приоритет» на странице списка объявлений.
 *
 * TC-52 и TC-53 помечены [BUG-004] – намеренно падают,
 * фиксируя что API игнорирует параметр priority и возвращает
 * весь список независимо от выбранного значения фильтра.
 */

test.describe("Фильтр «Приоритет» (desktop)", () => {
    let listPage: ListPage;

    test.beforeEach(async ({ page }) => {
        listPage = new ListPage(page);
        await listPage.open();
    });

    test("TC-51: Дропдаун «Приоритет» отображается на странице", async () => {
        await expect(listPage.prioritySelect).toBeVisible();
        const options = await listPage.prioritySelect.locator("option").allTextContents();
        expect(options).toContain("Все");
        expect(options).toContain("Обычный");
        expect(options).toContain("Срочный");
    });

    test("TC-52: Фильтр «Срочный» возвращает только срочные объявления [BUG-004]", async ({ page }) => {
        // Перехватываем ответ API
        const responsePromise = page.waitForResponse(
            r => r.url().includes("/ads") && r.url().includes("priority=urgent"),
            { timeout: 10_000 }
        );

        await listPage.prioritySelect.selectOption("urgent");
        const response = await responsePromise;
        const json = await response.json();

        // Ожидаем: total < 150 (не все), все карточки urgent
        // ФАКТИЧЕСКИ: API игнорирует priority, возвращает те же 150 записей (BUG-004)
        expect(json.pagination.totalItems, "total должен уменьшиться при фильтре по приоритету").toBeLessThan(150);
        const priorities: string[] = json.ads.map((a: { priority: string }) => a.priority);
        expect(
            priorities.every(p => p === "urgent"),
            `Ожидались только urgent, получены: ${[...new Set(priorities)].join(", ")}`
        ).toBe(true);
    });

    test("TC-53: Фильтр «Обычный» возвращает только обычные объявления [BUG-004]", async ({ page }) => {
        const responsePromise = page.waitForResponse(
            r => r.url().includes("/ads") && r.url().includes("priority=normal"),
            { timeout: 10_000 }
        );

        await listPage.prioritySelect.selectOption("normal");
        const response = await responsePromise;
        const json = await response.json();

        // Ожидаем: total < 150, все карточки normal
        // ФАКТИЧЕСКИ: API игнорирует priority (BUG-004)
        expect(json.pagination.totalItems, "total должен уменьшиться при фильтре по приоритету").toBeLessThan(150);
        const priorities: string[] = json.ads.map((a: { priority: string }) => a.priority);
        expect(
            priorities.every(p => p === "normal"),
            `Ожидались только normal, получены: ${[...new Set(priorities)].join(", ")}`
        ).toBe(true);
    });

    test("TC-54: Сброс фильтра приоритета возвращает все объявления", async ({ page }) => {
        // Устанавливаем фильтр, затем сбрасываем
        await listPage.prioritySelect.selectOption("urgent");
        await page.waitForTimeout(2000);

        await listPage.prioritySelect.selectOption("");
        await page.waitForTimeout(2000);

        // Значение select вернулось к «Все»
        expect(await listPage.prioritySelect.inputValue()).toBe("");
        // Карточки есть (фильтр снят)
        const count = await listPage.getAdCardsCount();
        expect(count, "После сброса фильтра должны отображаться карточки").toBeGreaterThan(0);
    });
});
