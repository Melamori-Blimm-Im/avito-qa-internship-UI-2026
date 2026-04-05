import { expect, Locator, Page } from "@playwright/test";

export abstract class BasePage {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    protected abstract pageName: string;

    async waitForNetworkIdle() {
        await this.page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    }

    async expectVisible(locator: Locator, message?: string) {
        await expect(locator, message).toBeVisible();
    }

    async expectHidden(locator: Locator, message?: string) {
        await expect(locator, message).toBeHidden();
    }

    async expectEnabled(locator: Locator) {
        await expect(locator).toBeEnabled();
    }

    async expectDisabled(locator: Locator) {
        await expect(locator).toBeDisabled();
    }

    async expectChecked(locator: Locator) {
        await expect(locator).toBeChecked();
    }

    async expectUnchecked(locator: Locator) {
        await expect(locator).not.toBeChecked();
    }
}
