import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../basePage";
import { ROUTES, SELECTORS, TIMEOUTS } from "../../config/consts";

export class StatsPage extends BasePage {
    protected pageName = "Страница статистики";

    readonly refreshButton: Locator;
    readonly timerToggleButton: Locator;

    constructor(page: Page) {
        super(page);
        this.refreshButton = page.locator(SELECTORS.REFRESH_BUTTON);
        this.timerToggleButton = page.locator(SELECTORS.TIMER_TOGGLE_BUTTON);
    }

    async open() {
        // Netlify не настроен на SPA-редиректы – загружаем корень и кликаем по ссылке.
        const currentUrl = this.page.url();
        if (!currentUrl.includes("cerulean-praline-8e5aa6.netlify.app") || currentUrl.endsWith("404")) {
            await this.page.goto("/");
        }
        const statsLink = this.page.locator('a[href="/stats"]');
        await statsLink.waitFor({ state: "visible", timeout: TIMEOUTS.NAVIGATION });
        await statsLink.click();
        await expect(this.page).toHaveURL(/\/stats/, { timeout: TIMEOUTS.NAVIGATION });
        await this.refreshButton.waitFor({ state: "visible", timeout: TIMEOUTS.NAVIGATION });
    }

    // --- Действия ---

    async clickRefresh() {
        await this.refreshButton.click();
        await this.waitForNetworkIdle();
    }

    async clickTimerToggle() {
        await this.timerToggleButton.click();
    }

    // --- Состояние таймера ---

    async isTimerRunning(): Promise<boolean> {
        const label = await this.timerToggleButton.getAttribute("aria-label");
        // Таймер запущен, если кнопка предлагает его «отключить»
        return label === "Отключить автообновление";
    }

    async isTimerStopped(): Promise<boolean> {
        return !(await this.isTimerRunning());
    }

    async getTimerToggleLabel(): Promise<string | null> {
        return await this.timerToggleButton.getAttribute("aria-label");
    }

    // --- Assertions ---

    async assertRefreshButtonVisible() {
        await this.expectVisible(this.refreshButton, "Кнопка «Обновить» не отображается");
    }

    async assertTimerToggleVisible() {
        await this.expectVisible(this.timerToggleButton, "Кнопка управления таймером не отображается");
    }

    async assertTimerIsRunning() {
        const running = await this.isTimerRunning();
        expect(running, "Ожидалось, что таймер запущен (кнопка должна иметь aria-label='Отключить автообновление')").toBe(true);
    }

    async assertTimerIsStopped() {
        const stopped = await this.isTimerStopped();
        expect(stopped, "Ожидалось, что таймер остановлен (кнопка должна иметь aria-label='Включить автообновление')").toBe(true);
    }

    async waitForTimerRunning(timeout = TIMEOUTS.ELEMENT) {
        await expect(async () => {
            expect(await this.isTimerRunning()).toBe(true);
        }).toPass({ timeout });
    }

    async waitForTimerStopped(timeout = TIMEOUTS.ELEMENT) {
        await expect(async () => {
            expect(await this.isTimerStopped()).toBe(true);
        }).toPass({ timeout });
    }
}
