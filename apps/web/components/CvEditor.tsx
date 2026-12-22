"use client";

import { isEndDateBeforeStart, isValidEmail } from "@/app/lib/validation";
import type { CvData, ParseResponse } from "@cv/shared";

type SectionKey =
  | "contact"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications";

const SECTION_LIST: { key: SectionKey; label: string }[] = [
  { key: "contact", label: "Liên hệ" },
  { key: "summary", label: "Giới thiệu" },
  { key: "experience", label: "Kinh nghiệm" },
  { key: "education", label: "Học vấn" },
  { key: "skills", label: "Kỹ năng" },
  { key: "projects", label: "Dự án" },
  { key: "certifications", label: "Chứng chỉ" },
];

function createId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

interface CvEditorProps {
  cv: CvData;
  meta: ParseResponse["meta"];
  activeSection: SectionKey;
  onChangeSection: (section: SectionKey) => void;
  onChangeCv: (next: CvData) => void;
}

function ConfidenceBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  if (score >= 0.75) {
    return (
      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
        {pct}%
      </span>
    );
  }
  if (score >= 0.4) {
    return (
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
        Cần kiểm tra ({pct}%)
      </span>
    );
  }
  return (
    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
      Trống / thấp
    </span>
  );
}

const inputCls =
  "mt-1 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none";

const labelCls = "block text-xs font-semibold text-slate-700";

