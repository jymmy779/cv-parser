"use client";

import type { CvData } from "@cv/shared";

interface CvPreviewProps {
  cv: CvData;
}

export function CvPreview({ cv }: CvPreviewProps) {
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

  return (
    <article className="print-only-root mx-auto w-full max-w-[794px] rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-10">
      <header className="border-b border-slate-300 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {contact.fullName || "Họ và tên"}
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
        <section className="mt-5">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Giới thiệu
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {summary}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="mt-5">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Kinh nghiệm làm việc
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {experience.map((item) => (
              <div key={item.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.role || "Vị trí"}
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
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-700">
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
        <section className="mt-5">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Dự án
          </h2>
          <div className="mt-2.5 space-y-3.5">
            {projects.map((item) => (
              <div key={item.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.name || "Tên dự án"}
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
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-700">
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
        <section className="mt-5">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Học vấn
          </h2>
          <div className="mt-2.5 space-y-2.5">
            {education.map((item) => (
              <div key={item.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {item.institution || "Trường / Cơ sở đào tạo"}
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
        <section className="mt-5 break-inside-avoid">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Kỹ năng
          </h2>
          <div className="mt-2 space-y-1.5 text-sm text-slate-700">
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
        <section className="mt-5 break-inside-avoid">
          <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
            Chứng chỉ
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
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
