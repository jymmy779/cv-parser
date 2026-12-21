"use client";

import { useEffect, useState } from "react";
import { MAX_FILE_SIZE_BYTES } from "@cv/shared";

type HealthResponse = {
  status: string;
  maxFileSizeBytes: number;
  sections: string[];
};

type HealthState =
  | { status: "loading" }
  | { status: "ok"; data: HealthResponse }
  | { status: "error"; message: string };

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const MAX_MB = MAX_FILE_SIZE_BYTES / (1024 * 1024);

export default function HomePage() {
  const [health, setHealth] = useState<HealthState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      try {
        const res = await fetch(`${API_URL}/api/v1/health`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as HealthResponse;
        setHealth({ status: "ok", data });
      } catch (err: unknown) {
        if (controller.signal.aborted) return;

        const message =
          err instanceof Error ? err.message : "Không kết nối được API";
        setHealth({ status: "error", message });
      }
    }

    checkHealth();

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
      <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">CV Parser &amp; Editor</h1>
        <p className="mt-1 text-sm text-slate-600">
          Giới hạn từ @cv/shared: {MAX_MB} MB
        </p>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          {health.status === "loading" && (
            <p className="text-slate-600">Đang kiểm tra kết nối API...</p>
          )}
          {health.status === "ok" && (
            <div className="space-y-1">
              <p className="font-medium text-emerald-700">
                API status: {health.data.status}
              </p>
              <p className="text-slate-700">
                Sections: {health.data.sections.join(", ")}
              </p>
            </div>
          )}
          {health.status === "error" && (
            <p className="font-medium text-red-700">
              Lỗi kết nối API: {health.message}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
