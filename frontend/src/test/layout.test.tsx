import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { ResumeProvider } from "../contexts/ResumeContext";
import { InteractionProvider } from "../contexts/InteractionContext";
import { DashboardPage } from "../features/dashboard/components/DashboardPage";
import { ResumeBuilder } from "../features/builder/components/ResumeBuilder";
import { SkillsAnalysisView } from "../features/skills/components/SkillsAnalysisView";
import { CoverLetterView } from "../features/cover-letter/components/CoverLetterView";

afterEach(cleanup);

it("keeps the same artwork across navigation and entering the editor", () => {
  localStorage.clear();
  const { container } = render(
    <MemoryRouter>
      <InteractionProvider>
        <ResumeProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/builder" element={<ResumeBuilder />} />
              <Route path="/skills" element={<SkillsAnalysisView />} />
              <Route path="/cover" element={<CoverLetterView />} />
            </Route>
          </Routes>
        </ResumeProvider>
      </InteractionProvider>
    </MemoryRouter>,
  );
  const artwork = container.querySelector(
    '.app-background',
  );
  expect(artwork).not.toBeNull();
  expect(screen.queryByRole("link", { name: "Resume Builder" })).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: "Resume builder" }));
  fireEvent.click(screen.getByRole("button", { name: "Start an empty resume" }));
  for (const name of ["Skills Analysis", "Cover Letter"]) {
    expect(screen.getByRole("button", { name })).toBeDisabled();
  }
  fireEvent.change(screen.getByLabelText("Name", { exact: true }), { target: { value: "Alex" } });
  for (const name of ["Skills Analysis", "Cover Letter"]) {
    expect(screen.getByRole("button", { name })).toBeDisabled();
  }
  fireEvent.click(screen.getByRole("link", { name: "Resume Builder" }));
  expect(
    container.querySelector('.app-background'),
  ).toBe(artwork);
  expect(screen.queryByRole("link", { name: "Edit & export" })).toBeNull();
});
