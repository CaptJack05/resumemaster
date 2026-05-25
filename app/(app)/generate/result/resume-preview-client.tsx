"use client";

import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { AtsRing } from "@/components/ui/progress";
import Link from "next/link";
import { BlockEditor } from "@/components/resume-editor/block-editor";

type Props = {
  resume: {
    id: string;
    createdAt: Date | string;
    jobTitle: string | null;
    companyName: string | null;
    jobDescription: string | null;
    templateId: string;
    accentColor: string;
    pageLengthPref: string | null;
    resumeHtml: string;
    atsScore: number;
    applicationStatus: string;
    notes: string | null;
    keywordsMatched: any;
    keywordsMissing: any;
    suggestions: any;
  };
};

const STATUS_OPTIONS = ["saved", "applied", "interviewing", "offered", "rejected"] as const;
const STATUS_VARIANTS: Record<string, "muted" | "default" | "warning" | "success" | "danger"> = {
  saved:        "muted",
  applied:      "default",
  interviewing: "warning",
  offered:      "success",
  rejected:     "danger",
};

export function ResumePreviewClient({ resume }: Props) {
  // Status and Notes
  const [status, setStatus] = useState<string>(resume.applicationStatus);
  const [notes, setNotes] = useState<string>(resume.notes ?? "");
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  
  // Zoom & Layout View
  const [zoom, setZoom] = useState<number>(1); // Zoom scale: 0.6 to 1.4
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // --- NEW EDITING & CUSTOMIZATION STATE ---
  const [editMode, setEditMode] = useState<boolean>(false);
  const [editorTab, setEditorTab] = useState<"visual" | "code" | "swap" | "final">("visual");
  const [isFinalized, setIsFinalized] = useState(false);

  const [currentHtml, setCurrentHtml] = useState<string>(resume.resumeHtml);
  const [iframeSrcDoc, setIframeSrcDoc] = useState<string>(resume.resumeHtml);
  const [isVisualEdit, setIsVisualEdit] = useState<boolean>(false);
  const [isSavingHtml, setIsSavingHtml] = useState(false);

  // ATS and keywords live states (so they update instantly when re-generated!)
  const [atsScore, setAtsScore] = useState<number>(resume.atsScore);
  const [keywordsMatched, setKeywordsMatched] = useState<string[]>(
    Array.isArray(resume.keywordsMatched) ? (resume.keywordsMatched as string[]) : []
  );
  const [keywordsMissing, setKeywordsMissing] = useState<string[]>(
    Array.isArray(resume.keywordsMissing) ? (resume.keywordsMissing as string[]) : []
  );
  const [suggestions, setSuggestions] = useState<string[]>(
    Array.isArray(resume.suggestions) ? (resume.suggestions as string[]) : []
  );

  // Profile data for customizing & swapping sections
  const [profile, setProfile] = useState<any>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  
  const [orderedExperience, setOrderedExperience] = useState<any[]>([]);
  const [includedExperience, setIncludedExperience] = useState<string[]>([]);

  const [orderedSkills, setOrderedSkills] = useState<any[]>([]);
  const [includedSkills, setIncludedSkills] = useState<string[]>([]);

  const [orderedProjects, setOrderedProjects] = useState<any[]>([]);
  const [includedProjects, setIncludedProjects] = useState<string[]>([]);

  const [orderedEducation, setOrderedEducation] = useState<any[]>([]);
  const [includedEducation, setIncludedEducation] = useState<string[]>([]);

  // Streaming re-generation state
  const [reGenStage, setReGenStage] = useState<"idle" | "generating" | "saving" | "done">("idle");
  const [reGenProgress, setReGenProgress] = useState<number>(0);
  const [reGenStatus, setReGenStatus] = useState<string>("Initializing...");
  const [reGenStreamText, setReGenStreamText] = useState<string>("");

  // Status updating handler
  const handleStatusChange = async (newStatus: string) => {
    const prevStatus = status;
    setStatus(newStatus);
    try {
      const res = await fetch(`/api/resumes/${resume.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationStatus: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      toast.success(`Status updated to "${newStatus}"!`);
    } catch {
      setStatus(prevStatus);
      toast.error("Failed to update status. Please try again.");
    }
  };

  // Debounced Notes Autosave
  useEffect(() => {
    if (notes === (resume.notes ?? "")) return;

    const timer = setTimeout(async () => {
      setIsSavingNotes(true);
      try {
        const res = await fetch(`/api/resumes/${resume.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notes }),
        });
        if (!res.ok) throw new Error();
      } catch {
        toast.error("Failed to autosave notes.");
      } finally {
        setIsSavingNotes(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [notes, resume.id, resume.notes]);

  // Load profile for swapping sections
  useEffect(() => {
    if (editMode && !profile) {
      setIsLoadingProfile(true);
      fetch("/api/profile")
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((data) => {
          setProfile(data.profile);
          if (data.profile) {
            setOrderedExperience(data.profile.workExperiences);
            setIncludedExperience(data.profile.workExperiences.map((w: any) => w.id));

            setOrderedSkills(data.profile.skills);
            setIncludedSkills(data.profile.skills.map((s: any) => s.id));

            setOrderedProjects(data.profile.projects);
            setIncludedProjects(data.profile.projects.map((p: any) => p.id));

            setOrderedEducation(data.profile.educations);
            setIncludedEducation(data.profile.educations.map((e: any) => e.id));
          }
        })
        .catch(() => toast.error("Could not fetch master profile for customization."))
        .finally(() => setIsLoadingProfile(false));
    }
  }, [editMode, profile]);

  // Debounced Autosave for resume HTML edits
  useEffect(() => {
    if (currentHtml === resume.resumeHtml) return;

    const timer = setTimeout(async () => {
      setIsSavingHtml(true);
      try {
        const res = await fetch(`/api/resumes/${resume.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeHtml: currentHtml }),
        });
        if (!res.ok) throw new Error();
        toast.success("Resume edits saved!");
      } catch {
        toast.error("Failed to autosave resume content.");
      } finally {
        setIsSavingHtml(false);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [currentHtml, resume.id, resume.resumeHtml]);

  // Capturing direct on-screen edits in visual mode
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc || !doc.body) return;

    if (isVisualEdit) {
      doc.body.contentEditable = "true";

      // Inject hover helper styles into the iframe
      const styleId = "editor-helper-styles";
      let styleNode = doc.getElementById(styleId);
      if (!styleNode) {
        styleNode = doc.createElement("style");
        styleNode.id = styleId;
        styleNode.textContent = `
          [contenteditable="true"]:hover {
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.4);
            outline: none;
            cursor: text;
          }
          [contenteditable="true"]:focus {
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.7);
            outline: none;
          }
        `;
        doc.head.appendChild(styleNode);
      }

      const handleInput = () => {
        const html = doc.documentElement.outerHTML;
        setCurrentHtml(html);
      };

      doc.body.addEventListener("input", handleInput);
      doc.body.addEventListener("blur", handleInput);

      return () => {
        doc.body.removeEventListener("input", handleInput);
        doc.body.removeEventListener("blur", handleInput);
      };
    } else {
      doc.body.contentEditable = "false";
      const styleNode = doc.getElementById("editor-helper-styles");
      if (styleNode) styleNode.remove();
    }
  }, [isVisualEdit, iframeSrcDoc]);

  // Sync code editor changes to the iframe after 800ms of not typing
  useEffect(() => {
    if (editorTab !== "code") return;

    const timer = setTimeout(() => {
      setIframeSrcDoc(currentHtml);
    }, 800);

    return () => clearTimeout(timer);
  }, [currentHtml, editorTab]);

  // Trigger streaming re-generation using custom selections
  const handleRegenerate = async () => {
    setReGenStage("generating");
    setReGenProgress(5);
    setReGenStatus("Connecting to generation stream...");
    setReGenStreamText("");

    try {
      const activeExp = orderedExperience.filter((w) => includedExperience.includes(w.id)).map((w) => w.id);
      const activeSkills = orderedSkills.filter((s) => includedSkills.includes(s.id)).map((s) => s.id);
      const activeProj = orderedProjects.filter((p) => includedProjects.includes(p.id)).map((p) => p.id);
      const activeEd = orderedEducation.filter((e) => includedEducation.includes(e.id)).map((e) => e.id);

      const resStream = await fetch("/api/generate/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_description: resume.jobDescription ?? "",
          template_id: resume.templateId,
          accent_color: resume.accentColor,
          page_length: resume.pageLengthPref ?? "auto",
          job_title: resume.jobTitle ?? undefined,
          company_name: resume.companyName ?? undefined,
          included_experience: activeExp,
          included_skills: activeSkills,
          included_projects: activeProj,
          included_education: activeEd,
        }),
      });

      if (!resStream.ok) {
        const errJson = await resStream.json().catch(() => ({}));
        throw new Error(errJson.error ?? "Failed to re-generate.");
      }

      const reader = resStream.body?.getReader();
      if (!reader) throw new Error("Stream is not readable.");

      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          const eventMatch = cleanLine.match(/^event:\s*(\w+)/m);
          const dataMatch = cleanLine.match(/^data:\s*(.+)$/m);

          if (!eventMatch || !dataMatch) continue;

          const eventType = eventMatch[1];
          const dataStr = dataMatch[1];

          try {
            const parsedData = JSON.parse(dataStr);

            if (eventType === "status") {
              const msg = parsedData.message;
              setReGenStatus(msg);
              if (msg.includes("Ingesting")) setReGenProgress(15);
              else if (msg.includes("Analyzing")) setReGenProgress(35);
              else if (msg.includes("Tailoring")) setReGenProgress(55);
              else if (msg.includes("Assembling")) setReGenProgress(70);
              else if (msg.includes("Generating")) setReGenProgress(85);
              else if (msg.includes("Verifying")) setReGenProgress(95);
            } else if (eventType === "content") {
              accumulatedText += parsedData.text;
              setReGenStreamText(accumulatedText);
              
              const box = document.getElementById("regen-stream-box");
              if (box) box.scrollTop = box.scrollHeight;
            } else if (eventType === "error") {
              throw new Error(parsedData.error);
            }
          } catch (e) {
            if (e instanceof Error && e.message.includes("generation")) {
              throw e;
            }
          }
        }
      }

      setReGenStage("saving");
      setReGenStatus("Updating database with newly generated resume...");
      setReGenProgress(97);

      let parsedResult;
      try {
        const start = accumulatedText.indexOf("{");
        const end = accumulatedText.lastIndexOf("}");
        if (start >= 0 && end > start) {
          parsedResult = JSON.parse(accumulatedText.slice(start, end + 1));
        } else {
          parsedResult = JSON.parse(accumulatedText);
        }
      } catch {
        throw new Error("AI did not return a valid structured JSON output.");
      }

      // Save using PATCH /api/resumes/[id] to overwrite
      const saveRes = await fetch(`/api/resumes/${resume.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeHtml: parsedResult.resume_html,
          atsScore: parsedResult.ats_score,
          keywordsMatched: parsedResult.keywords_matched,
          keywordsMissing: parsedResult.keywords_missing,
          suggestions: parsedResult.suggestions,
          contentExcluded: parsedResult.content_excluded,
          sectionsIncluded: parsedResult.sections_included,
        }),
      });

      if (!saveRes.ok) {
        throw new Error("Failed to save re-generated resume.");
      }

      // Update client states instantly!
      setAtsScore(parsedResult.ats_score);
      setKeywordsMatched(parsedResult.keywords_matched);
      setKeywordsMissing(parsedResult.keywords_missing);
      setSuggestions(parsedResult.suggestions);
      setCurrentHtml(parsedResult.resume_html);
      setIframeSrcDoc(parsedResult.resume_html);

      setReGenProgress(100);
      setReGenStage("done");
      toast.success("Resume re-generated and updated!");
      
      setTimeout(() => {
        setReGenStage("idle");
      }, 800);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
      setReGenStage("idle");
    }
  };

  // Reordering helpers
  const moveItem = (list: any[], setList: any, index: number, direction: "up" | "down") => {
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= list.length) return;

    const copy = [...list];
    const temp = copy[index];
    copy[index] = copy[nextIndex];
    copy[nextIndex] = temp;
    setList(copy);
  };

  // Copy HTML helper
  const handleCopyHtml = () => {
    navigator.clipboard.writeText(currentHtml);
    toast.success("Resume HTML copied to clipboard!");
  };

  // Custom high-fidelity iframe print dialog helper
  const handlePrint = () => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    try {
      const printWin = window.open("", "_blank");
      if (!printWin) {
        toast.error("Popup blocked! Please allow popups to print.");
        return;
      }
      printWin.document.write(currentHtml);
      printWin.document.close();
      
      printWin.focus();
      setTimeout(() => {
        printWin.print();
        printWin.close();
      }, 300);
    } catch (e) {
      console.error(e);
      window.print();
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/generate" className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-brand-500 transition">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            New generation
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {resume.jobTitle ?? "Resume"}{resume.companyName ? ` · ${resume.companyName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Tailored on {new Date(resume.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            {" · "}{resume.templateId} template
          </p>
        </div>

        {/* Action Panel */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Autosave Indicator */}
          {isSavingHtml && (
            <span className="text-[10px] text-brand-500 animate-pulse font-medium mr-1.5">Autosaving edits...</span>
          )}

          {/* Toggle Edit Mode */}
          <button
            onClick={() => {
              setEditMode(!editMode);
              setIsVisualEdit(false); // Reset visual edit when toggled
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition ${
              editMode 
                ? "bg-brand-600 text-white border-transparent hover:bg-brand-700 shadow-sm" 
                : "text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
            }`}
            style={!editMode ? { borderColor: "var(--border)", background: "var(--surface-1)" } : {}}
          >
            {editMode ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                View ATS Match
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
                </svg>
                Edit &amp; Customize
              </>
            )}
          </button>

          <button
            onClick={handleCopyHtml}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-4 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-2)]"
            style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            Copy HTML
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border px-4 text-xs font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-2)]"
            style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
            </svg>
            Print / PDF
          </button>
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center rounded-xl bg-[var(--surface-2)] px-4 text-xs font-medium text-[var(--text-primary)] border transition hover:bg-[var(--surface-3)]"
            style={{ borderColor: "var(--border)" }}
          >
            Dashboard
          </Link>
        </div>
      </div>

      {/* Main 2-column workspace */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left Column: Iframe Resume Viewer with responsive tools */}
        <div className="space-y-3 relative">
          
          {/* Live Re-generation Overlay */}
          {reGenStage !== "idle" && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center backdrop-blur-md rounded-2xl border" style={{ background: "rgba(13, 12, 20, 0.8)", borderColor: "var(--border-brand)" }}>
              <div className="flex flex-col items-center justify-center space-y-4 max-w-md w-full">
                {/* Spinner */}
                <div className="relative flex h-20 w-20 items-center justify-center">
                  <svg className="h-full w-full -rotate-90">
                    <circle cx="40" cy="40" r="34" stroke="rgba(255,255,255,0.08)" strokeWidth="5" fill="transparent" />
                    <circle
                      cx="40"
                      cy="40"
                      r="34"
                      stroke="var(--brand)"
                      strokeWidth="5"
                      fill="transparent"
                      strokeDasharray={213.6}
                      strokeDashoffset={213.6 - (213.6 * reGenProgress) / 100}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <span className="absolute text-sm font-bold tabular-nums text-white">{reGenProgress}%</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Regenerating Resume Layout...</h3>
                  <p className="mt-1 text-xs text-slate-300 animate-pulse">{reGenStatus}</p>
                </div>

                {/* Console Log Stream */}
                {reGenStreamText && (
                  <div className="w-full text-left rounded-xl border bg-black/60 p-3 font-mono text-[10px] text-slate-400 mt-4 h-32 overflow-y-auto whitespace-pre-wrap scrollbar-none" id="regen-stream-box">
                    {reGenStreamText}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Visual Editing Float Alert */}
          {isVisualEdit && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-brand-600 text-white rounded-full px-5 py-2 text-xs font-bold flex items-center gap-2 shadow-lg border border-brand-500 animate-bounce">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
              ✏️ Visual Edit Active — Click any text on screen to edit directly!
            </div>
          )}

          {/* Viewer toolbar */}
          <div className="flex items-center justify-between rounded-xl border px-4 py-2 text-xs text-[var(--text-muted)]" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
            {/* View width toggle */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setViewMode("desktop")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${viewMode === "desktop" ? "bg-[var(--surface-3)] text-[var(--text-primary)]" : "hover:text-[var(--text-secondary)]"}`}
              >
                Desktop
              </button>
              <button
                onClick={() => setViewMode("mobile")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${viewMode === "mobile" ? "bg-[var(--surface-3)] text-[var(--text-primary)]" : "hover:text-[var(--text-secondary)]"}`}
              >
                Mobile
              </button>
            </div>

            {/* Zoom scales */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setZoom(z => Math.max(0.6, z - 0.1))}
                disabled={zoom <= 0.6}
                className="h-6 w-6 rounded-lg border flex items-center justify-center font-bold text-sm disabled:opacity-30 hover:bg-[var(--surface-2)]"
                style={{ borderColor: "var(--border)" }}
              >
                -
              </button>
              <span className="tabular-nums font-semibold">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom(z => Math.min(1.4, z + 0.1))}
                disabled={zoom >= 1.4}
                className="h-6 w-6 rounded-lg border flex items-center justify-center font-bold text-sm disabled:opacity-30 hover:bg-[var(--surface-2)]"
                style={{ borderColor: "var(--border)" }}
              >
                +
              </button>
            </div>
          </div>

          {/* Canvas Wrapper */}
          <div
            className="overflow-hidden rounded-2xl border bg-black/[0.03] transition-all duration-300 dark:bg-black/20"
            style={{
              borderColor: "var(--border)",
              padding: viewMode === "mobile" ? "2rem 0" : "0",
            }}
          >
            <div
              className="mx-auto origin-top transition-all duration-200"
              style={{
                width: viewMode === "mobile" ? "380px" : "100%",
                maxWidth: "100%",
                transform: `scale(${zoom})`,
                height: `calc(75vh / ${zoom})`,
                boxShadow: viewMode === "mobile" ? "0 20px 40px -15px rgba(0,0,0,0.3)" : "none",
              }}
            >
              <iframe
                ref={iframeRef}
                title="Resume Tailored Preview"
                className="h-full w-full border-0 bg-white"
                srcDoc={iframeSrcDoc}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Editor Panel OR ATS Analytics */}
        <aside className="space-y-4">
          
          {editMode ? (
            /* --- EDITING PANEL --- */
            <div className="card space-y-4 animate-slide-in">
              <div className="border-b pb-3 mb-1" style={{ borderColor: "var(--border)" }}>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Resume Editor Panel</h3>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Customize copy, raw code, or swap profile items.</p>
              </div>

              {/* Editor Tabs switcher */}
              <div className="flex rounded-xl p-1 bg-[var(--surface-2)] gap-px" style={{ border: "1px solid var(--border)" }}>
                {[
                  { id: "visual", label: "✏️ Visual" },
                  { id: "code",   label: "💻 Code" },
                  { id: "swap",   label: "🔄 Swap" },
                  { id: "final",  label: "📝 Final Edit", highlight: true },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setEditorTab(t.id as "visual" | "code" | "swap" | "final");
                      setIsVisualEdit(t.id === "visual");
                    }}
                    className={`flex-1 rounded-lg py-1.5 text-center text-[10px] font-semibold transition ${
                      editorTab === t.id 
                        ? t.id === "final"
                          ? "bg-gradient-to-r from-brand-600 to-violet-500 text-white shadow-sm"
                          : "bg-[var(--surface-0)] text-[var(--text-primary)] shadow-sm border border-black/5"
                        : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Visual Text Editing controls */}
              {editorTab === "visual" && (
                <div className="space-y-3.5 pt-1 animate-fade-in">
                  <div className="rounded-xl border bg-brand-500/5 p-4 space-y-2" style={{ borderColor: "var(--border-brand)" }}>
                    <p className="text-xs font-bold text-brand-600 dark:text-brand-400">Direct Visual Editor</p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Click directly on any text block, bullet point, or header inside the resume preview. You can type, correct spelling, or delete items natively.
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      All changes auto-save with a debounced delay of 1.5s after you finish typing.
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border bg-[var(--surface-2)]" style={{ borderColor: "var(--border)" }}>
                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">Enable Direct Edit</p>
                      <p className="text-[10px] text-[var(--text-muted)]">Unlocks iframe text modification</p>
                    </div>
                    <button
                      onClick={() => setIsVisualEdit(!isVisualEdit)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isVisualEdit ? "bg-brand-600" : "bg-slate-300 dark:bg-slate-700"}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isVisualEdit ? "translate-x-5" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: Raw HTML code editing */}
              {editorTab === "code" && (
                <div className="space-y-3 pt-1 animate-fade-in">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-bold text-[var(--text-secondary)]">Raw HTML &amp; Inline CSS</p>
                    <button 
                      onClick={() => setIframeSrcDoc(currentHtml)}
                      className="text-[10px] text-brand-600 font-bold hover:underline"
                    >
                      Force Render Sync
                    </button>
                  </div>
                  <textarea
                    rows={16}
                    value={currentHtml}
                    onChange={(e) => setCurrentHtml(e.target.value)}
                    placeholder="<!-- Resume HTML Code -->"
                    className="w-full font-mono text-[10px] leading-relaxed p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-primary)] resize-y min-h-[350px] focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                  <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                    Editing the raw HTML gives you complete control over style overrides, margin tweaks, custom spacing, or column layout reorderings.
                  </p>
                </div>
              )}

              {/* Tab 3: Customizing sections / Swapping projects & skills */}
              {editorTab === "swap" && (
                <div className="space-y-4 pt-1 animate-fade-in">
                  {isLoadingProfile ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-2">
                      <span className="h-5 w-5 border-2 border-brand-500 border-t-transparent animate-spin rounded-full" />
                      <p className="text-xs text-[var(--text-muted)]">Loading profile sections...</p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
                      {/* Guidance banner */}
                      <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed bg-[var(--surface-2)] p-2.5 rounded-xl border border-[var(--border)]">
                        Check the items you wish to include in the tailored resume. Use the up &amp; down arrows to swap the order of your projects and skills!
                      </p>

                      {/* Work Experience Checklist & Ordering */}
                      {orderedExperience.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Work Experience</p>
                          <div className="space-y-1.5">
                            {orderedExperience.map((w, idx) => {
                              const isChecked = includedExperience.includes(w.id);
                              return (
                                <div key={w.id} className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-2)] border text-xs" style={{ borderColor: "var(--border)" }}>
                                  <label className="flex items-center gap-2 cursor-pointer font-medium text-[var(--text-primary)] truncate max-w-[200px]">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {
                                        setIncludedExperience(prev =>
                                          prev.includes(w.id) ? prev.filter((id) => id !== w.id) : [...prev, w.id]
                                        );
                                      }}
                                      className="rounded text-brand-600 border-slate-300 focus:ring-brand-500 h-3.5 w-3.5"
                                    />
                                    <span className="truncate">{w.jobTitle} at {w.company}</span>
                                  </label>
                                  <div className="flex items-center gap-1">
                                    <button
                                      disabled={idx === 0}
                                      onClick={() => moveItem(orderedExperience, setOrderedExperience, idx, "up")}
                                      className="h-5 w-5 flex items-center justify-center border rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      disabled={idx === orderedExperience.length - 1}
                                      onClick={() => moveItem(orderedExperience, setOrderedExperience, idx, "down")}
                                      className="h-5 w-5 flex items-center justify-center border rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition"
                                    >
                                      ▼
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Projects Checklist & Ordering */}
                      {orderedProjects.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 font-sans">Projects (Swap &amp; Choose)</p>
                          <div className="space-y-1.5">
                            {orderedProjects.map((p, idx) => {
                              const isChecked = includedProjects.includes(p.id);
                              return (
                                <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-2)] border text-xs" style={{ borderColor: "var(--border)" }}>
                                  <label className="flex items-center gap-2 cursor-pointer font-medium text-[var(--text-primary)] truncate max-w-[200px]">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {
                                        setIncludedProjects(prev =>
                                          prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                                        );
                                      }}
                                      className="rounded text-brand-600 border-slate-300 focus:ring-brand-500 h-3.5 w-3.5"
                                    />
                                    <span className="truncate">{p.name}</span>
                                  </label>
                                  <div className="flex items-center gap-1">
                                    <button
                                      disabled={idx === 0}
                                      onClick={() => moveItem(orderedProjects, setOrderedProjects, idx, "up")}
                                      className="h-5 w-5 flex items-center justify-center border rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      disabled={idx === orderedProjects.length - 1}
                                      onClick={() => moveItem(orderedProjects, setOrderedProjects, idx, "down")}
                                      className="h-5 w-5 flex items-center justify-center border rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition"
                                    >
                                      ▼
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Skills Checklist & Ordering */}
                      {orderedSkills.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Skills (Swap &amp; Choose)</p>
                          <div className="space-y-1.5">
                            {orderedSkills.map((s, idx) => {
                              const isChecked = includedSkills.includes(s.id);
                              return (
                                <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface-2)] border text-xs" style={{ borderColor: "var(--border)" }}>
                                  <label className="flex items-center gap-2 cursor-pointer font-medium text-[var(--text-primary)] truncate max-w-[200px]">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {
                                        setIncludedSkills(prev =>
                                          prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                                        );
                                      }}
                                      className="rounded text-brand-600 border-slate-300 focus:ring-brand-500 h-3.5 w-3.5"
                                    />
                                    <span className="truncate">{s.name} <span className="text-[10px] text-[var(--text-muted)]">({s.category})</span></span>
                                  </label>
                                  <div className="flex items-center gap-1">
                                    <button
                                      disabled={idx === 0}
                                      onClick={() => moveItem(orderedSkills, setOrderedSkills, idx, "up")}
                                      className="h-5 w-5 flex items-center justify-center border rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      disabled={idx === orderedSkills.length - 1}
                                      onClick={() => moveItem(orderedSkills, setOrderedSkills, idx, "down")}
                                      className="h-5 w-5 flex items-center justify-center border rounded hover:bg-[var(--surface-3)] disabled:opacity-20 transition"
                                    >
                                      ▼
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Education Checklist */}
                      {orderedEducation.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Education</p>
                          <div className="space-y-1.5">
                            {orderedEducation.map((e) => {
                              const isChecked = includedEducation.includes(e.id);
                              return (
                                <div key={e.id} className="flex items-center gap-2 p-2 rounded-lg bg-[var(--surface-2)] border text-xs" style={{ borderColor: "var(--border)" }}>
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => {
                                      setIncludedEducation(prev =>
                                        prev.includes(e.id) ? prev.filter((id) => id !== e.id) : [...prev, e.id]
                                      );
                                    }}
                                    className="rounded text-brand-600 border-slate-300 focus:ring-brand-500 h-3.5 w-3.5"
                                  />
                                  <span className="truncate font-medium text-[var(--text-primary)]">{e.degree} in {e.major ?? "Degree"} at {e.institution}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Regenerate Button */}
                  <button
                    onClick={handleRegenerate}
                    disabled={isLoadingProfile || reGenStage !== "idle"}
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-2.5 font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-sm mt-3"
                  >
                    ✨ Apply &amp; Re-generate
                  </button>
                </div>
              )}

              {/* Tab 4: Final Structured Block Editor */}
              {editorTab === "final" && (
                <div className="space-y-3 pt-1 animate-fade-in">
                  {/* Header */}
                  <div className="rounded-xl border p-3 space-y-1" style={{ borderColor: "var(--border-brand)", background: "rgba(99,102,241,0.04)" }}>
                    <p className="text-xs font-bold text-brand-600 dark:text-brand-400">📝 Final Structured Editor</p>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      Edit each section of your resume as structured blocks. Click a block to focus it, then use the formatting toolbar to apply bold, italic, or change the block type.
                    </p>
                  </div>

                  {/* Block Editor */}
                  {isFinalized ? (
                    <div className="rounded-xl border p-4 text-center space-y-3" style={{ borderColor: "rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.04)" }}>
                      <div className="flex h-10 w-10 mx-auto items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">Resume finalized!</p>
                      <p className="text-[11px] text-[var(--text-muted)]">Your edits have been saved. Use Print / PDF to download.</p>
                      <button
                        onClick={() => setIsFinalized(false)}
                        className="text-[11px] text-brand-500 hover:underline"
                      >
                        Continue editing
                      </button>
                    </div>
                  ) : (
                    <BlockEditor
                      resumeHtml={currentHtml}
                      onHtmlChange={(html) => {
                        setCurrentHtml(html);
                        setIframeSrcDoc(html);
                      }}
                    />
                  )}

                  {/* Finalize button */}
                  {!isFinalized && (
                    <div className="space-y-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
                      <button
                        onClick={() => {
                          setIsFinalized(true);
                          toast.success("Resume finalized! Click Print / PDF to download.");
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-90"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        Finalize Resume
                      </button>
                      <button
                        onClick={handlePrint}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-2)]"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>
                        </svg>
                        Print / Download PDF
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* --- DEFAULT ATS ANALYTICS & LOGS PANEL --- */
            <>
              {/* ATS Performance ring */}
              <div className="card flex items-center gap-4">
                <AtsRing score={atsScore} size={72} strokeWidth={6} />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">ATS Match Grade</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {atsScore >= 75
                      ? "Excellent keyword density and structure layout fit."
                      : atsScore >= 50
                      ? "Good overall, align missing keywords to boost rating."
                      : "Requires extensive tailoring alignment to pass screening."}
                  </p>
                </div>
              </div>

              {/* Interactive Application Tracker Status Options */}
              <div className="card space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Job Application Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {STATUS_OPTIONS.map((s) => {
                    const isActive = status === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleStatusChange(s)}
                        className="transition"
                      >
                        <Badge
                          variant={isActive ? STATUS_VARIANTS[s] : "muted"}
                          className={`ring-offset-background transition-all duration-150 ${isActive ? "ring-2 ring-brand-500 scale-105 font-bold" : "opacity-50 hover:opacity-85"}`}
                          dot={isActive}
                        >
                          {s}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Application Notes */}
              <div className="card space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Application Logs / Notes</p>
                  {isSavingNotes && (
                    <span className="text-[10px] text-brand-500 animate-pulse font-medium">Autosaving...</span>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Log interview stages, contact details, follow-up timelines..."
                  className="input-base text-xs resize-none leading-relaxed font-sans min-h-[100px]"
                />
              </div>

              {/* Keywords matched */}
              {keywordsMatched.length > 0 && (
                <div className="card space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Keywords Matched ({keywordsMatched.length})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {keywordsMatched.map((k) => (
                      <Badge key={String(k)} variant="success">{String(k)}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Gaps detected */}
              {keywordsMissing.length > 0 && (
                <div className="card space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">ATS Missing Gaps ({keywordsMissing.length})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {keywordsMissing.map((k) => (
                      <Badge key={String(k)} variant="warning">{String(k)}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* ATS Improvement Suggestions */}
              {suggestions.length > 0 && (
                <div className="card space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Optimisation Steps</p>
                  <ul className="space-y-3">
                    {suggestions.map((t, i) => (
                      <li key={i} className="flex gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-600 dark:bg-brand-950 dark:text-brand-400">
                          {i + 1}
                        </span>
                        {String(t)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
