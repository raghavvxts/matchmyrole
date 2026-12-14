import { environment } from "../../config/environment";
import { request } from "./request";

type Operation = "parse-resume" | "skills-analysis" | "cover-letter" | "chat";

export async function scanRequest(operation: Operation, body: FormData) {
  if (environment.vercelScan) {
    const pdf = body.get("resume");
    // Stay under Vercel's 4.5 MB ingress limit while preserving 10 MB PDF support.
    if (pdf instanceof File && pdf.size > 4_000_000) {
      const { readAuditPdf } = await import("../../lib/pdfAudit");
      const text = await readAuditPdf(pdf);
      if (!text) throw new Error("Could not read this PDF. Paste the resume text to continue.");
      body.delete("resume");
      body.set("resume_text", text);
    }
  }
  const base = environment.vercelScan ? "/api" : environment.apiUrl;
  return request(`${base}/${operation}`, { method: "POST", body });
}
