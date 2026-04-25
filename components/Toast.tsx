"use client";

import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { ToastState } from "@/lib/types";
import { classNames } from "@/lib/utils";

const ICON_MAP = {
  success: CheckCircle2,
  warn: AlertTriangle,
  info: Info
};

const COLOR_MAP: Record<string, string> = {
  success: "var(--sage)",
  warn:    "var(--gold)",
  info:    "var(--accent)"
};

/**
 * Toast 通知（设计规范 6.8）
 * - 右上角 top:24 right:24
 * - 280-380px 宽
 * - 左侧 3px 实色条（success=sage, warn=gold, error=danger）
 * - 无圆角
 * - 进场 400ms 滑入 + scale，2.8s 后消失（由调用方控制）
 */
export function Toast({ toast }: { toast: ToastState }) {
  const Icon = ICON_MAP[toast.type] ?? Info;
  const accentColor = COLOR_MAP[toast.type] ?? "var(--accent)";

  return (
    <div
      role="status"
      aria-live="polite"
      className={classNames(
        "pointer-events-none fixed z-[100] transition-all duration-300",
        toast.visible
          ? "toast-enter translate-y-0 opacity-100"
          : "-translate-y-4 opacity-0"
      )}
      style={{ top: "24px", right: "24px" }}
    >
      <div
        className="pointer-events-none relative flex items-start gap-3 bg-bg"
        style={{
          minWidth: "280px",
          maxWidth: "380px",
          padding: "14px 16px 14px 19px",
          border: "1px solid var(--border)"
        }}
      >
        {/* 左侧 3px 色条 */}
        <span
          className="absolute left-0 top-0 h-full"
          style={{ width: "3px", background: accentColor }}
          aria-hidden
        />

        {/* 图标 */}
        <div
          className="flex h-5 w-5 shrink-0 items-center justify-center"
          style={{ color: accentColor }}
          aria-hidden
        >
          <Icon size={16} strokeWidth={1.5} />
        </div>

        {/* 文案 */}
        <div className="min-w-0 flex-1">
          <div className="t-body text-text-1" style={{ fontWeight: 400 }}>
            {toast.title}
          </div>
          {toast.text ? (
            <div className="t-aux mt-1 text-text-3">{toast.text}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
