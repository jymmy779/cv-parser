"use client";

import type { SectionPanelProps } from "../types";
import { EntryChoice, createId, inputCls, labelCls } from "../shared";

export function CertificationsSection(props: SectionPanelProps) {
  const { activeSection, cv, editingEntryId, setEditingEntryId, onChangeCv } =
    props;

  return (
    <>
      {activeSection === "certifications" && editingEntryId === null && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              Chứng chỉ
            </h3>
            <button
              type="button"
              onClick={() => {
                const id = createId();
                onChangeCv({
                  ...cv,
                  certifications: [
                    ...cv.certifications,
                    {
                      id,
                      name: "",
                      issuer: "",
                      date: "",
                      url: "",
                    },
                  ],
                });
                setEditingEntryId(id);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              + Thêm chứng chỉ
            </button>
          </div>
          {cv.certifications.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600">
              Chưa có chứng chỉ nào.
            </p>
          ) : (
            cv.certifications.map((cert, idx) => (
              <EntryChoice
                key={cert.id}
                title={cert.name || `Chứng chỉ ${idx + 1}`}
                description={[cert.issuer, cert.date]
                  .filter(Boolean)
                  .join(" · ")}
                onClick={() => setEditingEntryId(cert.id)}
              />
            ))
          )}
        </div>
      )}

      {activeSection === "certifications" && editingEntryId !== null && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditingEntryId(null)}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ← Danh sách chứng chỉ
            </button>
          </div>

          {cv.certifications
            .filter((cert) => cert.id === editingEntryId)
            .map((cert) => {
              const idx = cv.certifications.indexOf(cert);
              return (
                <div
                  key={cert.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCv({
                          ...cv,
                          certifications: cv.certifications.filter(
                            (c) => c.id !== cert.id,
                          ),
                        });
                        setEditingEntryId(null);
                      }}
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
                          next[idx] = {
                            ...cert,
                            name: e.target.value,
                          };
                          onChangeCv({
                            ...cv,
                            certifications: next,
                          });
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
                          next[idx] = {
                            ...cert,
                            issuer: e.target.value,
                          };
                          onChangeCv({
                            ...cv,
                            certifications: next,
                          });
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
                          next[idx] = {
                            ...cert,
                            date: e.target.value,
                          };
                          onChangeCv({
                            ...cv,
                            certifications: next,
                          });
                        }}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </>
  );
}
