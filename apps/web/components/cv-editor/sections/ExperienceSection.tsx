"use client";

import type { SectionPanelProps } from "../types";
import {
  AutoResizeTextarea,
  EntryChoice,
  createId,
  inputCls,
  labelCls,
} from "../shared";
import { isEndDateBeforeStart } from "@/app/lib/validation";

export function ExperienceSection(props: SectionPanelProps) {
  const {
    activeSection,
    cv,
    editingEntryId,
    setEditingEntryId,
    onChangeCv,
    moveExperience,
  } = props;

  return (
    <>
      {activeSection === "experience" && editingEntryId === null && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              Kinh nghiệm làm việc
            </h3>
            <button
              type="button"
              onClick={() => {
                const id = createId();
                onChangeCv({
                  ...cv,
                  experience: [
                    ...cv.experience,
                    {
                      id,
                      company: "",
                      role: "",
                      location: "",
                      startDate: "",
                      endDate: "",
                      isCurrent: false,
                      highlights: [""],
                    },
                  ],
                });
                setEditingEntryId(id);
              }}
              className="inline-flex min-h-10 items-center rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Thêm kinh nghiệm
            </button>
          </div>
          {cv.experience.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600">
              Chưa có mục kinh nghiệm nào.
            </p>
          ) : (
            cv.experience.map((item, idx) => (
              <EntryChoice
                key={item.id}
                title={item.role || `Kinh nghiệm ${idx + 1}`}
                description={[
                  item.company,
                  [item.startDate, item.endDate].filter(Boolean).join(" – "),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                onClick={() => setEditingEntryId(item.id)}
              />
            ))
          )}
        </div>
      )}

      {activeSection === "experience" && editingEntryId !== null && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditingEntryId(null)}
              className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Danh sách kinh nghiệm
            </button>
            <button
              type="button"
              onClick={() => {
                const id = createId();
                onChangeCv({
                  ...cv,
                  experience: [
                    ...cv.experience,
                    {
                      id,
                      company: "",
                      role: "",
                      location: "",
                      startDate: "",
                      endDate: "",
                      isCurrent: false,
                      highlights: [""],
                    },
                  ],
                });
                setEditingEntryId(id);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Thêm kinh nghiệm
            </button>
          </div>

          {cv.experience.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
              Chưa có mục kinh nghiệm nào. Nhấn &ldquo;+ Thêm kinh nghiệm&rdquo;
              để tạo mới.
            </p>
          )}

          {cv.experience
            .filter((item) => item.id === editingEntryId)
            .map((item) => {
              const idx = cv.experience.indexOf(item);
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
                        onClick={() => {
                          onChangeCv({
                            ...cv,
                            experience: cv.experience.filter(
                              (e) => e.id !== item.id,
                            ),
                          });
                          setEditingEntryId(null);
                        }}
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
                          next[idx] = {
                            ...item,
                            role: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            company: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            startDate: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            endDate: e.target.value,
                          };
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
                    <AutoResizeTextarea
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
    </>
  );
}
