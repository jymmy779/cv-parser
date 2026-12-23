"use client";

import { useState } from "react";
import { isValidEmail } from "@/app/lib/validation";
import type { CvData, ParseResponse } from "@cv/shared";
import { ConfidenceBadge, inputCls, labelCls } from "./shared";

interface ContactSectionProps {
  cv: CvData;
  meta: ParseResponse["meta"];
  onChangeCv: (next: CvData) => void;
  onSaveChanges: () => void;
}

export function ContactSection({ cv, meta, onChangeCv, onSaveChanges }: ContactSectionProps) {
  const [isEditingContact, setIsEditingContact] = useState(false);

  const contactItems = [
    cv.contact.email
      ? {
          key: "email",
          value: cv.contact.email,
          icon: (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-slate-700"
              aria-hidden="true"
            >
              <rect width="20" height="16" x="2" y="4" rx="3" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          ),
        }
      : null,
    cv.contact.phone
      ? {
          key: "phone",
          value: cv.contact.phone,
          icon: (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-slate-700"
              aria-hidden="true"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              <path d="M14.05 2a9 9 0 0 1 8 7.94" />
              <path d="M14.05 6A5 5 0 0 1 18 10" />
            </svg>
          ),
        }
      : null,
    cv.contact.location
      ? {
          key: "location",
          value: cv.contact.location,
          icon: (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-slate-700"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          ),
        }
      : null,
  ].filter(Boolean);

  return (
    <section
      id="editor-contact"
      aria-label="Thông tin liên hệ"
      className={`relative rounded-2xl border bg-white p-4 shadow-sm sm:p-6 ${
        isEditingContact
          ? "border-teal-200 ring-1 ring-teal-200"
          : "border-slate-200/80"
      }`}
    >
      {!isEditingContact ? (
        <>
          <button
            type="button"
            onClick={() => setIsEditingContact(true)}
            aria-label="Chỉnh sửa thông tin liên hệ"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 text-white shadow-sm transition-all hover:scale-105 hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 sm:right-5 sm:top-5"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
            </svg>
          </button>

          <div className="flex items-end justify-between gap-3 sm:gap-4">
            <div className="min-w-0 flex-1 pr-2">
              <h2 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {cv.contact.fullName || "Họ và tên"}
              </h2>
              <p className="mt-0.5 truncate text-sm font-medium text-slate-500">
                {cv.contact.jobTitle || "Vị trí ứng tuyển"}
              </p>

              <div className="mt-4 space-y-2 text-sm text-slate-700">
                {contactItems.length > 0 ? (
                  contactItems.map((item) => (
                    <div key={item!.key} className="flex min-w-0 items-center gap-2.5">
                      {item!.icon}
                      <span className="truncate">{item!.value}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">
                    Nhấn biểu tượng chỉnh sửa để thêm thông tin liên hệ
                  </p>
                )}
              </div>
            </div>

            <div
              aria-hidden="true"
              className="mt-8 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-100 text-white sm:mt-6 sm:h-24 sm:w-24"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-8 w-8 sm:h-10 sm:w-10"
              >
                <path d="M9 3a1 1 0 0 0-.894.553L7.382 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.382l-.724-1.447A1 1 0 0 0 15 3H9zm3 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-2a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
              </svg>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                Thông tin liên hệ
              </h2>
              <ConfidenceBadge score={meta.confidence.contact ?? 0} />
            </div>
            <button
              type="button"
              onClick={() => {
                onSaveChanges();
                setIsEditingContact(false);
              }}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-teal-700 px-4 text-xs font-semibold text-white hover:bg-teal-800"
            >
              Xong
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={labelCls}>
              Họ và tên
              <input
                className={inputCls}
                value={cv.contact.fullName}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, fullName: e.target.value },
                  })
                }
              />
            </label>
            <label className={labelCls}>
              Vị trí ứng tuyển
              <input
                className={inputCls}
                value={cv.contact.jobTitle}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, jobTitle: e.target.value },
                  })
                }
              />
            </label>
            <label className={labelCls}>
              Email
              <input
                type="email"
                className={inputCls}
                value={cv.contact.email}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, email: e.target.value },
                  })
                }
              />
              {!isValidEmail(cv.contact.email) && (
                <span className="mt-1 block text-xs font-normal text-red-700">
                  Email chưa đúng định dạng.
                </span>
              )}
            </label>
            <label className={labelCls}>
              Số điện thoại
              <input
                className={inputCls}
                value={cv.contact.phone}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, phone: e.target.value },
                  })
                }
              />
            </label>
            <label className={labelCls}>
              Địa chỉ
              <input
                className={inputCls}
                value={cv.contact.location}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, location: e.target.value },
                  })
                }
              />
            </label>
            <label className={labelCls}>
              LinkedIn
              <input
                className={inputCls}
                value={cv.contact.linkedin}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, linkedin: e.target.value },
                  })
                }
              />
            </label>
            <label className={labelCls}>
              GitHub
              <input
                className={inputCls}
                value={cv.contact.github}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, github: e.target.value },
                  })
                }
              />
            </label>
            <label className={labelCls}>
              Website / Portfolio
              <input
                className={inputCls}
                value={cv.contact.website}
                onChange={(e) =>
                  onChangeCv({
                    ...cv,
                    contact: { ...cv.contact, website: e.target.value },
                  })
                }
              />
            </label>
          </div>
        </div>
      )}
    </section>
  );
}
