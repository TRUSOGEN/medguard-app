"use client";

import { Medication } from "@/lib/types";
import { daysLeft, classNames } from "@/lib/utils";
import { Plus, Pause, Play, Package, Check, X } from "lucide-react";
import { useState } from "react";
import { timeSlots } from "@/lib/data";

const SLOT_LABEL: Record<string, string> = {
  morning: "早",
  noon:    "午",
  evening: "晚",
  bedtime: "夜"
};

type Filter = "all" | "warn" | "stopped";

/**
 * 药品列表（设计规范综合）
 *
 * - 顶部分类切换：使用底线指示当前 tab（与 Topbar 一致）
 * - 列表使用 split-grid，3 列
 * - 卡片内：药名（28px serif）+ 通用名（11px 微标签）+ 状态 tag
 *           剂量数据 + 服用时段 + 库存进度 + 操作按钮
 * - 颜色克制：每张卡只用 1 个语义色
 */
export function MedicationGrid({
  meds,
  onUpdateStock,
  onTogglePause,
  onAddDemoMed
}: {
  meds: Medication[];
  onUpdateStock: (id: number, delta: number) => void;
  onTogglePause: (id: number) => void;
  onAddDemoMed: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = meds.filter((m) => {
    if (filter === "warn")
      return m.status === "active" && daysLeft(m) <= 10;
    if (filter === "stopped") return m.status !== "active";
    return true;
  });

  const counts = {
    all: meds.length,
    warn: meds.filter((m) => m.status === "active" && daysLeft(m) <= 10).length,
    stopped: meds.filter((m) => m.status !== "active").length
  };

  const filters: Array<{ key: Filter; label: string; count: number }> = [
    { key: "all",     label: "全部",       count: counts.all },
    { key: "warn",    label: "库存紧张",   count: counts.warn },
    { key: "stopped", label: "暂停 / 停用", count: counts.stopped }
  ];

  return (
    <section className="fade-in">
      {/* === 工具栏 === */}
      <div
        className="flex flex-wrap items-end justify-between gap-4"
        style={{
          paddingBottom: "16px",
          borderBottom: "1px solid var(--border)",
          marginBottom: "24px"
        }}
      >
        <div className="flex items-center" role="tablist">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                className={classNames(
                  "relative transition-colors",
                  active
                    ? "text-text-1"
                    : "text-text-3 hover:text-text-1"
                )}
                style={{
                  padding: "8px 14px",
                  minHeight: "44px",
                  fontSize: "13px",
                  fontWeight: 300
                }}
              >
                {f.label}
                <span
                  className="numeric ml-1.5 t-aux"
                  style={{
                    color: active ? "var(--accent)" : "var(--text-4)"
                  }}
                >
                  {f.count}
                </span>
                <span
                  className="absolute inset-x-3 -bottom-[17px] transition-all"
                  style={{
                    height: "1px",
                    background: active ? "var(--text-1)" : "transparent"
                  }}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>

        <button onClick={onAddDemoMed} className="btn btn-primary">
          <Plus size={14} strokeWidth={1.8} />
          添加药品
        </button>
      </div>

      {/* === 空状态 === */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center text-center"
          style={{
            padding: "64px 32px",
            border: "1px dashed var(--border)"
          }}
        >
          <Package
            size={28}
            strokeWidth={1.5}
            className="text-text-4"
            aria-hidden
          />
          <div
            className="font-serif mt-4"
            style={{ fontSize: "20px", fontWeight: 300 }}
          >
            此分类下暂无药品
          </div>
          <div className="t-aux mt-1 text-text-3">
            可以切换分类或添加新药品
          </div>
        </div>
      ) : (
        <div className="split-grid grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {filtered.map((med) => (
            <MedicationCard
              key={med.id}
              med={med}
              onUpdateStock={onUpdateStock}
              onTogglePause={onTogglePause}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function MedicationCard({
  med,
  onUpdateStock,
  onTogglePause
}: {
  med: Medication;
  onUpdateStock: (id: number, delta: number) => void;
  onTogglePause: (id: number) => void;
}) {
  const left = daysLeft(med);
  const pct = Math.max(4, Math.min(100, (left / 30) * 100));
  const risky = left <= 10 && med.status === "active";
  const danger = left <= 7 && med.status === "active";
  const paused = med.status !== "active";

  const stockColor = danger
    ? "var(--danger)"
    : risky
    ? "var(--gold)"
    : "var(--sage)";

  return (
    <article
      className={classNames(
        "relative flex flex-col bg-bg transition-colors hover:bg-bg-2",
        paused ? "opacity-65" : ""
      )}
      style={{ padding: "28px" }}
    >
      {/* 标题区 */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "999px",
                background: med.color
              }}
              aria-hidden
            />
            <h3
              className="font-serif text-text-1"
              style={{
                fontSize: "20px",
                fontWeight: 300,
                lineHeight: 1.25
              }}
            >
              {med.name}
            </h3>
          </div>
          <div className="t-micro mt-2 text-text-3">{med.genericName}</div>
        </div>

        <span
          className={classNames(
            "tag",
            paused ? "tag-sage" : "tag-accent"
          )}
        >
          {paused ? "已暂停" : med.type}
        </span>
      </div>

      {/* 剂量 */}
      <div className="mt-5 flex items-baseline gap-2">
        <span
          className="numeric leading-none"
          style={{ fontSize: "32px", color: "var(--accent)" }}
        >
          {med.dose}
        </span>
        <span className="t-aux text-text-3">
          每次 {med.perDose} {med.form}
        </span>
      </div>

      {/* 服用时段 */}
      <div className="mt-4 flex gap-1.5">
        {timeSlots.map((slot) => {
          const on = med.times.includes(slot.key);
          return (
            <span
              key={slot.key}
              className="flex h-8 w-8 items-center justify-center transition-colors"
              style={{
                fontSize: "11px",
                background: on ? "var(--text-1)" : "transparent",
                color: on ? "var(--bg)" : "var(--text-4)",
                border: on
                  ? "1px solid var(--text-1)"
                  : "1px solid var(--border)"
              }}
              aria-label={`${slot.label}${on ? " 服用" : " 不服用"}`}
            >
              {SLOT_LABEL[slot.key]}
            </span>
          );
        })}
      </div>

      <hr className="hairline" style={{ margin: "20px 0" }} />

      {/* 库存进度 */}
      <div>
        <div className="flex items-baseline justify-between">
          <span className="t-micro text-text-3">STOCK</span>
          <span className="t-aux" style={{ color: stockColor }}>
            约剩 <span className="numeric">{left}</span> 天
          </span>
        </div>
        <div className="progress-track mt-2">
          <div
            className={classNames(
              "progress-fill",
              danger ? "danger" : risky ? "warn" : "ok"
            )}
            style={{ width: `${pct}%` }}
            role="progressbar"
            aria-valuenow={left}
            aria-valuemin={0}
            aria-valuemax={30}
          />
        </div>
        <div className="t-aux mt-2 flex items-baseline justify-between text-text-3">
          <span>
            剩余 <span className="numeric text-text-1">{med.stock}</span>{" "}
            {med.form}
          </span>
          <span>
            日耗 {med.times.length * med.perDose} {med.form}
          </span>
        </div>
      </div>

      {/* 操作按钮 */}
      <StockActions
        med={med}
        paused={paused}
        onUpdateStock={onUpdateStock}
        onTogglePause={onTogglePause}
      />
    </article>
  );
}

/* === 库存操作区 === */
function StockActions({
  med,
  paused,
  onUpdateStock,
  onTogglePause
}: {
  med: Medication;
  paused: boolean;
  onUpdateStock: (id: number, delta: number) => void;
  onTogglePause: (id: number) => void;
}) {
  const [inputMode, setInputMode] = useState(false);
  const [amount, setAmount] = useState(30);

  const handleConfirm = () => {
    if (amount > 0) {
      onUpdateStock(med.id, amount);
    }
    setInputMode(false);
    setAmount(30);
  };

  const handleCancel = () => {
    setInputMode(false);
    setAmount(30);
  };

  if (inputMode) {
    return (
      <div className="mt-5">
        <div className="t-micro text-text-3" style={{ marginBottom: "8px" }}>
          REFILL · 补充多少片
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={amount}
            autoFocus
            onChange={(e) => {
              const n = parseInt(e.target.value, 10);
              setAmount(Number.isNaN(n) ? 0 : n);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleConfirm();
              if (e.key === "Escape") handleCancel();
            }}
            className="numeric flex-1 transition-colors"
            style={{
              background: "transparent",
              border: "1px solid var(--border)",
              padding: "10px 12px",
              minHeight: "44px",
              color: "var(--text-1)",
              fontSize: "16px",
              outline: "none"
            }}
            onFocus={(e) => {
              (e.currentTarget as HTMLInputElement).style.borderColor =
                "var(--text-1)";
            }}
            onBlur={(e) => {
              (e.currentTarget as HTMLInputElement).style.borderColor =
                "var(--border)";
            }}
          />
          <button
            onClick={handleConfirm}
            className="flex items-center justify-center transition-colors"
            style={{
              background: "var(--text-1)",
              color: "#fff",
              border: "1px solid var(--text-1)",
              padding: "10px 14px",
              minHeight: "44px",
              fontSize: "12px"
            }}
            aria-label="确认补充"
          >
            <Check size={12} strokeWidth={2} />
          </button>
          <button
            onClick={handleCancel}
            className="flex items-center justify-center transition-colors text-text-2 hover:text-text-1"
            style={{
              border: "1px solid var(--border)",
              padding: "10px 14px",
              minHeight: "44px",
              fontSize: "12px"
            }}
            aria-label="取消"
          >
            <X size={12} strokeWidth={1.5} />
          </button>
        </div>
        <div className="t-aux mt-2 text-text-3">
          回车确认 · ESC 取消
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 flex gap-2">
      <button
        onClick={() => setInputMode(true)}
        className="flex flex-1 items-center justify-center gap-1.5 transition-colors text-text-2"
        style={{
          border: "1px solid var(--border)",
          padding: "10px 0",
          minHeight: "44px",
          fontSize: "12px"
        }}
        onMouseEnter={(e) => {
          const t = e.currentTarget as HTMLButtonElement;
          t.style.borderColor = "var(--sage)";
          t.style.color = "var(--sage)";
        }}
        onMouseLeave={(e) => {
          const t = e.currentTarget as HTMLButtonElement;
          t.style.borderColor = "var(--border)";
          t.style.color = "var(--text-2)";
        }}
        title="补充库存"
        aria-label="补充库存"
      >
        <Plus size={12} strokeWidth={1.5} />
        补充库存
      </button>
      <button
        onClick={() => onTogglePause(med.id)}
        className="flex items-center justify-center transition-colors text-text-2 hover:text-text-1"
        style={{
          border: "1px solid var(--border)",
          padding: "10px 14px",
              minHeight: "44px",
          fontSize: "12px"
        }}
        title={paused ? "恢复服用" : "暂停服用"}
        aria-label={paused ? "恢复服用" : "暂停服用"}
      >
        {paused ? (
          <Play size={12} strokeWidth={1.5} />
        ) : (
          <Pause size={12} strokeWidth={1.5} />
        )}
      </button>
    </div>
  );
}
