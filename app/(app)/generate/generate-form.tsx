"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { generateRequestSchema } from "@/lib/validations/generate";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

type FormValues = z.input<typeof generateRequestSchema>;

const TEMPLATES = [
  { id: "classic-minimal",  label: "Classic Minimal",   desc: "Clean, timeless layout" },
  { id: "tech-focused",     label: "Tech-Focused",      desc: "Great for engineering roles" },
  { id: "modern-clean",     label: "Modern Clean",      desc: "Contemporary design" },
  { id: "executive-formal", label: "Executive Formal",  desc: "Senior & leadership roles" },
  { id: "fresh-graduate",   label: "Fresh Graduate",    desc: "Entry-level & internships" },
];

export function GenerateForm() {
  const router  = useRouter();
  const [stage, setStage] = useState<"idle" | "generating" | "saving" | "done">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("Initializing...");
  const [streamedText, setStreamedText] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(generateRequestSchema),
    defaultValues: {
      template_id:  "classic-minimal",
      accent_color: "#4f46e5",
      page_length:  "auto",
    },
  });

  const selectedTemplate = watch("template_id");

  async function onSubmit(values: FormValues) {
    setStage("generating");
    setStreamedText("");
    setStatusMessage("Connecting to stream...");
    setProgress(5);

    try {
      const streamRes = await fetch("/api/generate/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_description: values.job_description,
          template_id: values.template_id,
          accent_color: values.accent_color,
          page_length: values.page_length,
          job_title: values.job_title || undefined,
          company_name: values.company_name || undefined,
        }),
      });

      if (!streamRes.ok) {
        const errJson = await streamRes.json().catch(() => ({}));
        throw new Error(errJson.error ?? "Failed to initiate generation stream.");
      }

      const reader = streamRes.body?.getReader();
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

          // Parse SSE event name
          const eventMatch = cleanLine.match(/^event:\s*(\w+)/m);
          const dataMatch = cleanLine.match(/^data:\s*(.+)$/m);

          if (!eventMatch || !dataMatch) continue;

          const eventType = eventMatch[1];
          const dataStr = dataMatch[1];

          try {
            const parsedData = JSON.parse(dataStr);

            if (eventType === "status") {
              const msg = parsedData.message;
              setStatusMessage(msg);
              if (msg.includes("Ingesting")) setProgress(15);
              else if (msg.includes("Analyzing")) setProgress(35);
              else if (msg.includes("Tailoring")) setProgress(55);
              else if (msg.includes("Assembling")) setProgress(70);
              else if (msg.includes("Generating")) setProgress(85);
              else if (msg.includes("Verifying")) setProgress(95);
            } else if (eventType === "content") {
              accumulatedText += parsedData.text;
              setStreamedText(accumulatedText);
              
              const box = document.getElementById("stream-box");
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

      setStage("saving");
      setStatusMessage("Saving tailored resume into database...");
      setProgress(97);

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

      const saveRes = await fetch("/api/generate/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_description: values.job_description,
          template_id: values.template_id,
          accent_color: values.accent_color,
          page_length: values.page_length,
          job_title: values.job_title || undefined,
          company_name: values.company_name || undefined,
          result: parsedResult,
        }),
      });

      const saveJson = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) {
        throw new Error(saveJson.error ?? "Failed to save tailored resume.");
      }

      setProgress(100);
      setStage("done");
      toast.success("Resume tailored successfully!");

      router.push(`/generate/result?id=${encodeURIComponent(saveJson.resume_id)}`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
      setStage("idle");
    }
  }

  const isLoading = isSubmitting || stage === "generating" || stage === "saving";

  if (stage === "generating" || stage === "saving" || stage === "done") {
    return (
      <div className="card mx-auto max-w-2xl space-y-8 p-8 text-center animate-fade-in">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <svg className="h-full w-full -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="var(--border)"
                strokeWidth="6"
                fill="transparent"
                className="text-[var(--border)]"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="var(--brand)"
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={251}
                strokeDashoffset={251 - (251 * progress) / 100}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute text-lg font-bold tabular-nums text-[var(--text-primary)]">
              {progress}%
            </span>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {stage === "saving" ? "Finalizing Resume..." : "Generating tailored resume"}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)] animate-pulse">
              {statusMessage}
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-black/5 p-4 text-left font-mono text-xs text-[var(--text-secondary)] dark:bg-black/30 animate-fade-in" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between border-b pb-2 mb-2" style={{ borderColor: "var(--border)" }}>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Live AI Output Stream</span>
            <span className="text-[10px] tabular-nums text-[var(--text-muted)]">{streamedText.length} chars received</span>
          </div>
          <div className="h-44 overflow-y-auto whitespace-pre-wrap leading-relaxed opacity-80 scrollbar-none" id="stream-box">
            {streamedText || "Waiting for stream connection..."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Job description */}
      <div className="card space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Job Description</h2>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">Paste the full job posting — the more detail, the better the match.</p>
        </div>
        <div>
          <textarea
            rows={14}
            className="input-base resize-none font-mono text-xs leading-relaxed"
            placeholder="Paste the full job posting here…"
            {...register("job_description")}
          />
          {errors.job_description && (
            <p className="mt-1.5 text-xs text-red-500">{errors.job_description.message}</p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Job title <span className="text-[var(--text-muted)]">(optional)</span>
            </label>
            <input className="input-base" placeholder="e.g. Senior Software Engineer" {...register("job_title")} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Company <span className="text-[var(--text-muted)]">(optional)</span>
            </label>
            <input className="input-base" placeholder="e.g. Acme Corp" {...register("company_name")} />
          </div>
        </div>
      </div>

      {/* Template picker */}
      <div className="card space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">Template</h2>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">Choose a layout that fits the role.</p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((t) => {
            const isSelected = selectedTemplate === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setValue("template_id", t.id as FormValues["template_id"])}
                className="rounded-xl border p-3 text-left transition-all duration-150"
                style={{
                  borderColor:      isSelected ? "var(--brand)"   : "var(--border)",
                  background:       isSelected ? "rgba(99,102,241,0.06)" : "var(--surface-1)",
                  boxShadow:        isSelected ? "var(--shadow-glow)" : "none",
                }}
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">{t.label}</p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{t.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Customisation */}
      <div className="card">
        <h2 className="mb-4 text-base font-semibold text-[var(--text-primary)]">Customisation</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Accent color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                className="h-10 w-14 cursor-pointer rounded-lg border bg-transparent p-1"
                style={{ borderColor: "var(--border)" }}
                {...register("accent_color")}
              />
              <span className="text-xs text-[var(--text-muted)]">Used for headings &amp; borders</span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Page length</label>
            <select
              className="input-base"
              {...register("page_length")}
            >
              <option value="auto">Auto (AI decides)</option>
              <option value="1">1 page</option>
              <option value="2">2 pages</option>
            </select>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-4">
        <Button
          type="submit"
          size="lg"
          variant="gradient"
          loading={isLoading}
          className="min-w-[180px]"
        >
          {isLoading ? "Generating…" : "Generate resume"}
        </Button>
        {isLoading && (
          <p className="animate-pulse text-sm text-[var(--text-secondary)]">
            AI is reading the job description and building your resume…
          </p>
        )}
      </div>
    </form>
  );
}
