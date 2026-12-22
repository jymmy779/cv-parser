"use client";

import { useState } from "react";
import type { CvData, ParseResponse } from "@cv/shared";
import { ContactSection } from "./cv-editor/ContactSection";
import { SectionForms } from "./cv-editor/SectionForms";
import { ConfidenceBadge } from "./cv-editor/shared";
import type { SectionKey } from "./cv-editor/types";

const SECTION_LIST: { key: SectionKey; label: string }[] = [
  { key: "summary", label: "Giới thiệu" },
  { key: "experience", label: "Kinh nghiệm" },
  { key: "education", label: "Học vấn" },
  { key: "skills", label: "Kỹ năng" },
  { key: "projects", label: "Dự án" },
  { key: "certifications", label: "Chứng chỉ" },
];

interface CvEditorProps {
  cv: CvData;
  meta: ParseResponse["meta"];
  activeSection: SectionKey | null;
  onChangeSection: (section: SectionKey | null) => void;
  onChangeCv: (next: CvData) => void;
  onSaveChanges: () => void;
}

export function CvEditor({
  cv,
  meta,
  activeSection,
  onChangeSection,
  onChangeCv,
  onSaveChanges,
}: CvEditorProps) {
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);

  function moveExperience(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= cv.experience.length) return;
    const next = [...cv.experience];
    const temp = next[index]!;
    next[index] = next[target]!;
    next[target] = temp;
    onChangeCv({ ...cv, experience: next });
  }


  return (
    <div className="flex flex-col gap-4">
      <ContactSection cv={cv} meta={meta} onChangeCv={onChangeCv} onSaveChanges={onSaveChanges} />

      {/* Danh sách các mục */}
      <div
        role="group"
        aria-label="Danh sách các mục CV"
        className="flex flex-col gap-2"
      >
        {SECTION_LIST.map(({ key, label }) => {
          const isActive = activeSection === key;
          const score = meta.confidence[key] ?? 0;
          return (
            <div
              key={key}
              className={`overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm ${
                isActive ? "ring-1 ring-teal-200" : ""
              }`}
            >
              <button
                type="button"
                aria-expanded={isActive}
                onClick={() => {
                  setEditingEntryId(null);
                  onChangeSection(isActive ? null : key);
                }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-900 ring-1 ring-teal-200"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{label}</span>
                <ConfidenceBadge score={score} />
              </button>
              {isActive && (
                <SectionForms
                  cv={cv}
                  activeSection={key}
                  editingEntryId={editingEntryId}
                  setEditingEntryId={setEditingEntryId}
                  onChangeSection={onChangeSection}
                  onChangeCv={onChangeCv}
                  onSaveChanges={onSaveChanges}
                  moveExperience={moveExperience}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
