import type { AnalysisResult } from "../types";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

const sectionWeights = { summary: 15, skills: 20, experience: 25, projects: 15, education: 10 };
type Section = keyof typeof sectionWeights;
const sectionAdvice: Partial<Record<Section, string>> = {
  summary: "Add a high-impact profile summary explaining your core value proposition.",
  skills: "Add a categorized Skills section showing your technical stack.",
  experience: "Add a detailed professional experience section with chronological order.",
  projects: "Add a projects section highlighting at least 2 relevant projects.",
};

// Match the section and metric weights used by the general audit in backend/app.py.
export function auditText(text: string, role: string, years: number): AnalysisResult {
  const headings = [...text.matchAll(/\b(?:professional)?(summary|objective)\b|\b(?:technical|core)?(skills)\b|\b(?:work)?(experience)\b|\b(?:academic|personal)?(projects?)\b|\b(education)\b/gi)];
  const present = new Set<string>();
  headings.forEach((match, i) => {
    const content = text.slice(match.index! + match[0].length, headings[i + 1]?.index);
    if (!content.trim()) return;
    const section = match.slice(1).find(Boolean)!.toLowerCase();
    present.add(section === "project" ? "projects" : section === "objective" ? "summary" : section);
  });
  const metrics = /\b\d+%(?!\w)|\b\d+\s*(?:ms|sec|seconds|hours|days|x)\b/i.test(text);
  const sections = Object.keys(sectionWeights) as Section[];
  const score = sections.reduce((total, key) => total + (present.has(key) ? sectionWeights[key] : 0), metrics ? 15 : 0);
  const advice = sections.flatMap(key => !present.has(key) && sectionAdvice[key] ? [sectionAdvice[key]!] : []);
  if (!metrics) advice.push("Incorporate measurable achievements (percentages, time saved, dollar value) in your bullet points.");
  advice.push("Use strong action verbs (e.g. Spearheaded, Designed, Optimised) at the start of experience bullets.", "Group skills by category so reviewers can find relevant experience.");
  const firstLine = text.trim().split("\n")[0].trim();
  const coverage = present.size * 20;
  const check = (id: string, label: string, completed: boolean, reason: string) => ({ id, label, completed, reason });
  const message = "Writing suggestions are being prepared.";
  return {
    source_text: text, candidate_name: firstLine.length < 40 && !/resume|cv|curriculum|page/i.test(firstLine) ? firstLine : "Candidate Name",
    role_level: role, years_experience: years, score, action_plan: advice,
    section_scores: Object.fromEntries(sections.map(key => [key, present.has(key) ? 100 : 0])),
    checklist: { completion_percent: score, items: [
      check("score", "Section completeness score is at least 70", score >= 70, `Current structural score: ${score}%`),
      check("coverage", "Core sections coverage is at least 80%", coverage >= 80, `Current section coverage: ${coverage}%`),
      check("summary", "Profile summary section is present", present.has("summary"), present.has("summary") ? "Detected summary section" : "No summary section detected"),
      check("metrics", "At least one quantified achievement exists", metrics, metrics ? "Detected numeric impact" : "No measurable metrics found"),
      check("experience", "Experience section is present", present.has("experience"), present.has("experience") ? "Detected experience section" : "No experience section detected"),
      check("gaps", "Skills matrix is configured", present.has("skills"), present.has("skills") ? "Detected skills section" : "No skills section detected"),
    ] },
    bullet_templates: [
      "Spearheaded the design and delivery of [project/system], resulting in [quantified outcome like 25% efficiency gain].",
      "Optimised backend [service/queries], reducing latency by [measurable metric like 40ms].",
      "Collaborated with cross-functional teams to integrate [feature/service], improving [delivery speed/adoption].",
    ],
    keyword_coverage: coverage, matched_keywords: [], missing_keywords: [],
    matched_phrases: [], missing_phrases: [], suggestions: message,
    ai_recommendations: { status: "pending", message, strengths: [], weak_points: [], rewritten_bullets: [], skills_rewrite: "", summary_rewrite: "", interview_focus: [] },
  };
}

export async function readAuditPdf(file: File): Promise<string | null> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const task = pdfjs.getDocument({ data: await file.arrayBuffer(), disableWorkerRendering: true });
  try {
    const doc = await task.promise;
    if (doc.numPages > 50) throw new Error("PDF exceeds 50 pages. Upload only your resume pages.");
    let text = "";
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      for (const item of content.items) {
        if ("str" in item) text += item.str + (item.hasEOL ? "\n" : "");
      }
      text += "\n";
      if (text.length > 30000) throw new Error("Resume exceeds 30,000 characters.");
      page.cleanup();
    }
    return text.trim() || null;
  } finally {
    await task.destroy();
  }
}
