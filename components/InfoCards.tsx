"use client";

import { ArrowUpRight } from "lucide-react";
import { Medication, TimeSlotKey, PageKey } from "@/lib/types";
import {
  daysLeft,
  getActiveSlots,
  getLowestStockMed,
  adherenceScore,
  classNames,
  computeStreak,
  recentDailyAdherence
} from "@/lib/utils";

/**
 * 数据概览 4 格（设计规范 6.4 + 五、布局）
 *
 * - 不用卡片包裹,4 等分网格通过 1px 分割线分隔
 * - 每格结构：微标签 + 主数据 + 说明 + 进度/可视化
 * - 颜色克制：每格只用 1 个语义色（成功 / 警告 / 危险 / 主色）
 */
export function InfoCards({
  meds,
  takenSlots,
  takenMap,
  onNavigate
}: {
  meds: Medication[];
  takenSlots: TimeSlotKey[];
  takenMap: Record<string, TimeSlotKey[]>;
  onNavigate: (page: PageKey) => void;
}) {
  const totalSlots = getActiveSlots(meds).length;
  const lowest = getLowestStockMed(meds);
  const lowestDays = lowest ? daysLeft(lowest) : 999;
  const risky = meds.filter(
    (m) => m.status === "active" && daysLeft(m) <= 10
  ).length;
  const score = adherenceScore(totalSlots, takenSlots.length, risky);

  const progressPct = totalSlots
    ? Math.round((takenSlots.length / totalSlots) * 100)
    : 0;

  const stockLevel: "ok" | "warn" | "danger" =
    lowestDays <= 7 ? "danger" : lowestDays <= 14 ? "warn" : "ok";

  const streak = computeStreak(meds, takenMap);
  const week = recentDailyAdherence(meds, takenMap, 7);
  const weekAvg = Math.round(week.reduce((a, b) => a + b, 0) / 7);

  return (
    <section
      className="split-grid grid-cols-4 max-lg:grid-cols-2 max-sm:grid-cols-1"
      aria-label="今日数据概览"
    >
      {/* === 1. 今日进度 === */}
      <Cell label="今日进度">
        <div className="mt-4 flex items-baseline gap-2">
          <span
            className="numeric leading-none text-text-1"
            style={{ fontSize: "56px" }}
          >
            {takenSlots.length}
          </span>
          <span className="t-aux text-text-4">/ {totalSlots}</span>
        </div>
        <div className="t-aux mt-1 text-text-3">时段已完成</div>

        <div className="progress-track mt-5">
          <div
            className={classNames(
              "progress-fill",
              progressPct === 100 ? "ok" : ""
            )}
            style={{ width: `${progressPct}%` }}
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="t-aux text-text-3">
            {progressPct === 100
              ? "全部完成"
              : progressPct >= 50
              ? "进行顺利"
              : progressPct > 0
              ? "刚刚开始"
              : "尚未开始"}
          </span>
          <span className="numeric text-text-1" style={{ fontSize: "13px" }}>
            {progressPct}%
          </span>
        </div>
      </Cell>

      {/* === 2. 库存风险 === */}
      <Cell
        label="库存风险"
        onClick={() => onNavigate("meds")}
        ariaLabel="查看药品管理"
      >
        {risky > 0 && lowest ? (
          <>
            <div className="mt-4 flex items-baseline gap-2">
              <span
                className="numeric leading-none"
                style={{
                  fontSize: "56px",
                  color:
                    stockLevel === "danger"
                      ? "var(--danger)"
                      : "var(--gold)"
                }}
              >
                {risky}
              </span>
              <span className="t-aux text-text-4">种需关注</span>
            </div>
            <div className="t-aux mt-1 text-text-3">
              {lowest.name} 约剩
              <span
                className="numeric mx-1"
                style={{
                  fontSize: "13px",
                  color:
                    stockLevel === "danger"
                      ? "var(--danger)"
                      : "var(--gold)"
                }}
              >
                {lowestDays}
              </span>
              天
            </div>

            <div className="progress-track mt-5">
              <div
                className={classNames(
                  "progress-fill",
                  stockLevel === "danger" ? "danger" : "warn"
                )}
                style={{
                  width: `${Math.max(6, Math.min(100, (lowestDays / 30) * 100))}%`
                }}
              />
            </div>
            <div className="t-aux mt-3 text-text-3">点击查看续方建议</div>
          </>
        ) : (
          <>
            <div className="mt-4 flex items-baseline gap-2">
              <span
                className="font-serif leading-none"
                style={{
                  fontSize: "28px",
                  fontWeight: 300,
                  color: "var(--sage)"
                }}
              >
                库存充足
              </span>
            </div>
            <div className="t-aux mt-1 text-text-3">所有药品 14 天以上</div>

            <div className="progress-track mt-5">
              <div className="progress-fill ok" style={{ width: "100%" }} />
            </div>
            <div className="t-aux mt-3 text-text-3">下次检查 7 天后</div>
          </>
        )}
      </Cell>

      {/* === 3. 连续打卡（基于真实数据） === */}
      <Cell label="连续打卡">
        <div className="mt-4 flex items-baseline gap-2">
          <span
            className="numeric leading-none"
            style={{ fontSize: "56px", color: "var(--accent)" }}
          >
            {streak}
          </span>
          <span className="t-aux text-text-4">天</span>
        </div>
        <div className="t-aux mt-1 text-text-3">
          近 7 天平均依从率 <span className="numeric">{weekAvg}</span>%
        </div>

        {/* 7 天柱状图：用真实数据 */}
        <div
          className="mt-5 flex items-end gap-1"
          style={{ height: "32px" }}
          aria-hidden
        >
          {week.map((v, idx) => (
            <div
              key={idx}
              className="flex-1"
              style={{
                height: `${Math.max(8, v)}%`,
                background: "var(--accent)",
                opacity: 0.25 + (v / 100) * 0.6
              }}
            />
          ))}
        </div>
        <div className="t-aux mt-2 flex justify-between text-text-4">
          <span>7 天前</span>
          <span>今天</span>
        </div>
      </Cell>

      {/* === 4. 智能评分 === */}
      <Cell
        label="智能评分"
        onClick={() => onNavigate("insights")}
        ariaLabel="查看健康洞察"
      >
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span
                className="numeric leading-none"
                style={{ fontSize: "56px", color: "var(--sage)" }}
              >
                {score}
              </span>
              <span className="t-aux text-text-4">/100</span>
            </div>
            <div className="t-aux mt-1 text-text-3">
              {score >= 85
                ? "表现优秀"
                : score >= 70
                ? "良好状态"
                : "仍可改进"}
            </div>
          </div>

          {/* 极简环形进度 */}
          <div
            className="relative shrink-0"
            style={{ width: "52px", height: "52px" }}
            aria-hidden
          >
            <svg
              className="h-full w-full -rotate-90"
              viewBox="0 0 36 36"
            >
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="var(--border)"
                strokeWidth="1.5"
              />
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                stroke="var(--sage)"
                strokeWidth="2"
                strokeDasharray={`${(score / 100) * 97.4} 97.4`}
                style={{ transition: "stroke-dasharray 600ms cubic-bezier(0.22,1,0.36,1)" }}
              />
            </svg>
          </div>
        </div>

        <div className="t-aux mt-5 text-text-3">点击查看洞察</div>
      </Cell>
    </section>
  );
}

/** 单个数据格 */
function Cell({
  label,
  children,
  onClick,
  ariaLabel
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      onClick={onClick}
      aria-label={ariaLabel}
      className={classNames(
        "relative flex flex-col text-left transition-colors",
        onClick ? "hover:bg-bg-2" : ""
      )}
      style={{ padding: "28px" }}
    >
      <div className="flex items-center justify-between">
        <span className="t-micro text-text-3">{label}</span>
        {onClick ? (
          <ArrowUpRight
            size={14}
            strokeWidth={1.5}
            className="text-text-4 transition-colors"
            aria-hidden
          />
        ) : null}
      </div>
      {children}
    </Wrapper>
  );
}
