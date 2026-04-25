"use client";

import { useEffect, useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { Medication, TimeSlotKey } from "@/lib/types";
import { slotMeds, classNames, minsUntil } from "@/lib/utils";
import { timeSlots } from "@/lib/data";

type Status = "upcoming" | "current" | "overdue" | "all-done";

/**
 * Hero 主角区（设计规范：第一屏唯一焦点）
 *
 * 布局：1fr : 320px 双列（左主角内容 / 右操作区）
 * 上下内边距：64px
 * 主数字：72px DM Serif Display italic（移动端 48px）
 * 状态：upcoming / current / overdue / all-done
 * 当前状态用顶部 3px 色条标识；不用大色块、不用 blur 光晕。
 */
export function PrimaryAction({
  meds,
  takenSlots,
  onTakeSlot,
  onOpenBreathe
}: {
  meds: Medication[];
  takenSlots: TimeSlotKey[];
  onTakeSlot: (slot: TimeSlotKey) => void;
  onOpenBreathe: () => void;
}) {
  // 每 30 秒重算时间状态
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const nextSlot =
    timeSlots.find(
      (slot) =>
        slotMeds(meds, slot.key).length > 0 && !takenSlots.includes(slot.key)
    ) ?? null;

  // === 全部完成 ===
  if (!nextSlot) {
    return (
      <section
        className="fade-in relative"
        style={{
          background: "var(--accent-deep)",
          color: "#fff",
          border: "1px solid var(--accent-deep)"
        }}
        aria-label="今日全部完成"
      >
        <div
          className="absolute inset-x-0 top-0"
          style={{ height: "3px", background: "var(--sage-soft)" }}
          aria-hidden
        />
        <div
          className="grid items-end gap-10 max-md:grid-cols-1"
          style={{
            padding: "64px",
            gridTemplateColumns: "1fr 320px"
          }}
        >
          <div>
            <div
              className="t-micro flex items-center gap-2"
              style={{ color: "var(--sage-soft)" }}
            >
              <span
                style={{
                  width: "32px",
                  height: "1px",
                  background: "var(--sage-soft)"
                }}
              />
              ALL DONE TODAY
            </div>
            <h1
              className="t-title mt-4"
              style={{ fontSize: "28px", color: "#fff" }}
            >
              今天的服药
              <br />
              <span style={{ color: "var(--sage-soft)" }}>已全部完成。</span>
            </h1>
            <p
              className="t-body mt-4"
              style={{ maxWidth: "440px", color: "rgba(255,255,255,0.7)" }}
            >
              真棒。家人也看到了您的进度。可以把接下来的时间留给复诊记录、库存检查,或者一段短暂的呼吸练习。
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={onOpenBreathe}
              className="transition-colors"
              style={{
                background: "transparent",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.3)",
                padding: "14px 18px",
                fontSize: "13px",
                fontWeight: 400
              }}
              onMouseEnter={(e) => {
                const t = e.currentTarget as HTMLButtonElement;
                t.style.background = "var(--sage)";
                t.style.borderColor = "var(--sage)";
              }}
              onMouseLeave={(e) => {
                const t = e.currentTarget as HTMLButtonElement;
                t.style.background = "transparent";
                t.style.borderColor = "rgba(255,255,255,0.3)";
              }}
            >
              30 秒放松模式
            </button>
            <p className="t-aux" style={{ color: "rgba(255,255,255,0.5)" }}>
              建议每天结束后做一次深呼吸,有助于稳定血压。
            </p>
          </div>
        </div>
      </section>
    );
  }

  // === 有待办 ===
  const currentMeds = slotMeds(meds, nextSlot.key);
  const mins = minsUntil(nextSlot.time);
  const status: Status =
    mins <= -15 ? "overdue" : mins <= 15 ? "current" : "upcoming";

  const hours = Math.floor(Math.abs(mins) / 60);
  const minutes = Math.abs(mins) % 60;

  const meta = {
    upcoming: {
      label: "NEXT MEDICATION",
      bar: "var(--border-strong)",
      timeColor: "var(--text-1)",
      hint: "不急,还有时间 · 可以先忙别的"
    },
    current: {
      label: "NOW · 是时候了",
      bar: "var(--accent)",
      timeColor: "var(--accent)",
      hint: "请按医嘱与水同服 · 系统会自动记录"
    },
    overdue: {
      label: "OVERDUE · 已延迟",
      bar: "var(--danger)",
      timeColor: "var(--danger)",
      hint: "已延迟超过 15 分钟 · 家属可能会收到温和提醒"
    },
    "all-done": {
      label: "",
      bar: "var(--sage)",
      timeColor: "var(--sage)",
      hint: ""
    }
  }[status];

  return (
    <section
      className="fade-in relative bg-bg"
      style={{ border: "1px solid var(--border)" }}
      aria-label={`下一次用药：${nextSlot.label} ${nextSlot.time}`}
    >
      {/* 顶部 3px 色条 */}
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: "3px", background: meta.bar }}
        aria-hidden
      />

      <div
        className="grid items-end gap-10 p-16 max-md:grid-cols-1 max-md:gap-6 max-md:p-6 max-sm:p-5"
        style={{ gridTemplateColumns: "1fr 320px" }}
      >
        {/* === 左侧主内容 === */}
        <div className="min-w-0">
          {/* 状态微标签 */}
          <div
            className="t-micro flex items-center gap-2"
            style={{ color: meta.timeColor }}
          >
            <span
              className={classNames(
                "tl-dot",
                status === "current"
                  ? "current pulse-dot"
                  : status === "overdue"
                  ? "overdue pulse-dot"
                  : "upcoming"
              )}
              aria-hidden
            />
            {meta.label}
          </div>

          {/* 标题 */}
          <h1
            className="t-title mt-4 text-text-1"
            style={{ fontSize: "28px" }}
          >
            {status === "overdue" ? "请尽快服用" : "下一次用药"}
            <span className="text-text-3"> · {nextSlot.label}</span>
          </h1>

          {/* 主角数字（72px / 移动端 56 / 超小屏 44） */}
          <div className="mt-6 flex flex-wrap items-baseline gap-5 max-md:gap-3">
            <div
              className="numeric leading-none max-md:text-[56px] max-sm:text-[44px]"
              style={{
                fontSize: "72px",
                color: meta.timeColor
              }}
            >
              {nextSlot.time}
            </div>
            <div className="flex flex-col gap-1 pb-2">
              <div className="t-micro text-text-3">
                {status === "overdue"
                  ? "LATE BY"
                  : status === "current"
                  ? "STARTING"
                  : "IN"}
              </div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 400,
                  color: meta.timeColor
                }}
              >
                {status === "current"
                  ? "现在"
                  : hours > 0
                  ? `${hours} 小时 ${minutes} 分`
                  : `${minutes} 分钟`}
              </div>
            </div>
          </div>

          <hr className="hairline" style={{ margin: "32px 0" }} />

          {/* 药品列表 */}
          <div>
            <div className="t-micro mb-3 text-text-3">
              MEDICATIONS · {currentMeds.length} 种
            </div>
            <ul className="flex flex-col">
              {currentMeds.map((med) => (
                <li
                  key={med.id}
                  className="flex items-center justify-between gap-4"
                  style={{
                    padding: "11px 0",
                    borderBottom: "1px solid var(--border)"
                  }}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      className="shrink-0"
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "999px",
                        background: med.color
                      }}
                      aria-hidden
                    />
                    <span className="t-body min-w-0 flex-1 truncate text-text-1">
                      {med.name}
                    </span>
                  </div>
                  <div className="t-aux shrink-0 text-text-3">
                    {med.dose} × {med.perDose} {med.form}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* === 右侧操作区 === */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => onTakeSlot(nextSlot.key)}
            className="group flex w-full items-center justify-between transition-colors"
            style={{
              background: "var(--accent)",
              border: "1px solid var(--accent)",
              color: "#ffffff",
              padding: "20px 24px"
            }}
            onMouseEnter={(e) => {
              const t = e.currentTarget as HTMLButtonElement;
              t.style.background = "var(--accent-deep)";
              t.style.borderColor = "var(--accent-deep)";
            }}
            onMouseLeave={(e) => {
              const t = e.currentTarget as HTMLButtonElement;
              t.style.background = "var(--accent)";
              t.style.borderColor = "var(--accent)";
            }}
          >
            <span className="flex items-center gap-3">
              <span
                className="flex h-7 w-7 items-center justify-center"
                style={{ border: "1px solid rgba(255,255,255,0.25)" }}
                aria-hidden
              >
                <Check size={14} strokeWidth={1.8} />
              </span>
              <span
                className="font-serif"
                style={{ fontSize: "15px", fontWeight: 400 }}
              >
                {status === "overdue"
                  ? "补打卡"
                  : status === "current"
                  ? "确认已服用"
                  : "已提前服用"}
              </span>
            </span>
            <ArrowRight
              size={14}
              strokeWidth={1.5}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>

          <button
            onClick={onOpenBreathe}
            className="btn btn-outline w-full justify-between"
          >
            30 秒放松模式
            <ArrowRight size={13} strokeWidth={1.5} />
          </button>

          <p className="t-aux mt-1 text-text-3">{meta.hint}</p>
        </div>
      </div>
    </section>
  );
}