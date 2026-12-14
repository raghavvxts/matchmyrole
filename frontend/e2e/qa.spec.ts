import { test, expect } from "@playwright/test";

const resume =
  "Alex Example\nSummary\nEngineer with three years React experience.\nExperience\nReduced latency by 30%.\nSkills\nReact Python SQL\nProjects\nDashboard\nEducation\nBSc";
test("text analysis, seniority, editable builder, draft recovery and clear", async ({
  page,
}) => {
  const serverAnalyses: string[] = [];
  await page.route("**/analyze", route => {
    serverAnalyses.push(route.request().url());
    return route.abort();
  });
  await page.route(/\/(recommendations|skills-analysis|cover-letter)$/, route =>
    route.fulfill({ status: 503, json: { error: "Unavailable" } }));
  await page.route("**/parse-resume", (route) =>
    route.fulfill({
      json: {
        personal_info: { name: "Alex Example" },
        experience: [],
        education: [],
        projects: [],
        skills: { languages: "Python" },
        source_text: resume,
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Paste Text", exact: true }).click();
  await page.getByLabel("Resume text", { exact: true }).fill(resume);
  await page.getByLabel("Seniority", { exact: true }).selectOption("senior");
  await page.getByRole("button", { name: "Run Analysis", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Analysis Report" }),
  ).toBeVisible();
  await expect(
    page.getByText(/ats readiness score/i, { exact: false }),
  ).toBeVisible();
  expect(serverAnalyses).toEqual([]);
  await page.getByRole("link", { name: "Edit & export", exact: true }).click();
  await page.getByLabel("Name", { exact: true }).fill("Alex Updated");
  await page
    .getByRole("checkbox", { name: "Save draft on this device" })
    .check();
  await page.reload();
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(
    "Alex Updated",
  );
  await page.getByRole("button", { name: "Clear data", exact: true }).click();
  await page.getByRole("link", { name: "Dashboard", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Paste Text", exact: true }),
  ).toBeVisible();
});

for (const first of ["draft", "suggestions"] as const) {
  test(`review controls unlock independently when ${first} arrives first`, async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.emulateMedia({ colorScheme: first === "draft" ? "light" : "dark" });
    let finishDraft!: () => void;
    let finishSuggestions!: () => void;
    const draft = new Promise<void>(resolve => { finishDraft = resolve; });
    const suggestions = new Promise<void>(resolve => { finishSuggestions = resolve; });
    await page.route("**/analyze", route => route.fulfill({ json: {
      score: 80, source_text: resume, missing_keywords: [],
      ai_recommendations: { status: "pending" },
    } }));
    await page.route("**/parse-resume", async route => {
      await draft;
      await route.fulfill({ json: { personal_info: { name: "Alex" }, source_text: resume.replaceAll("\n", "\r\n") } });
    });
    await page.route("**/recommendations", async route => {
      await suggestions;
      await route.fulfill({ json: { status: "ok", strengths: [], rewritten_bullets: [] } });
    });
    let finishSkills!: () => void;
    let finishCover!: () => void;
    const skillsResponse = new Promise<void>(resolve => { finishSkills = resolve; });
    const coverResponse = new Promise<void>(resolve => { finishCover = resolve; });
    await page.route("**/skills-analysis", async route => {
      await skillsResponse;
      await route.fulfill({ json: { technical: { score: 80, skills: ["React"] } } });
    });
    await page.route("**/cover-letter", async route => {
      await coverResponse;
      await route.fulfill({ json: { cover_letter: "Dear hiring team," } });
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Paste Text", exact: true }).click();
    await page.getByLabel("Resume text", { exact: true }).fill(resume);
    await page.getByRole("button", { name: "Run Analysis" }).click();
    const pendingDraft = page.getByRole("button", { name: "Preparing editable draft…" });
    const pendingSuggestions = page.getByRole("button", { name: "Preparing writing suggestions…" });
    const readyDraft = page.getByRole("link", { name: "Review & edit resume" });
    const readySuggestions = page.getByRole("button", { name: "View writing suggestions" });
    await expect(pendingDraft).toBeDisabled();
    await expect(pendingSuggestions).toBeDisabled();
    const dock = page.getByRole("navigation", { name: "Primary navigation" });
    const locked = dock.getByRole("button", { name: "Builder" });
    await expect(locked).toBeDisabled();
    const icon = locked.locator("svg");
    const color = await icon.evaluate(el => getComputedStyle(el).color);
    await locked.hover({ force: true });
    await expect(icon).toHaveCSS("color", color);
    await expect(locked.locator("span")).toHaveCSS("color", color);
    await locked.click({ force: true });
    await expect(pendingDraft).toBeVisible();
    for (const name of ["Skills", "Cover"]) {
      const button = dock.getByRole("button", { name });
      await expect(button).toBeDisabled();
      await button.evaluate(el => el.focus());
      await expect(button).not.toBeFocused();
    }
    if (first === "draft") {
      finishCover();
      await expect(dock.getByRole("link", { name: "Cover" })).toBeVisible();
      await expect(dock.getByRole("button", { name: "Skills" })).toBeDisabled();
      finishDraft();
      await expect(readyDraft).toBeVisible();
      await expect(pendingSuggestions).toBeDisabled();
      finishSuggestions();
    } else {
      finishSkills();
      await expect(dock.getByRole("link", { name: "Skills" })).toBeVisible();
      await expect(dock.getByRole("button", { name: "Cover" })).toBeDisabled();
      finishSuggestions();
      await expect(readySuggestions).toBeEnabled();
      await expect(pendingDraft).toBeDisabled();
      finishDraft();
    }
    await expect(dock.getByRole("link", { name: "Builder" })).toBeVisible();
    await expect(readyDraft).toBeVisible();
    await expect(readySuggestions).toBeEnabled();
    if (first === "draft") finishSkills();
    else finishCover();
    await expect(dock.getByRole("link", { name: "Skills" })).toBeVisible();
    const cover = dock.getByRole("link", { name: "Cover" });
    await cover.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/cover$/);
  });
}

test("default PDF audit opens while all model requests are unavailable", async ({ page }) => {
  const paths: string[] = [];
  await page.route(/\/(analyze|parse-resume|recommendations|skills-analysis|cover-letter)$/, async route => {
    paths.push(new URL(route.request().url()).pathname.split("/").pop()!);
    await route.fulfill({ status: 503, json: { error: "Backend starting" } });
  });
  await page.setViewportSize({ width: 402, height: 874 });
  await page.goto("/");
  await page.getByLabel("Choose a resume PDF").setInputFiles("e2e/fixtures/general-audit.pdf");
  await page.getByRole("button", { name: "Run Analysis" }).click();
  await expect(page.getByRole("heading", { name: "Analysis Report" })).toBeVisible();
  const score = page.getByRole("region", { name: "Score summary" });
  await expect(score).toContainText("75 / 100");
  await expect(score).toContainText("80%");
  await expect.poll(() => paths.length).toBe(4);
  expect(paths.sort()).toEqual(["cover-letter", "parse-resume", "recommendations", "skills-analysis"]);
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  for (const name of ["Builder", "Skills", "Cover"]) {
    await expect(nav.getByRole("button", { name })).toBeDisabled();
  }
});

test("a pending role comparison keeps the form visible and can be cancelled", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\/(analyze|parse-resume)$/, async route => {
    await pending;
    await route.fulfill({ json: {} }).catch(() => {});
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Paste Text" }).click();
  await page.getByLabel("Resume text", { exact: true }).fill(resume);
  await page.getByRole("button", { name: /example roles/i }).click();
  await page.getByRole("button", { name: "Run Analysis" }).click();
  await expect(page.getByRole("status")).toContainText("Checking your resume against the role");
  await expect(page.getByLabel("Resume text", { exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  release();
  await expect(page.getByLabel("Resume text", { exact: true })).toHaveValue(resume);
  await expect(page.getByRole("button", { name: "Run Analysis" })).toBeEnabled();
});

test("assistant retry preserves the question and excludes errors from model history", async ({ page }) => {
  const requests: string[] = [];
  await page.route("**/chat", route => {
    const raw = route.request().postData() || "";
    requests.push(raw);
    return route.fulfill(requests.length === 1
      ? { status: 503, json: { error: "Assistant temporarily unavailable" } }
      : { json: { reply: "Your resume lists React. Describe the project where you used it." } });
  });
  await page.goto("/");
  await page.evaluate(text => localStorage.setItem("resumaxer-draft-v1", JSON.stringify({
    resumeText: text,
    result: { score: 80, missing_keywords: [], action_plan: ["Explain React experience"] },
  })), resume);
  await page.reload();
  await page.getByRole("button", { name: "Get guidance" }).click();
  const dialog = page.getByRole("dialog", { name: "Resume assistant" });
  const message = "How can I describe my React experience?";
  await dialog.getByRole("textbox", { name: "Message" }).fill(message);
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("Assistant temporarily unavailable");
  await dialog.getByRole("button", { name: "Retry last question" }).click();
  await expect(dialog.getByText("Your resume lists React. Describe the project where you used it.")).toBeVisible();
  await expect(dialog.locator(".whitespace-pre-wrap").filter({ hasText: message })).toHaveCount(1);
  expect(requests).toHaveLength(2);
  expect(requests[1]).not.toContain("Assistant temporarily unavailable");
});
