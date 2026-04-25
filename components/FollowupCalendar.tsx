"use client";

import { useState } from "react";
import { Hospital, Share2, ArrowUpRight, FileText, CalendarPlus, Check, Trash2, Clock, X } from "lucide-react";
import { Medication } from "@/lib/types";
import { downloadIcs } from "@/lib/ics";
import {
  daysLeft,
  estimateEmptyDate,
  getLowestStockMed,
  classNames
} from "@/lib/utils";

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

type EventKind = "refill" | "visit";
type EventStatus = "pending" | "done";

type CalEvent = {
  id: string;
  kind: EventKind;
  day: number; // 月份内日期
  title: string;
  subtitle: string;
  status: EventStatus;
};

/**
 * 续方复诊（左：日历 / 右：紧急 + 复诊 + 报告）
 *
 * - 日历：仅用 1px 边框 + 1px 内格,不用大色块
 * - 今天 / 续方日 / 复诊日 通过节点色点 + 边框区分
 * - 右侧三个卡片用 1px 分割连成一组
 */
export function FollowupCalendar({
  meds,
  onToast
}: {
  meds: Medication[];
  onToast: (title: string, text: string) => void;
}) {
  const lowest = getLowestStockMed(meds);
  const left = lowest ? daysLeft(lowest) : 0;

  // 事件列表（可被标记完成 / 删除）
  const [events, setEvents] = useState<CalEvent[]>([
    {
      id: "refill-27",
      kind: "refill",
      day: 27,
      title: "氨氯地平 续方",
      subtitle: "上次开方 30 天 · 协和心内科",
      status: "pending"
    },
    {
      id: "visit-8",
      kind: "visit",
      day: 8,
      title: "心内科复诊",
      subtitle: "张建国 主任 · 09:30",
      status: "pending"
    }
  ]);

  // 当前打开详情的事件（null 表示关闭）
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const activeEvent = events.find((e) => e.id === activeEventId) ?? null;

  const markDone = (id: string) => {
    setEvents((old) =>
      old.map((e) => (e.id === id ? { ...e, status: "done" } : e))
    );
    setActiveEventId(null);
    onToast("已标记完成", "这条事项已从待办中移除。");
  };

  const removeEvent = (id: string) => {
    setEvents((old) => old.filter((e) => e.id !== id));
    setActiveEventId(null);
    onToast("已删除", "事项已从日历中移除。");
  };

  const reschedule = (id: string) => {
    // 简化:把日期 +7 天,如果超过本月就回到 28
    setEvents((old) =>
      old.map((e) => {
        if (e.id !== id) return e;
        const nextDay = e.day + 7 > 30 ? 28 : e.day + 7;
        return { ...e, day: nextDay };
      })
    );
    onToast("已改期", "事项已顺延 7 天,可在新日期再次调整。");
  };

  // 演示日历（4 月 2026 · 4/1 是周三 → 偏移 2）
  const emptyStart = 2;
  const daysInMonth = 30;
  const totalCells = Math.ceil((emptyStart + daysInMonth) / 7) * 7;
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const d = i - emptyStart + 1;
    return d >= 1 && d <= daysInMonth ? d : null;
  });

  return (
    <section
      className="fade-in grid gap-px grid-cols-[1.4fr_1fr] max-lg:grid-cols-1"
      style={{
        background: "var(--border)",
        border: "1px solid var(--border)"
      }}
    >
      {/* === 左：日历 === */}
      <div className="bg-bg" style={{ padding: "32px" }}>
        <div className="flex items-end justify-between" style={{ marginBottom: "24px" }}>
          <div>
            <div className="t-micro text-text-3">APRIL · 2026</div>
            <h2
              className="font-serif text-text-1"
              style={{
                fontSize: "28px",
                fontWeight: 300,
                marginTop: "8px",
                lineHeight: 1.25
              }}
            >
              4月 <span className="text-text-3">2026</span>
            </h2>
          </div>
        </div>

        {/* 星期头 */}
        <div className="grid grid-cols-7" style={{ marginBottom: "8px" }}>
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="t-micro text-center text-text-3"
              style={{ padding: "8px 0" }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* 日期网格 */}
        <div
          className="grid grid-cols-7 gap-px"
          style={{ background: "var(--border)", border: "1px solid var(--border)" }}
        >
          {cells.map((d, i) => {
            if (d === null)
              return (
                <div key={i} className="aspect-square bg-bg" aria-hidden />
              );
            const isToday = d === 25;
            const dayEvents = events.filter(
              (e) => e.day === d && e.status === "pending"
            );
            const hasRefill = dayEvents.some((e) => e.kind === "refill");
            const hasVisit = dayEvents.some((e) => e.kind === "visit");
            const firstEvent = dayEvents[0];

            return (
              <button
                key={i}
                onClick={() => {
                  if (firstEvent) setActiveEventId(firstEvent.id);
                }}
                className={classNames(
                  "relative aspect-square bg-bg transition-colors",
                  firstEvent ? "hover:bg-bg-2 cursor-pointer" : "cursor-default"
                )}
                style={{ fontSize: "13px", color: "var(--text-2)" }}
                aria-label={`${d} 号${
                  isToday ? " 今天" : firstEvent ? ` ${firstEvent.title}` : ""
                }`}
                disabled={!firstEvent && !isToday}
              >
                <span
                  className={classNames(
                    "absolute inset-0 flex items-center justify-center transition-colors"
                  )}
                  style={{
                    background: isToday ? "var(--text-1)" : "transparent",
                    color: isToday ? "var(--bg)" : "var(--text-2)",
                    fontWeight: isToday ? 500 : 300
                  }}
                >
                  {d}
                </span>

                {/* 标记点（如果有事件） */}
                {(hasRefill || hasVisit) && !isToday ? (
                  <span
                    className="absolute"
                    style={{
                      bottom: "6px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "5px",
                      height: "5px",
                      borderRadius: "999px",
                      background: hasRefill ? "var(--accent)" : "var(--sage)"
                    }}
                    aria-hidden
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* 图例 */}
        <hr className="hairline" style={{ margin: "20px 0" }} />
        <div className="flex flex-wrap items-center gap-5">
          <Legend dot="var(--text-1)" label="今天" />
          <Legend dot="var(--accent)" label="续方提醒" />
          <Legend dot="var(--sage)" label="复诊预约" />
        </div>
      </div>

      {/* === 右：三张信息卡 === */}
      <div
        className="grid gap-px"
        style={{ background: "var(--border)" }}
      >
        {/* 续方紧急 */}
        <div className="relative bg-bg" style={{ padding: "28px" }}>
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: "3px", background: "var(--accent)" }}
            aria-hidden
          />
          <div
            className="t-micro flex items-center gap-2"
            style={{ color: "var(--accent)" }}
          >
            <span className="tl-dot current pulse-dot" aria-hidden />
            URGENT · 需要关注
          </div>
          <h3
            className="font-serif text-text-1"
            style={{ fontSize: "22px", fontWeight: 300, marginTop: "12px", lineHeight: 1.25 }}
          >
            {lowest?.name ?? "暂无药品"}
          </h3>
          <div className="mt-2 flex items-baseline gap-1">
            <span
              className="numeric"
              style={{ fontSize: "32px", color: "var(--accent)" }}
            >
              {left}
            </span>
            <span className="t-aux text-text-3">天后用完</span>
          </div>
          <p className="t-aux mt-2 text-text-3">
            预计 {estimateEmptyDate(left)} 用完
          </p>
          <div className="mt-5 flex gap-2">
            <button
              onClick={() =>
                onToast("续方任务已创建", "已加入 4 月 27 日 的续方提醒。")
              }
              className="btn flex-1"
              style={{
                background: "var(--accent)",
                color: "#fff",
                border: "1px solid var(--accent)",
                padding: "12px 18px",
                fontSize: "13px",
                fontWeight: 400
              }}
            >
              立即续方
            </button>
            <button
              onClick={() => {
                // 续方提醒：4月27日 09:00
                const start = new Date(2026, 3, 27, 9, 0); // 月份从0开始
                downloadIcs("medguard-续方提醒", {
                  title: `续方:${lowest?.name ?? "药品"}`,
                  description: `MedGuard 提醒:${lowest?.name ?? "您的药品"}即将用完(约${left}天后)。请提前备药。`,
                  start,
                  end: new Date(start.getTime() + 30 * 60 * 1000),
                  alarmMinutes: 60 * 24 // 提前 24 小时提醒
                });
                onToast(
                  "已下载 .ics 日历文件",
                  "双击文件加入您的系统日历(iOS / 日历 / Outlook 都支持)。"
                );
              }}
              className="btn btn-outline flex-1"
            >
              <CalendarPlus size={12} strokeWidth={1.5} />
              加入日历
            </button>
          </div>
        </div>

        {/* 已预约 */}
        <div className="bg-bg" style={{ padding: "28px" }}>
          <div className="t-micro flex items-center gap-2 text-text-3">
            <Hospital size={11} strokeWidth={1.5} />
            NEXT APPOINTMENT
          </div>
          <h3
            className="font-serif text-text-1"
            style={{ fontSize: "18px", fontWeight: 300, marginTop: "12px", lineHeight: 1.3 }}
          >
            张建国 主任医师
          </h3>
          <div className="t-body mt-1 text-text-2">协和医院心内科</div>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="numeric text-text-1" style={{ fontSize: "28px" }}>
              05·08
            </span>
            <span className="t-aux text-text-3">09:30</span>
          </div>
          <button
            onClick={() => {
              // 复诊预约：5月8日 09:30
              const start = new Date(2026, 4, 8, 9, 30);
              downloadIcs("medguard-复诊预约", {
                title: "复诊:协和医院心内科",
                description: "MedGuard 提醒:张建国 主任医师 · 协和医院心内科。请携带病历本与近期用药记录。",
                location: "协和医院心内科",
                start,
                end: new Date(start.getTime() + 60 * 60 * 1000), // 默认1小时
                alarmMinutes: 60 * 24 // 提前1天
              });
              onToast(
                "已下载 .ics 日历文件",
                "双击加入系统日历,提前 24 小时会自动提醒您。"
              );
            }}
            className="btn btn-outline mt-5 w-full"
          >
            <CalendarPlus size={12} strokeWidth={1.5} />
            加入日历
          </button>
        </div>

        {/* 30 天报告 - 唯一允许的黑色特殊卡 */}
        <div
          className="relative"
          style={{ background: "var(--text-1)", padding: "28px", color: "#fff" }}
        >
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: "3px", background: "var(--gold)" }}
            aria-hidden
          />
          <div
            className="t-micro flex items-center gap-2"
            style={{ color: "var(--gold)" }}
          >
            <FileText size={11} strokeWidth={1.5} />
            30-DAY REPORT
          </div>
          <h3
            className="font-serif"
            style={{ fontSize: "18px", fontWeight: 300, marginTop: "12px", lineHeight: 1.3 }}
          >
            近 30 天用药报告已就绪
          </h3>

          <div className="mt-4 flex gap-6">
            <ReportStat value="92%" label="依从率" valueColor="var(--gold)" />
            <ReportStat value="84" label="打卡次" valueColor="#fff" />
            <ReportStat
              value="3"
              label="漏服次"
              valueColor="var(--accent-soft)"
            />
          </div>

          <button
            onClick={() =>
              onToast("报告已分享", "医生版报告已准备,可用于复诊沟通。")
            }
            className="mt-5 flex w-full items-center justify-between transition-colors"
            style={{
              background: "var(--accent)",
              padding: "14px 16px",
              fontSize: "13px",
              fontWeight: 400,
              color: "#fff",
              border: "1px solid var(--accent)"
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
            <span className="flex items-center gap-2">
              <Share2 size={12} strokeWidth={1.5} />
              分享给医生
            </span>
            <ArrowUpRight size={12} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* 事件详情弹层 */}
      {activeEvent ? (
        <EventPopover
          event={activeEvent}
          onClose={() => setActiveEventId(null)}
          onMarkDone={() => markDone(activeEvent.id)}
          onReschedule={() => reschedule(activeEvent.id)}
          onRemove={() => removeEvent(activeEvent.id)}
        />
      ) : null}
    </section>
  );
}

/* === 事件详情弹层 === */
function EventPopover({
  event,
  onClose,
  onMarkDone,
  onReschedule,
  onRemove
}: {
  event: CalEvent;
  onClose: () => void;
  onMarkDone: () => void;
  onReschedule: () => void;
  onRemove: () => void;
}) {
  // 卡在屏幕中央
  return (
    <div
      className="backdrop-in fixed inset-0 z-[150] flex items-center justify-center p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(26,26,26,0.3)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)"
        }}
      />
      <div
        className="modal-in relative w-full bg-bg"
        style={{
          maxWidth: "440px",
          border: "1px solid var(--border)"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部 3px 色条:续方=accent / 复诊=sage */}
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: "3px",
            background: event.kind === "refill" ? "var(--accent)" : "var(--sage)"
          }}
        />

        <div style={{ padding: "28px 28px 24px" }}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div
                className="t-micro"
                style={{
                  color:
                    event.kind === "refill" ? "var(--accent)" : "var(--sage)"
                }}
              >
                {event.kind === "refill" ? "REFILL · 续方" : "VISIT · 复诊"}
              </div>
              <h3
                className="font-serif text-text-1"
                style={{
                  fontSize: "22px",
                  fontWeight: 300,
                  marginTop: "8px",
                  lineHeight: 1.25
                }}
              >
                {event.title}
              </h3>
              <p className="t-aux mt-2 text-text-3">{event.subtitle}</p>
              <div className="numeric mt-3 text-text-1" style={{ fontSize: "15px" }}>
                4 月 {event.day} 日
              </div>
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

          <hr className="hairline" style={{ margin: "20px 0" }} />

          {/* 操作按钮 */}
          <div className="flex flex-col gap-2">
            <button
              onClick={onMarkDone}
              className="btn"
              style={{
                background: "var(--text-1)",
                color: "#fff",
                border: "1px solid var(--text-1)",
                padding: "12px 18px",
                fontSize: "13px",
                justifyContent: "center"
              }}
            >
              <Check size={13} strokeWidth={2} />
              标记为已完成
            </button>
            <button
              onClick={onReschedule}
              className="btn btn-outline"
              style={{ justifyContent: "center" }}
            >
              <Clock size={12} strokeWidth={1.5} />
              改期(顺延 7 天)
            </button>
            <button
              onClick={onRemove}
              className="btn btn-danger"
              style={{ justifyContent: "center" }}
            >
              <Trash2 size={12} strokeWidth={1.5} />
              删除事项
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="t-aux flex items-center gap-2 text-text-2">
      <span
        style={{
          width: "8px",
          height: "8px",
          borderRadius: "999px",
          background: dot
        }}
        aria-hidden
      />
      {label}
    </span>
  );
}

function ReportStat({
  value,
  label,
  valueColor
}: {
  value: string;
  label: string;
  valueColor: string;
}) {
  return (
    <div>
      <div className="numeric" style={{ fontSize: "22px", color: valueColor }}>
        {value}
      </div>
      <div
        className="t-aux"
        style={{ color: "rgba(255,255,255,0.5)", marginTop: "2px" }}
      >
        {label}
      </div>
    </div>
  );
}
