import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../basePage";
import { SELECTORS, SORT_BY_VALUES, SORT_ORDER_VALUES, TIMEOUTS } from "../../config/consts";

export class ListPage extends BasePage {
    protected pageName = "Страница объявлений";

    // Фильтр диапазона цен (фильтр применяется сразу при вводе, кнопки «Применить» нет)
    readonly priceMinInput: Locator;
    readonly priceMaxInput: Locator;

    // Сортировка
    readonly sortBySelect: Locator;
    readonly sortOrderSelect: Locator;

    // Фильтр категории
    readonly categorySelect: Locator;

    // Фильтр приоритета – ищем по точному label «Приоритет», чтобы не попасть
    // в дропдаун «Сортировать по», у которого есть опция «Приоритету»
    readonly prioritySelect: Locator;

    // Тогл «Только срочные»
    // Checkbox скрыт CSS – кликаем по slider (видимый ползунок), состояние читаем с checkbox
    readonly urgentToggle: Locator;       // скрытый checkbox (для isChecked)
    readonly urgentToggleSlider: Locator; // видимый slider (для click)

    // Кнопки сброса фильтров
    readonly sidebarResetButton: Locator;   // «✕ Сбросить» в шапке сайдбара (всегда видна)
    readonly emptyStateResetButton: Locator; // «Сбросить фильтры» при пустой выдаче

    // Карточки объявлений
    readonly adCardPrices: Locator;

    constructor(page: Page) {
        super(page);

        this.priceMinInput = page.locator(SELECTORS.PRICE_MIN_INPUT);
        this.priceMaxInput = page.locator(SELECTORS.PRICE_MAX_INPUT);

        // Контейнеры фильтров – <div class*="filters__group"> с нужным label внутри
        const filterGroups = page.locator(SELECTORS.SORT_BY_GROUP);
        this.sortBySelect = filterGroups.filter({ hasText: "Сортировать по" }).locator("select");
        this.sortOrderSelect = filterGroups.filter({ hasText: "Порядок" }).locator("select");
        this.categorySelect = filterGroups.filter({ hasText: "Категория" }).locator("select");
        // Используем has(locator) с точным совпадением label, чтобы не захватить
        // дропдаун «Сортировать по» (там есть опция «Приоритету»)
        this.prioritySelect = filterGroups
            .filter({ has: page.locator('label', { hasText: /^Приоритет$/ }) })
            .locator("select");

        this.urgentToggle = page.locator(SELECTORS.URGENT_TOGGLE);
        this.urgentToggleSlider = page.locator('[class*="urgentToggle__slider"]');
        this.adCardPrices = page.locator(SELECTORS.AD_CARD_PRICE);

        this.sidebarResetButton = page.locator('[class*="sidebar__reset"]');
        this.emptyStateResetButton = page.locator('[class*="resetButton"]');
    }

    async open() {
        // Netlify не настроен на SPA-редиректы: /list напрямую отдаёт 404.
        // Загружаем корень, ждём навбар и кликаем по React Router-ссылке.
        const currentUrl = this.page.url();
        if (!currentUrl.includes("cerulean-praline-8e5aa6.netlify.app") || currentUrl.endsWith("404")) {
            await this.page.goto("/");
        }
        const listLink = this.page.locator('a[href="/list"]');
        await listLink.waitFor({ state: "visible", timeout: TIMEOUTS.NAVIGATION });
        await listLink.click();
        await expect(this.page).toHaveURL(/\/list/, { timeout: TIMEOUTS.NAVIGATION });
        // Ждём появления любого контента страницы
        await this.page.waitForSelector('[class*="filtersBar"], [class*="sidebar"], [class*="spinner"]', { timeout: TIMEOUTS.NAVIGATION }).catch(() => {});
    }

    // --- Фильтр цен ---

    async setMinPrice(value: number) {
        await this.priceMinInput.fill(String(value));
        await this.page.keyboard.press("Tab");
        await this.waitForNetworkIdle();
    }

    async setMaxPrice(value: number) {
        await this.priceMaxInput.fill(String(value));
        await this.page.keyboard.press("Tab");
        await this.waitForNetworkIdle();
    }

    async setPriceRange(min: number, max: number) {
        await this.priceMinInput.fill(String(min));
        await this.priceMaxInput.fill(String(max));
        await this.page.keyboard.press("Tab");
        await this.waitForNetworkIdle();
    }

    async clearPriceRange() {
        await this.priceMinInput.fill("");
        await this.priceMaxInput.fill("");
        await this.page.keyboard.press("Tab");
        await this.waitForNetworkIdle();
    }

