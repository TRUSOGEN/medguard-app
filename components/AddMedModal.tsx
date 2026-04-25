"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { Medication, TimeSlotKey } from "@/lib/types";
import { timeSlots } from "@/lib/data";
import { classNames } from "@/lib/utils";

const SLOT_LABEL: Record<string, string> = {
  morning: "早",
  noon:    "午",
  evening: "晚",
  bedtime: "夜"
};

const COLOR_OPTIONS = [
  { value: "var(--accent)",      label: "赤陶" },
  { value: "var(--accent-deep)", label: "深陶" },
  { value: "var(--gold)",        label: "金" },
  { value: "var(--sage)",        label: "艾草" }
];

/**
 * 添加药品的真实表单。
 * 必填：药名、剂量、每次几片、至少一个服用时段、库存
 * 选填：通用名、医生备注、色点
 */
export function AddMedModal({
  onClose,
  onConfirm,
  todayKey
}: {
  onClose: () => void;
  onConfirm: (med: Omit<Medication, "id">) => void;
  todayKey: string;
}) {
  const [name, setName] = useState("");
  const [genericName, setGenericName] = useState("");
  const [type, setType] = useState("");
  const [dose, setDose] = useState("");
  const [perDose, setPerDose] = useState(1);
  const [stock, setStock] = useState(30);
  const [times, setTimes] = useState<TimeSlotKey[]>([]);
  const [color, setColor] = useState(COLOR_OPTIONS[0].value);
  const [errors, setErrors] = useState<string[]>([]);

  const toggleSlot = (slot: TimeSlotKey) => {
    setTimes((old) =>
      old.includes(slot) ? old.filter((s) => s !== slot) : [...old, slot]
    );
  };

  const handleSubmit = () => {
    const errs: string[] = [];
    if (!name.trim()) errs.push("请填写药名");
    if (!dose.trim()) errs.push("请填写剂量（如 5mg）");
    if (perDose < 1) errs.push("每次服用数量至少 1");
    if (times.length === 0) errs.push("请至少选择一个服用时段");
    if (stock < 0) errs.push("库存不能小于 0");

    if (errs.length > 0) {
      setErrors(errs);
      return;
    }

    onConfirm({
      name: name.trim(),
      genericName: genericName.trim() || name.trim(),
      type: type.trim() || "其他",
      dose: dose.trim(),
      form: "片",
      perDose,
      stock,
      times,
      instructions: "",
      warnings: "",
      doctor: "",
      startDate: todayKey,
      status: "active",
      color
    });
  };

  return (
    <Modal
      title="添加药品"
      subtitle="填好以下信息,系统会按时段自动加入今日时间线"
      onClose={onClose}
      maxWidth={560}
    >
      <div className="flex flex-col gap-5">
        {/* 药名 + 通用名 */}
        <Field label="药名" required>
          <Input
            value={name}
            onChange={setName}
            placeholder="例如：氨氯地平片"
          />
        </Field>

        <Field label="通用名（选填）">
          <Input
            value={genericName}
            onChange={setGenericName}
            placeholder="例如：Amlodipine"
          />
        </Field>

        {/* 类型 + 剂量 + 每次 */}
        <div className="grid gap-4 grid-cols-3 max-sm:grid-cols-1">
          <Field label="分类">
            <Input
              value={type}
              onChange={setType}
              placeholder="降压药"
            />
          </Field>
          <Field label="剂量" required>
            <Input
              value={dose}
              onChange={setDose}
              placeholder="5mg"
            />
          </Field>
          <Field label="每次几片" required>
            <NumberInput value={perDose} onChange={setPerDose} min={1} />
          </Field>
        </div>

        {/* 服用时段 */}
        <Field label="服用时段" required>
          <div className="flex gap-2">
            {timeSlots.map((slot) => {
              const on = times.includes(slot.key);
              return (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => toggleSlot(slot.key)}
                  className="flex flex-col items-center justify-center transition-colors"
                  style={{
                    width: "64px",
                    minHeight: "56px",
                    padding: "10px 0",
                    background: on ? "var(--text-1)" : "transparent",
                    color: on ? "var(--bg)" : "var(--text-3)",
                    border: on
                      ? "1px solid var(--text-1)"
                      : "1px solid var(--border)"
                  }}
                  aria-pressed={on}
                >
                  <span style={{ fontSize: "13px" }}>
                    {SLOT_LABEL[slot.key]}
                  </span>
                  <span
                    className="t-micro mt-1"
                    style={{
                      color: on ? "rgba(255,255,255,0.6)" : "var(--text-4)"
                    }}
                  >
                    {slot.time}
                  </span>
                </button>
              );
            })}
          </div>
        </Field>

        {/* 库存 + 色点 */}
        <div className="grid gap-4 grid-cols-2 max-sm:grid-cols-1">
          <Field label="当前库存（片）" required>
            <NumberInput value={stock} onChange={setStock} min={0} />
          </Field>
          <Field label="色点">
            <div className="flex gap-2 items-center" style={{ height: "40px" }}>
              {COLOR_OPTIONS.map((opt) => {
                const isSelected = color === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setColor(opt.value)}
                    aria-label={opt.label}
                    aria-pressed={isSelected}
                    className="flex items-center justify-center transition-colors"
                    style={{
                      width: "32px",
                      height: "32px",
                      background: opt.value,
                      border: isSelected
                        ? "2px solid var(--text-1)"
                        : "2px solid transparent",
                      outlineOffset: "2px"
                    }}
                  />
                );
              })}
            </div>
          </Field>
        </div>

        {/* 错误提示 */}
        {errors.length > 0 ? (
          <div
            style={{
              padding: "12px 14px",
              border: "1px solid var(--danger)",
              background: "var(--danger-bg)",
              color: "var(--danger)"
            }}
            className="t-aux"
          >
            {errors.map((e) => (
              <div key={e}>· {e}</div>
            ))}
          </div>
        ) : null}

        {/* 操作 */}
        <div className="flex gap-3" style={{ marginTop: "8px" }}>
          <button
            onClick={onClose}
            className="btn btn-outline flex-1"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="btn btn-primary flex-1"
          >
            添加
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* === 子组件 === */

function Field({
  label,
  required,
  children
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="t-micro text-text-3" style={{ marginBottom: "8px" }}>
        {label}
        {required ? (
          <span style={{ color: "var(--accent)", marginLeft: "4px" }}>*</span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="t-body w-full transition-colors"
      style={{
        background: "transparent",
        border: "1px solid var(--border)",
        padding: "10px 12px",
        color: "var(--text-1)",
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
  );
}

function NumberInput({
  value,
  onChange,
  min = 0
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
}) {
  return (
    <input
      type="number"
      value={value}
      min={min}
      onChange={(e) => {
        const n = parseInt(e.target.value, 10);
        onChange(Number.isNaN(n) ? min : n);
      }}
      className={classNames("numeric w-full transition-colors")}
      style={{
        background: "transparent",
        border: "1px solid var(--border)",
        padding: "10px 12px",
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
  );
}
