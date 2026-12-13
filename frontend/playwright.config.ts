import { defineConfig } from "@playwright/test";
const devices = [
  { name: "compact phone", size: [320, 568], mobile: true },
  { name: "iPhone 16 Pro", size: [402, 874], mobile: true },
  { name: "Android phone", size: [412, 915], mobile: true },
  { name: "iPad", size: [820, 1180], mobile: true },
  { name: "iPad Pro", size: [1024, 1366], mobile: true },
  { name: "MacBook", size: [1440, 900], mobile: false },
  { name: "desktop", size: [1920, 1080], mobile: false },
  { name: "ultrawide", size: [3440, 1440], mobile: false },
];

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://127.0.0.1:8080", headless: true },
  projects: [
    { name: "workflows", testIgnore: "**/responsive.spec.ts" },
    ...devices.map(({ name, size: [width, height], mobile }) => ({
      name, testMatch: "**/responsive.spec.ts",
      use: {
        browserName: mobile && name !== "Android phone" ? "webkit" as const : "chromium" as const,
        viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
        deviceScaleFactor: name === "iPhone 16 Pro" ? 3 : mobile ? 2 : 1,
        reducedMotion: "reduce" as const,
      },
    })),
  ],
  webServer: {
    command: "npm run dev -- --port 8080",
    url: "http://127.0.0.1:8080",
    reuseExistingServer: !process.env.CI,
  },
});
