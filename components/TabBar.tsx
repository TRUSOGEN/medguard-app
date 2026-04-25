"use client";

import { classNames } from "@/lib/utils";

/**
 * 二级 Tab 组件
 *
 * 视觉跟 Topbar 的一级导航和 MedicationGrid 内部的筛选 Tab 一致：
 * - 底部 1px 线指示当前 Tab
 * - 当前 Tab 的序号用 accent 橙色，非当前用 text-4
 * - 文本：当前 text-1，非当前 text-3
 */
export function TabBar<T extends string>({
  items,
  active,
  onChange
}: {
  items: Array<{ key: T; label: string; num?: string }>;
  active: T;
  onChange: (key: T) => void;
}) {
  return (
    <div
      className="flex items-center"
      style={{
        borderBottom: "1px solid var(--border)",
        marginBottom: "32px"
      }}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <button
            key={item.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.key)}
            className={classNames(
              "relative flex items-baseline whitespace-nowrap transition-colors",
              isActive ? "text-text-1" : "text-text-3 hover:text-text-1"
            )}
            style={{
              padding: "14px 16px",
              fontSize: "14px",
              fontWeight: 300,
              minHeight: "48px"
            }}
          >
            {item.num ? (
              <span
                className="t-micro mr-2"
                style={{ color: isActive ? "var(--accent)" : "var(--text-4)" }}
              >
                {item.num}
              </span>
            ) : null}
            {item.label}
            <span
              className="absolute inset-x-3 transition-all"
              style={{
                bottom: "-1px",
                height: "1px",
                background: isActive ? "var(--text-1)" : "transparent"
              }}
              aria-hidden
            />
          </button>
        );
      })}
    </div>
  );
}
