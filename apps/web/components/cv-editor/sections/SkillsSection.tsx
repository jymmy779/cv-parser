"use client";

import type { SectionPanelProps } from "../types";
import {
  AutoResizeTextarea,
  EntryChoice,
  createId,
  inputCls,
  labelCls,
} from "../shared";

export function SkillsSection(props: SectionPanelProps) {
  const { activeSection, cv, editingEntryId, setEditingEntryId, onChangeCv } =
    props;

  return (
    <>
      {activeSection === "skills" && editingEntryId === null && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">Kỹ năng</h3>
            <button
              type="button"
              onClick={() => {
                const id = createId();
                onChangeCv({
                  ...cv,
                  skills: [
                    ...cv.skills,
                    { id, category: "Nhóm mới", items: [] },
                  ],
                });
                setEditingEntryId(id);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Thêm nhóm kỹ năng
            </button>
          </div>
          {cv.skills.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600">
              Chưa có nhóm kỹ năng nào.
            </p>
          ) : (
            cv.skills.map((group, idx) => (
              <EntryChoice
                key={group.id}
                title={group.category || `Nhóm kỹ năng ${idx + 1}`}
                description={group.items.join(", ") || "Chưa có kỹ năng"}
                onClick={() => setEditingEntryId(group.id)}
              />
            ))
          )}
        </div>
      )}

      {activeSection === "skills" && editingEntryId !== null && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditingEntryId(null)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Danh sách kỹ năng
            </button>
          </div>

          {cv.skills
            .filter((group) => group.id === editingEntryId)
            .map((group) => {
              const idx = cv.skills.indexOf(group);
              return (
                <div
                  key={group.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex flex-wrap items-end gap-2 sm:flex-nowrap">
                    <label className={`${labelCls} min-w-0 flex-1`}>
                      Tên nhóm
                      <input
                        className={inputCls}
                        value={group.category}
                        onChange={(e) => {
                          const next = [...cv.skills];
                          next[idx] = {
                            ...group,
                            category: e.target.value,
                          };
                          onChangeCv({ ...cv, skills: next });
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCv({
                          ...cv,
                          skills: cv.skills.filter((s) => s.id !== group.id),
                        });
                        setEditingEntryId(null);
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-lg border border-red-200 bg-white px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Xóa
                    </button>
                  </div>
                  <label className={labelCls}>
                    Danh sách kỹ năng (ngăn cách bằng dấu phẩy)
                    <AutoResizeTextarea
                      rows={2}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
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
              );
            })}
        </div>
      )}
    </>
  );
}
