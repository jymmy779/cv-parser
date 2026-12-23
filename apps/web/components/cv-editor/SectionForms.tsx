"use client";

import type { SectionPanelProps } from "./types";
import { CertificationsSection } from "./sections/CertificationsSection";
import { EducationSection } from "./sections/EducationSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { SummarySection } from "./sections/SummarySection";

export function SectionForms(props: SectionPanelProps) {
  const { activeSection, onChangeSection, onSaveChanges } = props;

  return (
    <section
      id={`editor-${activeSection}`}
      className="border-t border-slate-200 p-4 sm:p-6"
    >
      {activeSection === "summary" && <SummarySection {...props} />}
      {activeSection === "experience" && <ExperienceSection {...props} />}
      {activeSection === "education" && <EducationSection {...props} />}
      {activeSection === "skills" && <SkillsSection {...props} />}
      {activeSection === "projects" && <ProjectsSection {...props} />}
      {activeSection === "certifications" && <CertificationsSection {...props} />}

      <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => {
            onSaveChanges();
            onChangeSection(null);
          }}
          className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800"
        >
          Xong
        </button>
      </div>
    </section>
  );
}
