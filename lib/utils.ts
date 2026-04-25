import { Medication, TimeSlotKey } from "./types";
import { timeSlots } from "./data";

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

/** 给定 N 天前的 yyyy-mm-dd key */
export function getDayKey(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

/** 当前时段需要服用的活动药品 */
export function slotMeds(meds: Medication[], slot: TimeSlotKey) {
  return meds.filter((m) => m.status === "active" && m.times.includes(slot));
}

/** 今天有用药任务的时段 */
export function getActiveSlots(meds: Medication[]) {
  return timeSlots.filter((s) => slotMeds(meds, s.key).length > 0);
}

/** 根据库存与每日消耗估算可用天数 */
export function daysLeft(med: Medication) {
  const dailyUse = Math.max(1, med.times.length * med.perDose);
  return Math.floor(med.stock / dailyUse);
}

export function getLowestStockMed(meds: Medication[]) {
  return [...meds]
    .filter((m) => m.status === "active")
    .sort((a, b) => daysLeft(a) - daysLeft(b))[0];
}

export function estimateEmptyDate(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

/** 多 className 拼接 */
export function classNames(
  ...items: Array<string | false | null | undefined>
) {
  return items.filter(Boolean).join(" ");
}

/**
 * 智能评分：按完成率给分，每个高风险扣 3 分。
 * 返回 0-100 闭区间整数。
 */
export function adherenceScore(
  totalSlots: number,
  takenSlots: number,
  riskyCount: number
) {
  if (totalSlots === 0) return 100;
  const base = Math.round((takenSlots / totalSlots) * 100);
  return Math.max(0, Math.min(100, base - riskyCount * 3));
}

/**
 * 时段状态：
 *   done     已完成（已打卡）
 *   overdue  延迟超过 15 分钟仍未打卡
 *   current  当前时段（前后 15 分钟）
 *   upcoming 未来时段
 */
export function getSlotStatus(
  hhmm: string,
  done: boolean
): "done" | "current" | "upcoming" | "overdue" {
  if (done) return "done";
  const [h, m] = hhmm.split(":").map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  const diffMin = (target.getTime() - now.getTime()) / 60000;
  if (diffMin < -15) return "overdue";
  if (diffMin <= 15) return "current";
  return "upcoming";
}

/** 给定时间到现在/未来的相对分钟数（正为未来,负为过去） */
export function minsUntil(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 60000);
}

/**
 * 基于 takenMap 计算连续打卡天数（向后回溯）。
 * 一个"打卡完成日"定义为：当天所有活动时段都已打卡。
 */
export function computeStreak(
  meds: Medication[],
  takenMap: Record<string, TimeSlotKey[]>
) {
  const totalSlots = getActiveSlots(meds).length;
  if (totalSlots === 0) return 0;

  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const key = getDayKey(-i);
    const taken = takenMap[key] ?? [];
    // 今天允许"未完成但还在进行中"的情况：仅当今天还没结束时允许跳过
    if (i === 0) {
      // 今天若已经完成则计入
      if (taken.length >= totalSlots) {
        streak++;
        continue;
      }
      // 今天未全部完成,但不打断 streak 的计算（从昨天开始算）
      continue;
    }
    if (taken.length >= totalSlots) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * 近 7 天每日依从率（百分比, 0-100）。
 * 返回数组顺序：[6天前, 5天前, ..., 今天]
 */
export function recentDailyAdherence(
  meds: Medication[],
  takenMap: Record<string, TimeSlotKey[]>,
  days = 7
): number[] {
  const total = getActiveSlots(meds).length;
  if (total === 0) return new Array(days).fill(0);
  const out: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = getDayKey(-i);
    const taken = (takenMap[key] ?? []).length;
    out.push(Math.min(100, Math.round((taken / total) * 100)));
  }
  return out;
}
