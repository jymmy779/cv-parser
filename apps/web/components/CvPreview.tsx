"use client";

import { useEffect, useRef, useState } from "react";
import type { CvData } from "@cv/shared";

interface CvPreviewProps {
  cv: CvData;
  language: "en" | "vi";
}

function CvDocument({ cv, language }: CvPreviewProps) {
  const {
    contact,
    summary,
    experience,
    education,
    skills,
    projects,
    certifications,
  } = cv;

  const contactLine = [contact.email, contact.phone, contact.location]
    .filter(Boolean)
    .join("  •  ");

  const linksLine = [contact.linkedin, contact.github, contact.website]
    .filter(Boolean)
    .join("  •  ");

  const labels = language === "en"
    ? { fullName: "Full name", summary: "Summary", experience: "Experience", role: "Role", project: "Project name", projects: "Projects", institution: "School / Institution", education: "Education", skill: "Skills", skills: "Skills", certifications: "Certifications" }
    : { fullName: "Họ và tên", summary: "Giới thiệu", experience: "Kinh nghiệm làm việc", role: "Vị trí", project: "Tên dự án", projects: "Dự án", institution: "Trường / Cơ sở đào tạo", education: "Học vấn", skill: "Kỹ năng", skills: "Kỹ năng", certifications: "Chứng chỉ" };

  return (
    <article className="cv-print-document print-only-root mx-auto w-full max-w-[794px] rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm [overflow-wrap:anywhere] sm:p-10">
      <header className="border-b border-slate-300 pb-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {contact.fullName || labels.fullName}
        </h1>
        {contact.jobTitle && (
          <p className="mt-1 text-base font-medium text-teal-800">
            {contact.jobTitle}
          </p>
        )}
        {contactLine && (
          <p className="mt-2 text-xs text-slate-700">{contactLine}</p>
        )}
        {linksLine && (
          <p className="mt-1 text-xs text-slate-600">{linksLine}</p>
        )}
      </header>

      {summary.trim() && (
        <section className="mt-3">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            {labels.summary}
          </h2>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {summary}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="mt-3">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            {labels.experience}
          </h2>
          <div className="mt-2 space-y-2">
            {experience.map((item) => (
              <div key={item.id}>
                <div className="cv-entry-heading flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.role || labels.role}
                    {item.company ? ` — ${item.company}` : ""}
                  </p>
                  <p className="text-xs text-slate-600">
                    {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                  </p>
                </div>
                {item.location && (
                  <p className="text-xs text-slate-600">{item.location}</p>
                )}
                {item.highlights.length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-700">
                    {item.highlights.filter(Boolean).map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="mt-3">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            {labels.projects}
          </h2>
          <div className="mt-2 space-y-2">
            {projects.map((item) => (
              <div key={item.id}>
                <div className="cv-entry-heading flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.name || labels.project}
                    {item.subtitle ? ` – ${item.subtitle}` : ""}
                    {item.role ? ` (${item.role})` : ""}
                  </p>
                  <p className="text-xs text-slate-600">
                    {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                  </p>
                </div>
                {item.url && (
                  <p className="text-xs text-teal-800">{item.url}</p>
                )}
                {item.highlights.length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-700">
                    {item.highlights.filter(Boolean).map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mt-3">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            {labels.education}
          </h2>
          <div className="mt-2 space-y-2">
            {education.map((item) => (
              <div key={item.id}>
                <div className="cv-entry-heading flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.institution || labels.institution}
                  </p>
                  <p className="text-xs text-slate-600">
                    {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                  </p>
                </div>
                <p className="text-sm text-slate-700">
                  {[item.degree, item.field, item.gpa ? `GPA: ${item.gpa}` : ""]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mt-3">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            {labels.skills}
          </h2>
          <div className="mt-1.5 space-y-1 text-sm text-slate-700">
            {skills.map((group) => (
              <p key={group.id}>
                <span className="font-semibold text-slate-900">
                  {group.category || "Kỹ năng"}:{" "}
                </span>
                {group.items.join(", ")}
              </p>
            ))}
          </div>
        </section>
      )}

      {certifications.length > 0 && (
        <section className="mt-3">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            {labels.certifications}
          </h2>
          <ul className="mt-1.5 space-y-0.5 text-sm text-slate-700">
            {certifications.map((cert) => (
              <li
                key={cert.id}
                className="flex flex-wrap justify-between gap-2"
              >
                <span>
                  <span className="font-medium text-slate-900">
                    {cert.name}
                  </span>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                </span>
                {cert.date && (
                  <span className="text-xs text-slate-600">{cert.date}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

const PAGED_STYLES = `
  @page { size: 210mm 297mm; margin: 10mm; }
  .cv-print-document { width: 100%; max-width: none; margin: 0; padding: 0; border: 0; box-shadow: none; }
  .cv-print-document section > h2 { break-after: avoid-page; page-break-after: avoid; }
  .cv-entry-heading { break-inside: avoid-page; page-break-inside: avoid; }
`;

let paginationQueue = Promise.resolve();

export function CvPreview({ cv, language }: CvPreviewProps) {
  const previewCv = cv;
  const sourceRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let staging: HTMLDivElement | null = null;
    const timer = window.setTimeout(() => {
      const runPagination = async () => {
        if (cancelled) return;
        const source = sourceRef.current?.querySelector<HTMLElement>(".cv-print-document");
        const target = previewRef.current;
        if (!source || !target) return;

        staging = document.createElement("div");
        staging.className = "cv-paged-rendered";
        staging.style.position = "fixed";
        staging.style.left = "-10000px";
        staging.style.top = "0";
        staging.style.width = `${target.parentElement?.clientWidth ?? target.clientWidth}px`;
        staging.style.visibility = "hidden";
        document.body.appendChild(staging);

        try {
          // @ts-expect-error pagedjs does not ship TypeScript declarations.
          const pagedModule = (await import("pagedjs")) as {
            Previewer: new () => {
              preview: (
                content: string,
                stylesheets: unknown[],
                renderTo: HTMLElement,
              ) => Promise<unknown>;
            };
          };
          const previewer = new pagedModule.Previewer();
          await previewer.preview(
            source.outerHTML,
            [{ [window.location.href]: PAGED_STYLES }],
            staging,
          );
          if (cancelled || !staging.querySelector(".pagedjs_page")) return;
          target.replaceChildren(...Array.from(staging.childNodes));
          const firstPage = target.querySelector<HTMLElement>(".pagedjs_page");
          const containerWidth = target.parentElement?.clientWidth ?? target.clientWidth;
          if (firstPage) setZoom(Math.min(1, containerWidth / firstPage.offsetWidth));
        } catch (error) {
          console.error("[CV preview] Could not paginate CV into A4 pages.", error);
        } finally {
          staging.remove();
          staging = null;
        }
      };

      paginationQueue = paginationQueue.then(runPagination, runPagination);
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      // An in-progress Paged.js run owns its staging DOM until the promise settles.
    };
  }, [previewCv, language]);

  useEffect(() => {
    const target = previewRef.current;
    const container = target?.parentElement;
    if (!target || !container) return;
    const observer = new ResizeObserver(() => {
      const page = target.querySelector<HTMLElement>(".pagedjs_page");
      if (page) setZoom(Math.min(1, container.clientWidth / page.offsetWidth));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="cv-paged-preview">
      <div ref={sourceRef} className="cv-paged-source" aria-hidden="true">
        <CvDocument cv={previewCv} language={language} />
      </div>
      <div
        ref={previewRef}
        className="cv-paged-rendered"
        style={{ zoom }}
        aria-label="CV preview, A4 pages"
      />
    </div>
  );
}
