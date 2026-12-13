import { expect, test } from "@playwright/test";

test("fits the desk, scan and populated workspace through rotation", async ({ page }) => {
  const { width, height } = page.viewportSize()!;
  const checkLayout = async () => {
    for (const viewport of [{ width, height }, { width: height, height: width }]) {
      await page.setViewportSize(viewport);
      if (viewport.width >= 550 && viewport.width <= 1023 && viewport.height <= 500 && await page.locator(".stage").isVisible() && !(await page.getByRole("dialog").count())) {
        await expect(page.locator(".stage")).toBeInViewport({ ratio: 0.75 });
      }
      const overflow = await page.locator("html, .app-main, .scan-scroll").evaluateAll(nodes =>
        nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName));
      expect(overflow, page.url() + " at " + viewport.width).toEqual([]);
      const nav = page.locator(".mobile-navigation:visible, .sidebar:visible nav, .desk-switch:visible").first();
      if (!(await page.getByRole("dialog").count())) {
        await expect(nav).toBeInViewport({ ratio: 0.99 });
      } else {
        await expect(page.getByRole("button", { name: "Run Analysis" })).toBeInViewport({ ratio: 0.99 });
      }
    }
  };
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Application Desk" })).toBeVisible();
  await checkLayout();
  await page.getByRole("button", { name: "Paste Text" }).click();
  await checkLayout();
  await page.evaluate(() => localStorage.setItem("resumaxer-draft-v1", JSON.stringify({
    resumeText: "Alex — application engineer", parsedResume: { personal_info: { name: "Alex" } },
    result: { score: 88, missing_keywords: [], action_plan: ["Review summary"] },
    skillsData: { technical: { score: 80, skills: ["TypeScript"] } }, letter: "Dear hiring team,",
  })));
  for (const [path, title] of [["dashboard","Analysis Report"], ["builder","Resume Builder"], ["skills","Skills Analysis"], ["cover","Cover Letter"]]) {
    await page.goto("/" + path);
    await expect(page.getByRole("heading", { name: title, exact: false }).first()).toBeVisible();
    await checkLayout();
  }
});
