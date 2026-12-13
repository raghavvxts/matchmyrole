import { scanRequest } from "./scanRequest";
import { resumeFormData } from "./resumeFormData";

export const generateCoverLetter = async (
  file: File | null,
  resumeText: string,
  resumeInputMode: "pdf" | "text",
  jobDesc: string,
  roleLevel: string,
  yearsExperience: number,
  tone: string,
): Promise<string> => {
  const fd = resumeFormData(
    file,
    resumeText,
    resumeInputMode,
    jobDesc,
    roleLevel,
    yearsExperience,
  );
  fd.append("tone", tone);

  const response = await scanRequest("cover-letter", fd);

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.error || "Failed to generate cover letter");
  }

  const data = await response.json();
  if (data.error) throw new Error(data.error);

  return data.cover_letter;
};