    // --- Сортировка ---

    async sortByPrice(order: "asc" | "desc") {
        await this.sortBySelect.selectOption(SORT_BY_VALUES.PRICE);
        await this.sortOrderSelect.selectOption(order === "asc" ? SORT_ORDER_VALUES.ASC : SORT_ORDER_VALUES.DESC);
        await this.waitForNetworkIdle();
    }

    async setSortBy(value: string) {
        await this.sortBySelect.selectOption(value);
        await this.waitForNetworkIdle();
    }

    async setSortOrder(value: string) {
        await this.sortOrderSelect.selectOption(value);
        await this.waitForNetworkIdle();
    }

    // --- Категория ---

    async selectCategory(categoryId: number | "") {
        await this.categorySelect.selectOption(String(categoryId));
        await this.waitForNetworkIdle();
    }

    async resetCategory() {
        await this.categorySelect.selectOption("");
        await this.waitForNetworkIdle();
    }

    // --- Тогл «Только срочные» ---

    async enableUrgentOnly() {
        const isChecked = await this.urgentToggle.isChecked();
        if (!isChecked) {
            await this.urgentToggleSlider.click();
            await this.waitForNetworkIdle();
        }
    }

    async disableUrgentOnly() {
        const isChecked = await this.urgentToggle.isChecked();
        if (isChecked) {
            await this.urgentToggleSlider.click();
            await this.waitForNetworkIdle();
        }
    }

    async toggleUrgent() {
        await this.urgentToggleSlider.click();
        await this.waitForNetworkIdle();
    }

    // --- Получение данных ---

    /** Парсит цену из строки «1 500 ₽» → 1500 */
    parsePrice(text: string): number {
        return parseInt(text.replace(/\s/g, "").replace(/[^\d]/g, ""), 10);
    }

    async getAllPrices(): Promise<number[]> {
        await this.adCardPrices.first().waitFor({ state: "visible", timeout: TIMEOUTS.FILTER_APPLY }).catch(() => {});
        const texts = await this.adCardPrices.allTextContents();
        return texts.map((t) => this.parsePrice(t)).filter((n) => !isNaN(n));
    }

    async getAdCardsCount(): Promise<number> {
        return await this.adCardPrices.count();
    }

    async getCategorySelectValue(): Promise<string> {
        return await this.categorySelect.inputValue();
    }

    async isUrgentChecked(): Promise<boolean> {
        return await this.urgentToggle.isChecked();
    }

    // --- Assertions ---

    async assertPriceFilterVisible() {
        await this.expectVisible(this.priceMinInput, "Поле «От» не отображается");
        await this.expectVisible(this.priceMaxInput, "Поле «До» не отображается");
    }

    async assertSortControlsVisible() {
        await this.expectVisible(this.sortBySelect, "Дропдаун «Сортировать по» не отображается");
        await this.expectVisible(this.sortOrderSelect, "Дропдаун «Порядок» не отображается");
    }

    async assertCategoryFilterVisible() {
        await this.expectVisible(this.categorySelect, "Фильтр «Категория» не отображается");
    }

    async assertUrgentToggleVisible() {
        // Проверяем видимый slider, а не скрытый checkbox
        await this.expectVisible(this.urgentToggleSlider, "Тогл «Только срочные» (slider) не отображается");
    }

    async assertPricesSortedAscending() {
        const prices = await this.getAllPrices();
        expect(prices.length, "Нет карточек для проверки сортировки").toBeGreaterThan(0);
        for (let i = 1; i < prices.length; i++) {
            expect(prices[i], `Цена ${prices[i]} меньше предыдущей ${prices[i - 1]} – нарушена сортировка по возрастанию`).toBeGreaterThanOrEqual(prices[i - 1]);
        }
    }

    async assertPricesSortedDescending() {
        const prices = await this.getAllPrices();
        expect(prices.length, "Нет карточек для проверки сортировки").toBeGreaterThan(0);
        for (let i = 1; i < prices.length; i++) {
            expect(prices[i], `Цена ${prices[i]} больше предыдущей ${prices[i - 1]} – нарушена сортировка по убыванию`).toBeLessThanOrEqual(prices[i - 1]);
        }
    }

    async assertAllPricesInRange(min: number, max: number) {
        const prices = await this.getAllPrices();
        for (const price of prices) {
            expect(price, `Цена ${price} ₽ вне диапазона [${min}, ${max}]`).toBeGreaterThanOrEqual(min);
            expect(price, `Цена ${price} ₽ вне диапазона [${min}, ${max}]`).toBeLessThanOrEqual(max);
        }
    }
}
