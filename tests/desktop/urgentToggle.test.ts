import { test, expect } from "@playwright/test";
import { ListPage } from "../../pages/listPage/listPage";

/**
 * Тесты тогла «Только срочные» на главной странице списка объявлений.
 */

test.describe("Тогл «Только срочные» (desktop)", () => {
    let listPage: ListPage;

    test.beforeEach(async ({ page }) => {
        listPage = new ListPage(page);
        await listPage.open();
    });

    test("TC-23: Тогл «Только срочные» отображается на странице", async () => {
        await listPage.assertUrgentToggleVisible();
    });

    test("TC-24: По умолчанию тогл выключен", async () => {
        const checked = await listPage.isUrgentChecked();
        expect(checked, "По умолчанию тогл должен быть выключен").toBe(false);
    });

    test("TC-25: Включение тогла меняет его состояние на «активное»", async () => {
        await listPage.enableUrgentOnly();
        expect(await listPage.isUrgentChecked()).toBe(true);
    });

    test("TC-26: Выключение тогла возвращает его в неактивное состояние", async () => {
        await listPage.enableUrgentOnly();
        await listPage.disableUrgentOnly();
        expect(await listPage.isUrgentChecked()).toBe(false);
    });

    test("TC-27: После включения тогла количество карточек не превышает исходное", async () => {
        const totalCount = await listPage.getAdCardsCount();

        await listPage.enableUrgentOnly();
        const urgentCount = await listPage.getAdCardsCount();

        // Срочных объявлений не может быть больше, чем всех объявлений
        expect(urgentCount).toBeLessThanOrEqual(totalCount);
    });

    test("TC-27a: Тогл «Только срочные» фильтрует API-ответ по priority=urgent [BUG-004]", async ({ page }) => {
        // Тогл и дропдаун «Приоритет» управляют одним Redux-полем – оба шлют priority=urgent.
        // Сервер этот параметр игнорирует (BUG-004), поэтому в ответе приходят
        // объявления с разными приоритетами, а total остаётся 150.
        const responsePromise = page.waitForResponse(
            r => r.url().includes("/ads") && r.url().includes("priority=urgent"),
            { timeout: 10_000 }
        );

        await listPage.enableUrgentOnly();
        const response = await responsePromise;
        const json = await response.json();

        // Ожидаем: все записи имеют priority="urgent", total < 150
        // ФАКТИЧЕСКИ: API игнорирует priority – возвращает те же 150 записей (BUG-004)
        expect(json.pagination.totalItems, "total должен уменьшиться при включённом тогле «Только срочные»").toBeLessThan(150);
        const priorities: string[] = json.ads.map((a: { priority: string }) => a.priority);
        expect(
            priorities.every(p => p === "urgent"),
            `Ожидались только urgent, получены: ${[...new Set(priorities)].join(", ")}`
        ).toBe(true);
    });

    test("TC-28: Тогл можно переключать несколько раз подряд", async () => {
        // Включить
        await listPage.toggleUrgent();
        expect(await listPage.isUrgentChecked()).toBe(true);

        // Выключить
        await listPage.toggleUrgent();
        expect(await listPage.isUrgentChecked()).toBe(false);

        // Включить снова
        await listPage.toggleUrgent();
        expect(await listPage.isUrgentChecked()).toBe(true);
    });

    test("TC-29: После выключения тогла список объявлений восстанавливается", async () => {
        const totalBefore = await listPage.getAdCardsCount();

        await listPage.enableUrgentOnly();
        await listPage.disableUrgentOnly();

        const totalAfter = await listPage.getAdCardsCount();
        // Количество должно вернуться к исходному (или быть близким к нему)
        expect(totalAfter).toBe(totalBefore);
    });
});
