"use client";

import type { SectionPanelProps } from "../types";
import {
  AutoResizeTextarea,
  EntryChoice,
  createId,
  inputCls,
  labelCls,
} from "../shared";

export function ProjectsSection(props: SectionPanelProps) {
  const { activeSection, cv, editingEntryId, setEditingEntryId, onChangeCv } =
    props;

  return (
    <>
      {activeSection === "projects" && editingEntryId === null && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">Dự án</h3>
            <button
              type="button"
              onClick={() => {
                const id = createId();
                onChangeCv({
                  ...cv,
                  projects: [
                    ...cv.projects,
                    {
                      id,
                      name: "",
                      subtitle: "",
                      role: "",
                      startDate: "",
                      endDate: "",
                      url: "",
                      highlights: [""],
                    },
                  ],
                });
                setEditingEntryId(id);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Thêm dự án
            </button>
          </div>
          {cv.projects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600">
              Chưa có dự án nào.
            </p>
          ) : (
            cv.projects.map((item, idx) => (
              <EntryChoice
                key={item.id}
                title={item.name || `Dự án ${idx + 1}`}
                description={[
                  item.subtitle,
                  item.role,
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

      {activeSection === "projects" && editingEntryId !== null && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditingEntryId(null)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Danh sách dự án
            </button>
          </div>

          {cv.projects
            .filter((item) => item.id === editingEntryId)
            .map((item) => {
              const idx = cv.projects.indexOf(item);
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
                          projects: cv.projects.filter((p) => p.id !== item.id),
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
                      Tên dự án
                      <input
                        className={inputCls}
                        value={item.name}
                        onChange={(e) => {
                          const next = [...cv.projects];
                          next[idx] = {
                            ...item,
                            name: e.target.value,
                          };
                          onChangeCv({ ...cv, projects: next });
                        }}
                      />
                    </label>
                    <label className={labelCls}>
                      Mô tả ngắn
                      <input
                        className={inputCls}
                        value={item.subtitle ?? ""}
                        onChange={(e) => {
                          const next = [...cv.projects];
                          next[idx] = {
                            ...item,
                            subtitle: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            role: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            startDate: e.target.value,
                          };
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
                          next[idx] = {
                            ...item,
                            endDate: e.target.value,
                          };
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
                        next[idx] = {
                          ...item,
                          url: e.target.value,
                        };
                        onChangeCv({ ...cv, projects: next });
                      }}
                    />
                  </label>
                  <label className={labelCls}>
                    Mô tả dự án (mỗi dòng là 1 gạch đầu dòng)
                    <AutoResizeTextarea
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
              );
            })}
        </div>
      )}
    </>
  );
}
