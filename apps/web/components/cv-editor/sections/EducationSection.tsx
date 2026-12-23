"use client";

import type { SectionPanelProps } from "../types";
import { EntryChoice, createId, inputCls, labelCls } from "../shared";
import { isEndDateBeforeStart } from "@/app/lib/validation";

export function EducationSection(props: SectionPanelProps) {
  const { activeSection, cv, editingEntryId, setEditingEntryId, onChangeCv } =
    props;

  return (
    <>
      {activeSection === "education" && editingEntryId === null && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">Học vấn</h3>
            <button
              type="button"
              onClick={() => {
                const id = createId();
                onChangeCv({
                  ...cv,
                  education: [
                    ...cv.education,
                    {
                      id,
                      institution: "",
                      degree: "",
                      field: "",
                      location: "",
                      startDate: "",
                      endDate: "",
                      gpa: "",
                    },
                  ],
                });
                setEditingEntryId(id);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Thêm học vấn
            </button>
          </div>
          {cv.education.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600">
              Chưa có mục học vấn nào.
            </p>
          ) : (
            cv.education.map((item, idx) => (
              <EntryChoice
                key={item.id}
                title={item.institution || `Học vấn ${idx + 1}`}
                description={[
                  item.degree,
                  item.field,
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

      {activeSection === "education" && editingEntryId !== null && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditingEntryId(null)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Danh sách học vấn
            </button>
          </div>

          {cv.education.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
              Chưa có mục học vấn nào.
            </p>
          )}

          {cv.education
            .filter((item) => item.id === editingEntryId)
            .map((item) => {
              const idx = cv.education.indexOf(item);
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
                      onClick={() => {
                        onChangeCv({
                          ...cv,
                          education: cv.education.filter(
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
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      Trường học
                      <input
                        className={inputCls}
                        value={item.institution}
                        onChange={(e) => {
                          const next = [...cv.education];
                          next[idx] = {
                            ...item,
                            institution: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            field: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            degree: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            gpa: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            startDate: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            endDate: e.target.value,
                          };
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
    </>
  );
}
