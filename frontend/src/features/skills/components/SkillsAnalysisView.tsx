/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef } from "react";
import { BrainCircuit } from "lucide-react";
import { useResumeContext } from "../../../contexts/ResumeContext";
import { PlaceholderView } from "../../../components/ui/PlaceholderView";
import { AILoader } from "../../../components/ui/Shared";
import { BarProgress } from "../../../components/ui/Progress";
import { generateSkillsAnalysis } from "../../../services/api/skills";

export const SkillsAnalysisView = () => {
  const {
    sessionVersion,
    file,
    resumeText,
    jobDescription,
    roleLevel,
    resumeInputMode,
    skillsData: data,
    setSkillsData: setData,
    yearsExperience,
    setShowStrategist,
    setStrategistQuery,
  } = useResumeContext();
  const activeVersion = useRef(sessionVersion);
  activeVersion.current = sessionVersion;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const generate = async () => {
    if (!file && !resumeText) {
      setError("Please upload or paste a resume first.");
      return;
    }
    const version = sessionVersion;
    setLoading(true);
    setError(null);
    try {
      const resData = await generateSkillsAnalysis(
        file,
        resumeText,
        resumeInputMode,
        jobDescription,
        roleLevel,
        yearsExperience,
      );
      if (activeVersion.current !== version) return;
      setData(resData);
      if (data) {
        setToast("Analysis refreshed!");
        setTimeout(() => setToast(null), 3000);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!file && !resumeText)
    return (
      <div className="workspace-page">
        <PlaceholderView
          title="Skills Analysis"
          icon={BrainCircuit}
          description="Upload your resume to map out your technical gaps and get upskilling recommendations."
        />
      </div>
    );

  const CategorySection = ({
    title,
    dataObj,
  }: {
    title: string;
    dataObj: any;
  }) => {
    if (!dataObj) return null;
    return (
      <div className="glass-card min-w-0 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-[16px] font-bold text-white">{title}</h3>
          <div className="flex items-center gap-3 w-full sm:w-36">
            <span className="text-label font-semibold text-[#9CA3AF] shrink-0">
              {dataObj.score}/100
            </span>
            <BarProgress value={dataObj.score} color="bg-blue-500" height="h-2" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {dataObj.skills.map((skill: string, i: number) => (
            <span
              key={i}
              className="skill-term"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="workspace-page space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-title font-bold text-white mb-2">
            Skills Analysis
          </h1>
          <p className="text-[#9CA3AF] text-body-sm">
            Explore the skills mentioned in your resume and the evidence behind each one.
          </p>
        </div>
        {!data && !loading && (
          <button
            onClick={generate}
            className="btn-primary px-10 py-4 text-[17px] font-semibold gap-3 sm:shrink-0 hover:-translate-y-0.5 transition-all"
          >
            Analyze Skills
          </button>
        )}
      </header>

      {toast && (
        <div role="status" className="text-sm text-text-secondary">
          {toast}
        </div>
      )}

      {loading && (
        <div className="py-20">
          <AILoader msg="Scanning and categorizing skills..." />
        </div>
      )}

      {error && (
        <div
          className="p-4 rounded-xl mb-6"
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          <p className="text-red-400 text-body-sm">{error}</p>
        </div>
      )}

      {data && !loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <CategorySection
              title="Technical Expertise"
              dataObj={data.technical}
            />
            <CategorySection
              title="Soft Skills"
              dataObj={data.soft}
            />
            <CategorySection
              title="Domain Knowledge"
              dataObj={data.domain}
            />

            {/* Gaps Section */}
            {data.gaps && data.gaps.length > 0 && (
              <div
                className="glass-card p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-[16px] font-bold text-white">
                    Skills to review
                  </h3>
                </div>
                <div className="space-y-3">
                  {data.gaps.map((gap: string, i: number) => (
                    <button
                      type="button"
                      key={i}
                      className="skill-gap"
                      onClick={() => {
                        setShowStrategist(true);
                        setStrategistQuery(
                          `How can I address this skill gap in my resume: ${gap}?`,
                        );
                      }}
                    >
                      <div className="flex gap-3 items-start text-body-sm text-[#D1D5DB] leading-relaxed">
                        <span className="flex-1">{gap}</span>
                      </div>
                      <div className="text-sm text-accent-functional">
                        Review with assistant
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="flex justify-end pt-4 border-t"
            style={{ borderColor: "rgba(255,255,255,0.05)" }}
          >
            <button
              onClick={generate}
              disabled={loading}
              className="btn-secondary px-10 py-4 text-[17px] font-semibold gap-3 shadow-sm border-white/5 hover:bg-white/5 w-full sm:w-auto justify-center hover:-translate-y-0.5 transition-all"
            >
                {loading ? "Re-Analyzing..." : "Re-Analyze"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
