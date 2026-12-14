import { resumeFormData } from "./resumeFormData";
import { scanRequest } from "./scanRequest";

export const chatWithStrategist = async (
  file: File | null,
  resumeText: string,
  resumeInputMode: "pdf" | "text",
  jobDesc: string,
  message: string,
  chatHistory: Array<{ role: string; content: string }>,
  roleLevel: string,
  yearsExperience: number,
): Promise<string> => {
  const text = message.trim();
  if (!text || text.length > 4000) throw new Error("Enter a message of 1 to 4,000 characters.");
  const fd = resumeFormData(
    file,
    resumeText,
    resumeInputMode,
    jobDesc,
    roleLevel,
    yearsExperience,
  );
  fd.append("message", text);
  let remaining = 12000 - text.length;
  const history = [];
  for (const entry of chatHistory.slice(-10).reverse()) {
    if (entry.content.length > 4000 || entry.content.length > remaining) break;
    history.unshift(entry);
    remaining -= entry.content.length;
  }
  fd.append("history", JSON.stringify(history));

  const response = await scanRequest("chat", fd);

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error || "Chat failed. Please retry.");
  }

  const data = await response.json();
  if (data.error) throw new Error(data.error);

  if (typeof data.reply !== "string" || !data.reply.trim()) throw new Error("The assistant returned an empty reply. Please retry.");
  return data.reply;
};
