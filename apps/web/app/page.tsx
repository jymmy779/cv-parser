"use client";

import { useEffect, useState } from "react";
import type { CvData, ParseResponse } from "@cv/shared";

import { UploadPanel } from "../components/UploadPanel";
import { CvEditor } from "../components/CvEditor";
import { CvPreview } from "../components/CvPreview";
import type { SectionKey } from "../components/cv-editor/types";
import { clearDraft, loadDraft, saveDraft } from "./lib/storage";
import { ApiError, parseCvFile } from "./lib/api";

type Step = "upload" | "edit" | "export";

const STEPS: { id: Step; label: string }[] = [
  { id: "upload", label: "1. Tải CV" },
  { id: "edit", label: "2. Kiểm tra & sửa" },
  { id: "export", label: "3. Xuất PDF" },
];

export default function HomePage() {
  const [step, setStep] = useState<Step>("upload");
  const [templateLanguage, setTemplateLanguage] = useState<"en" | "vi">("en");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("cv.pdf");
  const [fileSize, setFileSize] = useState(0);
  const [parsed, setParsed] = useState<ParseResponse | null>(null);
  const [activeSection, setActiveSection] = useState<SectionKey | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "unsaved" | "saved">(
    "idle",
  );

  // Khôi phục bản nháp từ localStorage khi mở lại trang (chạy trong callback để tránh setState đồng bộ)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const draft = loadDraft();
      if (draft) {
        setParsed(draft.data);
        setFileName(draft.fileName);
        setFileSize(draft.fileSize);
        setStep("edit");
        setSaveState("saved");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  async function handleStartParse() {
    if (!selectedFile) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await parseCvFile(selectedFile);
      setParsed(res);
      setFileName(selectedFile.name);
      setFileSize(selectedFile.size);
      setActiveSection(null);
      setStep("edit");
      setSaveState("unsaved");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Có lỗi xảy ra khi phân tích CV. Vui lòng thử lại.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleChangeCv(nextCv: CvData) {
    if (!parsed) return;
    setSaveState("unsaved");
    setParsed({ ...parsed, cv: nextCv });
  }

  function handleSaveChanges() {
    if (!parsed) return;
    const ok = saveDraft({
      fileName,
      fileSize,
      updatedAt: new Date().toISOString(),
      data: parsed,
    });
    setSaveState(ok ? "saved" : "unsaved");
  }

  function handleReset() {
    clearDraft();
    setParsed(null);
    setSelectedFile(null);
    setError(null);
    setSaveState("idle");
    setStep("upload");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              CV Parser &amp; Editor
            </h1>
            <p className="text-xs text-slate-600">
              Tự động phân tích PDF, chỉnh sửa và xuất bản in 1 cột
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {parsed && saveState !== "idle" && (
              <span
                role="status"
                className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200"
              >
                {saveState === "unsaved" ? "Chưa lưu" : "Đã lưu"}
              </span>
            )}
            {parsed && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Tải CV khác
              </button>
            )}
          </div>
        </div>

        {/* Thanh các bước */}
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
          {STEPS.map((item) => {
            const disabled = item.id !== "upload" && !parsed;
            const active = step === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => setStep(item.id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center rounded-lg px-4 text-sm font-medium transition-colors ${
                  active
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl px-4 py-6 sm:px-6">
        {step === "upload" && (
          <UploadPanel
            isLoading={isLoading}
            error={error}
            selectedFile={selectedFile}
            onSelectFile={(file) => {
              setSelectedFile(file);
              setError(null);
            }}
            onStartParse={handleStartParse}
          />
        )}

        {step === "edit" && parsed && (
          <div className="no-print grid grid-cols-1 items-start gap-5 lg:h-[calc(100dvh-10rem)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:overflow-hidden">
            <div className="min-w-0 space-y-4 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-2">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
              <span>
                Nguồn parse:{" "}
                <strong className="font-semibold text-slate-900">
                  {parsed.meta.source}
                </strong>{" "}
                • {parsed.meta.pageCount} trang • {parsed.meta.processingMs} ms
              </span>
            </div>

            {parsed.meta.warnings.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Lưu ý từ bộ phân tích:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5">
                  {parsed.meta.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <CvEditor
              cv={parsed.cv}
              meta={parsed.meta}
              activeSection={activeSection}
              onChangeSection={setActiveSection}
              onChangeCv={handleChangeCv}
              onSaveChanges={handleSaveChanges}
            />
            </div>

            <aside className="min-w-0 space-y-3 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-800">
                  Xem trước CV
                </h2>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  Ngôn ngữ
                  <select
                    value={templateLanguage}
                    onChange={(event) => setTemplateLanguage(event.target.value as "en" | "vi")}
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3"
                  >
                    <option value="en">English</option>
                    <option value="vi">Tiếng Việt</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => setStep("export")}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Xuất PDF →
                </button>
              </div>
              <CvPreview cv={parsed.cv} language={templateLanguage} />
            </aside>
          </div>
        )}

        {step === "export" && parsed && (
          <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <button
                type="button"
                onClick={() => setStep("edit")}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                ← Quay lại chỉnh sửa
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Xuất PDF (In A4)
              </button>
            </div>

            <CvPreview cv={parsed.cv} language={templateLanguage} />
          </div>
        )}
      </main>
    </div>
  );
}
