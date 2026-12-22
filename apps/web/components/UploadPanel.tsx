"use client";

import { useRef, useState } from "react";
import { MAX_FILE_SIZE_BYTES } from "@cv/shared";
import { formatFileSize, validatePdfFile } from "@/app/lib/validation";

const MAX_MB = MAX_FILE_SIZE_BYTES / (1024 * 1024);

interface UploadPanelProps {
  isLoading: boolean;
  error: string | null;
  selectedFile: File | null;
  onSelectFile: (file: File) => void;
  onStartParse: () => void;
}

export function UploadPanel({
  isLoading,
  error,
  selectedFile,
  onSelectFile,
  onStartParse,
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function handleCandidate(file: File | undefined) {
    if (!file) return;
    const validationError = validatePdfFile(file);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    onSelectFile(file);
  }

  const displayError = localError ?? error;

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900">
          Tải lên CV dạng PDF
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Hỗ trợ PDF có lớp văn bản (không phải ảnh scan), tối đa {MAX_MB} MB.
        </p>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-label="Khu vực kéo thả hoặc chọn file PDF"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleCandidate(e.dataTransfer.files?.[0]);
        }}
        className={`flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          isDragging
            ? "border-teal-600 bg-teal-50"
            : "border-slate-300 bg-slate-50 hover:border-teal-500 hover:bg-slate-100/70"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          onChange={(e) => {
            handleCandidate(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <p className="text-base font-medium text-slate-900">
          Kéo thả file PDF vào đây
        </p>
        <p className="mt-1 text-sm text-slate-600">
          hoặc nhấn để chọn file từ máy tính
        </p>
        <span className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 shadow-xs">
          Chọn file PDF
        </span>
      </div>

      {selectedFile && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">
              {selectedFile.name}
            </p>
            <p className="text-xs text-slate-600">
              {formatFileSize(selectedFile.size)}
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={onStartParse}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Đang phân tích..." : "Phân tích CV"}
          </button>
        </div>
      )}

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-teal-200 bg-teal-50 p-4"
        >
          <p className="text-sm font-medium text-teal-900">
            Đang trích xuất văn bản và phân tách các mục...
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-teal-100">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-teal-600" />
          </div>
        </div>
      )}

      {displayError && !isLoading && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-medium">Không thể xử lý file</p>
          <p className="mt-0.5">{displayError}</p>
        </div>
      )}
    </section>
  );
}
