import { Medication, TimeSlot, TimeSlotKey } from "./types";

// 注意:这个数组是 mutable 的(let),用 applyTipToSlot 修改;
// 直接 import { timeSlots } 在组件里使用是安全的,因为修改后会通过
// page.tsx 的 tipsVersion key 触发重渲染,4 个组件会重新读取最新值。
export let timeSlots: TimeSlot[] = [
  { key: "morning", time: "08:00", label: "早餐后", minutes: 480 },
  { key: "noon",    time: "12:30", label: "午餐后", minutes: 750 },
  { key: "evening", time: "18:30", label: "晚餐后", minutes: 1110 },
  { key: "bedtime", time: "22:00", label: "睡前",   minutes: 1320 }
];

/**
 * 把指定时段的提醒时间调整若干分钟(负数=提前)。
 * 用于"应用建议"功能。
 */
export function applyTipToSlot(slotKey: TimeSlotKey, deltaMinutes: number) {
  timeSlots = timeSlots.map((s) => {
    if (s.key !== slotKey) return s;
    const newMinutes = s.minutes + deltaMinutes;
    const h = Math.floor(newMinutes / 60);
    const m = newMinutes % 60;
    const time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    return { ...s, minutes: newMinutes, time };
  });
}

/**
 * 药品色点严格使用设计系统的色彩变量；
 * 不再出现 #c95b3c / #b88a2f / #6b8259 / #a84526 这种偏离规范的硬编码。
 */
export const defaultMeds: Medication[] = [
  {
    id: 1,
    name: "氨氯地平片",
    genericName: "Amlodipine Besylate",
    type: "降压药",
    dose: "5mg",
    form: "片",
    perDose: 1,
    stock: 27,
    times: ["morning", "noon", "evening"],
    instructions: "每日三次,随餐服用。不可与西柚同服。",
    warnings: "可能引起下肢水肿、头晕。如有不适请咨询医生。",
    doctor: "张建国 主任医师 · 协和医院心内科",
    startDate: "2025-10-12",
    status: "active",
    color: "var(--accent)"
  },
  {
    id: 2,
    name: "二甲双胍缓释片",
    genericName: "Metformin HCl ER",
    type: "降糖药",
    dose: "500mg",
    form: "片",
    perDose: 1,
    stock: 45,
    times: ["morning", "evening"],
    instructions: "随餐或餐后服用,整片吞服,不可压碎。",
    warnings: "可能引起胃肠道不适。严重肝肾功能不全者禁用。",
    doctor: "李明 主治医师 · 协和医院内分泌科",
    startDate: "2024-06-20",
    status: "active",
    color: "var(--gold)"
  },
  {
    id: 3,
    name: "阿托伐他汀钙片",
    genericName: "Atorvastatin Calcium",
    type: "降脂药",
    dose: "20mg",
    form: "片",
    perDose: 1,
    stock: 18,
    times: ["bedtime"],
    instructions: "每晚睡前服用一次,可与食物同服。",
    warnings: "如出现不明原因肌肉疼痛,请立即就医。",
    doctor: "张建国 主任医师 · 协和医院心内科",
    startDate: "2025-10-12",
    status: "active",
    color: "var(--sage)"
  },
  {
    id: 4,
    name: "阿司匹林肠溶片",
    genericName: "Aspirin Enteric",
    type: "抗凝药",
    dose: "100mg",
    form: "片",
    perDose: 1,
    stock: 60,
    times: ["morning"],
    instructions: "每日一次,早餐前空腹服用,整片吞服。",
    warnings: "有胃溃疡或出血倾向者慎用。",
    doctor: "张建国 主任医师 · 协和医院心内科",
    startDate: "2025-10-12",
    status: "active",
    color: "var(--accent-deep)"
  }
];

/** 周依从率 demo 数据（一~日） */
export const weeklyAdherence = [88, 92, 84, 96, 100, 92, 92];

export const foodRisks = [
  {
    title: "西柚 × 氨氯地平",
    level: "中风险",
    copy: "西柚可能影响部分降压药代谢。建议服药前后 2 小时内避免西柚或西柚汁。"
  },
  {
    title: "饮酒 × 二甲双胍",
    level: "高风险",
    copy: "饮酒可能增加乳酸酸中毒风险。慢病长期用药场景下建议主动规避。"
  },
  {
    title: "漏服 × 降压药",
    level: "中风险",
    copy: "连续漏服可能导致血压波动。系统会在延迟 2 小时后进入家属轻提醒。"
  }
];
