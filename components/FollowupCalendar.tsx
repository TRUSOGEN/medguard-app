"use client";

import { Hospital, Share2, ArrowUpRight, FileText } from "lucide-react";
import { Medication } from "@/lib/types";
import {
  daysLeft,
  estimateEmptyDate,
  getLowestStockMed,
  classNames
} from "@/lib/utils";

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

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
            const isRefill = d === 27;
            const isVisit = d === 8;

            return (
              <button
                key={i}
                onClick={() => {
                  if (isRefill) onToast("续方日", "4 月 27 日 氨氯地平续方");
                  else if (isVisit)
                    onToast("复诊日", "5 月 8 日 协和医院心内科");
                }}
                className={classNames(
                  "relative aspect-square bg-bg transition-colors hover:bg-bg-2"
                )}
                style={{ fontSize: "13px", color: "var(--text-2)" }}
                aria-label={`${d} 号${
                  isToday ? " 今天" : isRefill ? " 续方日" : isVisit ? " 复诊日" : ""
                }`}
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

                {/* 标记点 */}
                {(isRefill || isVisit) && !isToday ? (
                  <span
                    className="absolute"
                    style={{
                      bottom: "6px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "5px",
                      height: "5px",
                      borderRadius: "999px",
                      background: isRefill ? "var(--accent)" : "var(--sage)"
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
              onClick={() =>
                onToast("线下预约草稿", "已生成挂号与病历导出清单。")
              }
              className="btn btn-outline flex-1"
            >
              线下预约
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
            onClick={() => onToast("复诊提醒已同步", "已同步给家属守护列表。")}
            className="btn btn-outline mt-5 w-full"
          >
            <Share2 size={12} strokeWidth={1.5} />
            同步给家人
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
    </section>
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
