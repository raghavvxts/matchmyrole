import React from "react";
import { useResumeContext } from "../../../contexts/ResumeContext";


export function HeroSection() {
  const { setFile, setMode, jobDescription, setResumeInputMode, setShowConfigDrawer } = useResumeContext();
  const [error, setError] = React.useState("");
  function configure(input: "pdf" | "text") {
    setResumeInputMode(input);
    setMode(jobDescription.trim() ? "custom" : "audit");
    setShowConfigDrawer(true);
  }
  return <div className="desk-design"><div className="desk-sequence"><section className="desk"><div className="copy">
    <h1>Application Desk</h1><p>Your resume and the role. Side by side.</p>
    <div className="actions"><label className="upload">Choose a resume<input type="file" accept=".pdf,application/pdf" aria-label="Choose a resume PDF" onChange={event => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      if (file.size > 10 * 1024 * 1024 || !(file.type === "application/pdf" || (!file.type && /\.pdf$/i.test(file.name)))) {
        setError("Choose a PDF of 10 MB or less."); return;
      }
      setError(""); setFile(file); configure("pdf");
    }} /></label><button aria-label="Paste Text" onClick={() => configure("text")}>Paste resume text</button></div>
    <small id="file-note">PDF up to 10 MB</small>
    {error && <p role="alert">{error}</p>}</div>
    <div className="stage" aria-label="Sample resume paired with its target role"><article className="brief"><small>Role brief</small><h2>Product<br />Designer</h2><hr /><p>Interaction design</p><p>Customer research</p><p>Design systems</p></article><article className="resume"><small>Portfolio resume</small><h2>Mara Ellis</h2><p>Product designer</p><hr /><strong>Experience</strong><p>Redesigned the mobile checkout flow across four markets.</p><strong>Research</strong><p>Interviewed twelve customers before prototyping.</p></article></div>
    </section></div></div>;
}
