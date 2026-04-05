import { defineConfig, devices } from "@playwright/test";

const BASE_URL = "https://cerulean-praline-8e5aa6.netlify.app";

export default defineConfig({
    testDir: "./tests",
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 1,
    reporter: [["html"], ["list"]],

    use: {
        baseURL: BASE_URL,
        trace: "on-first-retry",
        screenshot: "only-on-failure",
        headless: true,
    },

    projects: [
        {
            name: "desktop",
            testMatch: "**/tests/desktop/**/*.test.ts",
            use: {
                ...devices["Desktop Chrome"],
                viewport: { width: 1440, height: 900 },
            },
        },
        {
            name: "mobile",
            testMatch: "**/tests/mobile/**/*.test.ts",
            use: {
                ...devices["Pixel 5"],
            },
        },
    ],
});
