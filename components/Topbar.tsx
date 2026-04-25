"use client";

import { Settings } from "lucide-react";
import { classNames } from "@/lib/utils";

type TopNavKey = "home" | "myMeds" | "more";

const NAV_ITEMS: Array<{ key: TopNavKey; label: string; num: string }> = [
  { key: "home", label: "今日", num: "01" },
  { key: "myMeds", label: "我的药", num: "02" },
  { key: "more", label: "更多", num: "03" },
];

/**
 * 顶部导航：
 * - 1px 底边线，无阴影
 * - 模块化品牌：方形 logo（无圆角）+ 中文名 + 微标签英文
 * - 右侧：用户头像（方形）+ 设置按钮
 */
export function Topbar({
  activePage,
  onNavigate,
  onOpenSettings,
}: {
  activePage: TopNavKey;
  onNavigate: (page: TopNavKey) => void;
  onOpenSettings: () => void;
}) {
  return (
    <header
      className="sticky top-0 z-50 bg-bg"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <div
        className="mx-auto flex max-w-[1100px] items-center justify-between gap-6 max-lg:flex-wrap max-lg:gap-3"
        style={{ padding: "20px 40px" }}
      >
        {/* === 品牌区 === */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="group flex items-center gap-3 text-left"
          aria-label="回到今日任务"
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center text-bg transition-colors group-hover:bg-accent"
            style={{
              background: "var(--accent-deep)",
              borderRadius: 0,
            }}
          >
            <span
              className="font-serif"
              style={{
                fontSize: "16px",
                fontWeight: 400,
              }}
            >
              守
            </span>
          </div>

          <div className="leading-tight">
            <div
              className="font-serif text-text-1"
              style={{
                fontSize: "16px",
                fontWeight: 400,
              }}
            >
              用药小管家
            </div>
            <div className="t-micro mt-0.5 text-text-3">MedGuard</div>
          </div>
        </button>

        {/* === 主导航 === */}
        <nav
          className="flex items-center gap-1 overflow-x-auto max-lg:order-3 max-lg:w-full max-lg:pt-3"
          aria-label="主导航"
        >
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                className={classNames(
                  "relative flex items-baseline whitespace-nowrap transition-colors",
                  active ? "text-text-1" : "text-text-3 hover:text-text-1"
                )}
                style={{
                  padding: "12px 16px",
                  fontSize: "14px",
                  fontWeight: 300,
                  minHeight: "44px",
                }}
                aria-current={active ? "page" : undefined}
              >
                <span
                  className="t-micro mr-1.5"
                  style={{
                    color: active ? "var(--accent)" : "var(--text-4)",
                  }}
                >
                  {item.num}
                </span>

                {item.label}

                <span
                  className="absolute inset-x-3 -bottom-[5px] transition-all"
                  style={{
                    height: "1px",
                    background: active ? "var(--text-1)" : "transparent",
                  }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>

        {/* === 用户区 === */}
        <div className="relative z-[80] flex items-center gap-3">
          <div className="hidden items-baseline gap-2 sm:flex">
            <span className="t-aux text-text-3">您好</span>
            <span
              className="font-serif text-text-1"
              style={{
                fontSize: "14px",
                fontWeight: 400,
              }}
            >
              李阿姨
            </span>
          </div>

          <div
            className="flex h-11 w-11 items-center justify-center text-text-1"
            style={{
              border: "1px solid var(--border)",
              fontFamily: "var(--font-serif)",
              fontSize: "13px",
            }}
            aria-hidden="true"
          >
            李
          </div>

          <button
            type="button"
            onPointerUp={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpenSettings();
            }}
            className="relative z-[90] flex h-11 w-11 items-center justify-center text-text-3 transition-colors hover:text-text-1"
            style={{
              border: "1px solid transparent",
              pointerEvents: "auto",
              touchAction: "manipulation",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "transparent";
            }}
            aria-label="设置"
          >
            <Settings size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </header>
  );
}