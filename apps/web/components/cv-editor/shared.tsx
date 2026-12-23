"use client";

import { useEffect, useRef, type TextareaHTMLAttributes } from "react";

export const inputCls =
  "mt-1 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none";

export const labelCls = "block text-xs font-semibold text-slate-700";

export function ConfidenceBadge({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  if (score >= 0.75) {
    return (
      <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
        {pct}%
      </span>
    );
  }
  if (score >= 0.4) {
    return (
      <span className="shrink-0 whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
        Cần kiểm tra ({pct}%)
      </span>
    );
  }
  return (
    <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
      Trống / thấp
    </span>
  );
}

export function createId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function EntryChoice({
  title,
  description,
  onClick,
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-teal-300 hover:bg-teal-50/40 focus-visible:outline-teal-700"
    >
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-slate-900">
          {title}
        </span>
        <span className="mt-1 block truncate text-xs text-slate-600">
          {description}
        </span>
      </span>
      <span aria-hidden="true" className="text-lg text-slate-400">
        ›
      </span>
    </button>
  );
}

export function AutoResizeTextarea(
  props: TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [props.value]);

  return (
    <textarea
      {...props}
      ref={textareaRef}
      style={{ ...props.style, overflowY: "hidden", resize: "none" }}
    />
  );
}
