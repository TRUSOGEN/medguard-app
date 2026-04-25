export type PageKey = "home" | "myMeds" | "more" | "meds" | "followup" | "family" | "insights";

export type TimeSlotKey = "morning" | "noon" | "evening" | "bedtime";

export type MedicationStatus = "active" | "paused" | "stopped";

export type Medication = {
  id: number;
  name: string;
  genericName: string;
  type: string;
  dose: string;
  form: string;
  perDose: number;
  stock: number;
  times: TimeSlotKey[];
  instructions: string;
  warnings: string;
  doctor: string;
  startDate: string;
  status: MedicationStatus;
  /** 必须使用 CSS 变量名（如 var(--accent)），不允许硬编码 hex */
  color: string;
};

export type TimeSlot = {
  key: TimeSlotKey;
  time: string;
  label: string;
  minutes: number;
};

export type ToastType = "success" | "warn" | "info";

export type ToastState = {
  visible: boolean;
  type: ToastType;
  title: string;
  text: string;
};