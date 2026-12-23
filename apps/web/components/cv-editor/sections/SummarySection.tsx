"use client";

import type { SectionPanelProps } from "../types";
import { AutoResizeTextarea, EntryChoice } from "../shared";

export function SummarySection(props: SectionPanelProps) {
  const { activeSection, cv, editingEntryId, setEditingEntryId, onChangeCv } =
    props;

  return (
    <>
      {activeSection === "summary" && editingEntryId === null && (
        <div className="space-y-3">
          <EntryChoice
            title="Giới thiệu"
            description={cv.summary || "Chưa có nội dung giới thiệu"}
            onClick={() => setEditingEntryId("summary")}
          />
        </div>
      )}

      {activeSection === "summary" && editingEntryId === "summary" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setEditingEntryId(null)}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            ← Quay lại giới thiệu
          </button>
          <AutoResizeTextarea
            rows={6}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            placeholder="Tóm tắt ngắn gọn kinh nghiệm, thế mạnh và mục tiêu..."
            value={cv.summary}
            onChange={(e) => onChangeCv({ ...cv, summary: e.target.value })}
          />
        </div>
      )}
    </>
  );
}
