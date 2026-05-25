"use client";

import { useState } from "react";
import { ProfileDrawerPanel, type ProfileTab } from "./profile-panel";

type ProfileSummary = {
  skills: number;
  projects: number;
  experience: number;
  topSkills: string[];
  latestRole: string | null;
  latestCompany: string | null;
  topProjects: string[];
};

export function ProfileSectionCards({ summary }: { summary: ProfileSummary }) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>("skills");

  function openPanel(tab: ProfileTab) {
    setActiveTab(tab);
    setPanelOpen(true);
  }

  const cards: {
    tab: ProfileTab;
    icon: string;
    label: string;
    count: number;
    accentColor: string;
    preview: React.ReactNode;
  }[] = [
    {
      tab: "skills",
      icon: "⚡",
      label: "Skills",
      count: summary.skills,
      accentColor: "#6366f1",
      preview: summary.topSkills.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {summary.topSkills.slice(0, 6).map((s) => (
            <span
              key={s}
              className="rounded-full px-2.5 py-0.5 text-[10px] font-medium"
              style={{ background: "rgba(99,102,241,0.1)", color: "#6366f1" }}
            >
              {s}
            </span>
          ))}
          {summary.topSkills.length > 6 && (
            <span className="text-[10px] text-[var(--text-muted)] self-center">+{summary.topSkills.length - 6} more</span>
          )}
        </div>
      ) : (
        <p className="mt-2 text-xs text-[var(--text-muted)] italic">No skills added yet</p>
      ),
    },
    {
      tab: "projects",
      icon: "🚀",
      label: "Projects",
      count: summary.projects,
      accentColor: "#8b5cf6",
      preview: summary.topProjects.length > 0 ? (
        <ul className="mt-2 space-y-0.5">
          {summary.topProjects.slice(0, 3).map((p) => (
            <li key={p} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: "#8b5cf6" }} />
              <span className="truncate">{p}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-[var(--text-muted)] italic">No projects added yet</p>
      ),
    },
    {
      tab: "experience",
      icon: "💼",
      label: "Experience",
      count: summary.experience,
      accentColor: "#10b981",
      preview: summary.latestRole ? (
        <div className="mt-2">
          <p className="text-xs font-medium text-[var(--text-primary)] truncate">{summary.latestRole}</p>
          {summary.latestCompany && (
            <p className="text-[10px] text-[var(--text-muted)] truncate">{summary.latestCompany}</p>
          )}
        </div>
      ) : (
        <p className="mt-2 text-xs text-[var(--text-muted)] italic">No experience added yet</p>
      ),
    },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.tab}
            className="card group relative cursor-pointer overflow-hidden transition-all duration-200 hover:shadow-lg"
            onClick={() => openPanel(card.tab)}
            style={{ borderColor: "var(--border)" }}
          >
            {/* Accent line */}
            <div
              className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              style={{ background: card.accentColor }}
            />

            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">{card.icon}</span>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{card.label}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-bold"
                  style={{ background: `${card.accentColor}18`, color: card.accentColor }}
                >
                  {card.count}
                </span>
                <span className="rounded-lg p-1.5 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" style={{ background: "var(--surface-2)" }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
                  </svg>
                </span>
              </div>
            </div>

            {/* Preview */}
            {card.preview}

            {/* Edit hint */}
            <p className="mt-3 text-[10px] font-medium opacity-0 transition-opacity duration-150 group-hover:opacity-100" style={{ color: card.accentColor }}>
              Click to edit →
            </p>
          </div>
        ))}
      </div>

      <ProfileDrawerPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        defaultTab={activeTab}
      />
    </>
  );
}