export function CvEditor({
  cv,
  meta,
  activeSection,
  onChangeSection,
  onChangeCv,
}: CvEditorProps) {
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
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[240px_1fr]">
      {/* Danh sách các mục */}
      <nav
        aria-label="Danh sách các mục CV"
        className="flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:self-start"
      >
        {SECTION_LIST.map(({ key, label }) => {
          const isActive = activeSection === key;
          const score = meta.confidence[key] ?? 0;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeSection(key)}
              className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                isActive
                  ? "bg-teal-50 text-teal-900 ring-1 ring-teal-200"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{label}</span>
              <ConfidenceBadge score={score} />
            </button>
          );
        })}
      </nav>

      {/* Form chỉnh sửa */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {activeSection === "contact" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Thông tin liên hệ
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelCls}>
                Họ và tên
                <input
                  className={inputCls}
                  value={cv.contact.fullName}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, fullName: e.target.value },
                    })
                  }
                />
              </label>
              <label className={labelCls}>
                Vị trí ứng tuyển
                <input
                  className={inputCls}
                  value={cv.contact.jobTitle}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, jobTitle: e.target.value },
                    })
                  }
                />
              </label>
              <label className={labelCls}>
                Email
                <input
                  type="email"
                  className={inputCls}
                  value={cv.contact.email}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, email: e.target.value },
                    })
                  }
                />
                {!isValidEmail(cv.contact.email) && (
                  <span className="mt-1 block text-xs font-normal text-red-700">
                    Email chưa đúng định dạng.
                  </span>
                )}
              </label>
              <label className={labelCls}>
                Số điện thoại
                <input
                  className={inputCls}
                  value={cv.contact.phone}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, phone: e.target.value },
                    })
                  }
                />
              </label>
              <label className={labelCls}>
                Địa chỉ
                <input
                  className={inputCls}
                  value={cv.contact.location}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, location: e.target.value },
                    })
                  }
                />
              </label>
              <label className={labelCls}>
                LinkedIn
                <input
                  className={inputCls}
                  value={cv.contact.linkedin}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, linkedin: e.target.value },
                    })
                  }
                />
              </label>
              <label className={labelCls}>
                GitHub
                <input
                  className={inputCls}
                  value={cv.contact.github}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, github: e.target.value },
                    })
                  }
                />
              </label>
              <label className={labelCls}>
                Website / Portfolio
                <input
                  className={inputCls}
                  value={cv.contact.website}
                  onChange={(e) =>
                    onChangeCv({
                      ...cv,
                      contact: { ...cv.contact, website: e.target.value },
                    })
                  }
                />
              </label>
            </div>
          </div>
        )}

        {activeSection === "summary" && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">
              Giới thiệu / Mục tiêu nghề nghiệp
            </h2>
            <textarea
              rows={6}
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              placeholder="Tóm tắt ngắn gọn kinh nghiệm, thế mạnh và mục tiêu..."
              value={cv.summary}
              onChange={(e) => onChangeCv({ ...cv, summary: e.target.value })}
            />
          </div>
        )}

        {activeSection === "experience" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Kinh nghiệm làm việc
              </h2>
              <button
                type="button"
                onClick={() =>
                  onChangeCv({
                    ...cv,
                    experience: [
                      ...cv.experience,
                      {
                        id: createId(),
                        company: "",
                        role: "",
                        location: "",
                        startDate: "",
                        endDate: "",
                        isCurrent: false,
                        highlights: [""],
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                + Thêm kinh nghiệm
              </button>
            </div>

            {cv.experience.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
                Chưa có mục kinh nghiệm nào. Nhấn &ldquo;+ Thêm kinh
                nghiệm&rdquo; để tạo mới.
              </p>
            )}

            {cv.experience.map((item, idx) => {
              const badRange = isEndDateBeforeStart(
                item.startDate,
                item.endDate,
              );
              return (
                <div
                  key={item.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Mục #{idx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Di chuyển mục kinh nghiệm ${idx + 1} lên`}
                        disabled={idx === 0}
                        onClick={() => moveExperience(idx, -1)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Di chuyển mục kinh nghiệm ${idx + 1} xuống`}
                        disabled={idx === cv.experience.length - 1}
                        onClick={() => moveExperience(idx, 1)}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeCv({
                            ...cv,
                            experience: cv.experience.filter(
                              (e) => e.id !== item.id,
                            ),
                          })
                        }
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      Vị trí
                      <input
                        className={inputCls}
                        value={item.role}
                        onChange={(e) => {
                          const next = [...cv.experience];
                          next[idx] = { ...item, role: e.target.value };
                          onChangeCv({ ...cv, experience: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Công ty
                      <input
                        className={inputCls}
                        value={item.company}
                        onChange={(e) => {
                          const next = [...cv.experience];
                          next[idx] = { ...item, company: e.target.value };
                          onChangeCv({ ...cv, experience: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Bắt đầu (VD: 03/2026)
                      <input
                        className={inputCls}
                        value={item.startDate}
                        onChange={(e) => {
                          const next = [...cv.experience];
                          next[idx] = { ...item, startDate: e.target.value };
                          onChangeCv({ ...cv, experience: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Kết thúc (hoặc Present)
                      <input
                        className={inputCls}
                        value={item.endDate}
                        onChange={(e) => {
                          const next = [...cv.experience];
                          next[idx] = { ...item, endDate: e.target.value };
                          onChangeCv({ ...cv, experience: next });
                        }}
                      />
                    </label>
                  </div>
                  {badRange && (
                    <p className="text-xs font-medium text-red-700">
                      Ngày kết thúc đang sớm hơn ngày bắt đầu.
                    </p>
                  )}

                  <label className={labelCls}>
                    Mô tả công việc (mỗi dòng là 1 gạch đầu dòng)
                    <textarea
                      rows={4}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                      value={item.highlights.join("\n")}
                      onChange={(e) => {
                        const next = [...cv.experience];
                        next[idx] = {
                          ...item,
                          highlights: e.target.value.split("\n"),
                        };
                        onChangeCv({ ...cv, experience: next });
                      }}
                    />
                  </label>
                </div>
              );
            })}
          </div>
        )}

        {activeSection === "education" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Học vấn</h2>
              <button
                type="button"
                onClick={() =>
                  onChangeCv({
                    ...cv,
                    education: [
                      ...cv.education,
                      {
                        id: createId(),
                        institution: "",
                        degree: "",
                        field: "",
                        location: "",
                        startDate: "",
                        endDate: "",
                        gpa: "",
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                + Thêm học vấn
              </button>
            </div>

            {cv.education.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
                Chưa có mục học vấn nào.
              </p>
            )}

            {cv.education.map((item, idx) => {
              const badRange = isEndDateBeforeStart(
                item.startDate,
                item.endDate,
              );
              return (
                <div
                  key={item.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeCv({
                          ...cv,
                          education: cv.education.filter(
                            (e) => e.id !== item.id,
                          ),
                        })
                      }
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Xóa
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      Trường học
                      <input
                        className={inputCls}
                        value={item.institution}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = { ...item, institution: e.target.value };
                          onChangeCv({ ...cv, education: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Chuyên ngành
                      <input
                        className={inputCls}
                        value={item.field}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = { ...item, field: e.target.value };
                          onChangeCv({ ...cv, education: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Bằng cấp
                      <input
                        className={inputCls}
                        value={item.degree}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = { ...item, degree: e.target.value };
                          onChangeCv({ ...cv, education: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      GPA
                      <input
                        className={inputCls}
                        value={item.gpa}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = { ...item, gpa: e.target.value };
                          onChangeCv({ ...cv, education: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Bắt đầu
                      <input
                        className={inputCls}
                        value={item.startDate}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = { ...item, startDate: e.target.value };
                          onChangeCv({ ...cv, education: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Kết thúc
                      <input
                        className={inputCls}
                        value={item.endDate}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = { ...item, endDate: e.target.value };
                          onChangeCv({ ...cv, education: next });
                        }}
                      />
                    </label>
                  </div>
                  {badRange && (
                    <p className="text-xs font-medium text-red-700">
                      Ngày kết thúc đang sớm hơn ngày bắt đầu.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeSection === "skills" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Kỹ năng</h2>
              <button
                type="button"
                onClick={() =>
                  onChangeCv({
                    ...cv,
                    skills: [
                      ...cv.skills,
                      { id: createId(), category: "Nhóm mới", items: [] },
                    ],
                  })
                }
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                + Thêm nhóm kỹ năng
              </button>
            </div>

            {cv.skills.map((group, idx) => (
              <div
                key={group.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-end gap-2">
                  <label className={`${labelCls} flex-1`}>
                    Tên nhóm
                    <input
                      className={inputCls}
                      value={group.category}
                      onChange={(e) => {
                        const next = [...cv.skills];
                        next[idx] = { ...group, category: e.target.value };
                        onChangeCv({ ...cv, skills: next });
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCv({
                        ...cv,
                        skills: cv.skills.filter((s) => s.id !== group.id),
                      })
                    }
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    Xóa
                  </button>
                </div>
                <label className={labelCls}>
                  Danh sách kỹ năng (ngăn cách bằng dấu phẩy)
                  <input
                    className={inputCls}
                    value={group.items.join(", ")}
                    onChange={(e) => {
                      const next = [...cv.skills];
                      next[idx] = {
                        ...group,
                        items: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      onChangeCv({ ...cv, skills: next });
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        )}

        {activeSection === "projects" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Dự án</h2>
              <button
                type="button"
                onClick={() =>
                  onChangeCv({
                    ...cv,
                    projects: [
                      ...cv.projects,
                      {
                        id: createId(),
                        name: "",
                        role: "",
                        startDate: "",
                        endDate: "",
                        url: "",
                        highlights: [""],
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                + Thêm dự án
              </button>
            </div>

            {cv.projects.map((item, idx) => (
              <div
                key={item.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCv({
                        ...cv,
                        projects: cv.projects.filter((p) => p.id !== item.id),
                      })
                    }
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    Xóa
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className={labelCls}>
                    Tên dự án
                    <input
                      className={inputCls}
                      value={item.name}
                      onChange={(e) => {
                        const next = [...cv.projects];
                        next[idx] = { ...item, name: e.target.value };
                        onChangeCv({ ...cv, projects: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Vai trò
                    <input
                      className={inputCls}
                      value={item.role}
                      onChange={(e) => {
                        const next = [...cv.projects];
                        next[idx] = { ...item, role: e.target.value };
                        onChangeCv({ ...cv, projects: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Bắt đầu
                    <input
                      className={inputCls}
                      value={item.startDate}
                      onChange={(e) => {
                        const next = [...cv.projects];
                        next[idx] = { ...item, startDate: e.target.value };
                        onChangeCv({ ...cv, projects: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Kết thúc
                    <input
                      className={inputCls}
                      value={item.endDate}
                      onChange={(e) => {
                        const next = [...cv.projects];
                        next[idx] = { ...item, endDate: e.target.value };
                        onChangeCv({ ...cv, projects: next });
                      }}
                    />
                  </label>
                </div>
                <label className={labelCls}>
                  Đường dẫn (GitHub / Demo)
                  <input
                    className={inputCls}
                    value={item.url}
                    onChange={(e) => {
                      const next = [...cv.projects];
                      next[idx] = { ...item, url: e.target.value };
                      onChangeCv({ ...cv, projects: next });
                    }}
                  />
                </label>
                <label className={labelCls}>
                  Mô tả dự án (mỗi dòng là 1 gạch đầu dòng)
                  <textarea
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    value={item.highlights.join("\n")}
                    onChange={(e) => {
                      const next = [...cv.projects];
                      next[idx] = {
                        ...item,
                        highlights: e.target.value.split("\n"),
                      };
                      onChangeCv({ ...cv, projects: next });
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        )}

        {activeSection === "certifications" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Chứng chỉ
              </h2>
              <button
                type="button"
                onClick={() =>
                  onChangeCv({
                    ...cv,
                    certifications: [
                      ...cv.certifications,
                      {
                        id: createId(),
                        name: "",
                        issuer: "",
                        date: "",
                        url: "",
                      },
                    ],
                  })
                }
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                + Thêm chứng chỉ
              </button>
            </div>

            {cv.certifications.map((cert, idx) => (
              <div
                key={cert.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCv({
                        ...cv,
                        certifications: cv.certifications.filter(
                          (c) => c.id !== cert.id,
                        ),
                      })
                    }
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    Xóa
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className={labelCls}>
                    Tên chứng chỉ
                    <input
                      className={inputCls}
                      value={cert.name}
                      onChange={(e) => {
                        const next = [...cv.certifications];
                        next[idx] = { ...cert, name: e.target.value };
                        onChangeCv({ ...cv, certifications: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Đơn vị cấp
                    <input
                      className={inputCls}
                      value={cert.issuer}
                      onChange={(e) => {
                        const next = [...cv.certifications];
                        next[idx] = { ...cert, issuer: e.target.value };
                        onChangeCv({ ...cv, certifications: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Thời gian
                    <input
                      className={inputCls}
                      value={cert.date}
                      onChange={(e) => {
                        const next = [...cv.certifications];
                        next[idx] = { ...cert, date: e.target.value };
                        onChangeCv({ ...cv, certifications: next });
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
