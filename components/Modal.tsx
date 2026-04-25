"use client";

import { X } from "lucide-react";
import { ReactNode, useEffect } from "react";

/**
 * Modal 弹窗（严格遵循设计规范 6.9）
 * - 遮罩 rgba(26,26,26,0.3) + backdrop-blur(4px)
 * - 顶部 3px accent 色条
 * - 无圆角
 * - ESC 关闭、锁定背景滚动
 * - 进场 350ms cubic-bezier(0.22, 1, 0.36, 1)
 */
export function Modal({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = 500
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="backdrop-in fixed inset-0 z-[200] flex items-center justify-center p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* 遮罩 */}
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(26,26,26,0.3)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)"
        }}
      />

      {/* 内容 */}
      <div
        className="modal-in relative w-full bg-bg"
        style={{ maxWidth: `${maxWidth}px`, border: "1px solid var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部 3px 色条 */}
        <div
          className="absolute inset-x-0 top-0"
          style={{ height: "3px", background: "var(--accent)" }}
        />

        {/* Header：28px 内边距 */}
        <div
          className="flex items-start justify-between gap-4 border-b"
          style={{ borderColor: "var(--border)", padding: "28px 28px 20px" }}
        >
          <div className="min-w-0 flex-1">
            <div className="t-micro text-text-3">DIALOG</div>
            <h2
              id="modal-title"
              className="t-title mt-2 text-text-1"
              style={{ fontSize: "22px" }}
            >
              {title}
            </h2>
            {subtitle ? (
              <p className="t-aux mt-1 text-text-3">{subtitle}</p>
            ) : null}
          </div>
          <button
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-text-3 transition-colors hover:text-text-1"
            style={{ border: "1px solid var(--border)" }}
            aria-label="关闭"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Body：24px 内边距 */}
        <div
          className="max-h-[70vh] overflow-y-auto"
          style={{ padding: "24px 28px 28px" }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
