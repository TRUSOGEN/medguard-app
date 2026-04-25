"use client";

import { Check, RotateCcw, Clock, Circle } from "lucide-react";
import { Medication, TimeSlotKey } from "@/lib/types";
import { slotMeds, classNames, getSlotStatus } from "@/lib/utils";
import { timeSlots } from "@/lib/data";

/**
 * 时间线（设计规范 6.5）
 *
 * 四列网格：[时间 88px] [节点 28px] [内容 1fr] [按钮 auto]
 *
 * 状态：
 *   done     时间 text-4 浅 / 节点 sage / 按钮 outline
 *   current  时间 accent / 节点 accent + halo / 按钮 accent 实心
 *   overdue  时间 danger / 节点 danger + halo / 按钮 danger 实心
 *   upcoming 时间 text-1 / 节点 border / 按钮 outline
 */
export function Timeline({
  meds,
  takenSlots,
  onToggleSlot
}: {
  meds: Medication[];
  takenSlots: TimeSlotKey[];
  onToggleSlot: (slot: TimeSlotKey) => void;
}) {
  const active = timeSlots.filter((s) => slotMeds(meds, s.key).length > 0);

  return (
    <section
      className="bg-bg"
      style={{ border: "1px solid var(--border)" }}
      aria-label="今日服药时间线"
    >
      <ul role="list">
        {active.map((slot, idx) => {
          const meds_in = slotMeds(meds, slot.key);
          const done = takenSlots.includes(slot.key);
          const status = getSlotStatus(slot.time, done);

          const timeColor = {
            done:     "var(--text-4)",
            current:  "var(--accent)",
            overdue:  "var(--danger)",
            upcoming: "var(--text-1)"
          }[status];

          const stateLabel = {
            done:     "DONE",
            current:  "NOW",
            overdue:  "LATE",
            upcoming: "SOON"
          }[status];

          return (
            <li
              key={slot.key}
              className="grid items-center gap-5 transition-colors hover:bg-bg-2 max-sm:grid-cols-[80px_1fr] max-sm:gap-3"
              style={{
                gridTemplateColumns: "88px 28px 1fr auto",
                padding: "20px 24px",
                borderBottom:
                  idx === active.length - 1
                    ? "0"
                    : "1px solid var(--border)"
              }}
            >
              {/* 1. 时间列 */}
              <div>
                <div
                  className="numeric leading-none"
                  style={{
                    fontSize: "22px",
                    color: timeColor
                  }}
                >
                  {slot.time}
                </div>
                <div
                  className="t-micro mt-1.5 flex items-center gap-1"
                  style={{ color: timeColor, opacity: status === "upcoming" ? 0.7 : 1 }}
                >
                  {stateLabel}
                </div>
              </div>

              {/* 2. 节点列（移动端隐藏） */}
              <div
                className="flex items-center justify-center max-sm:hidden"
                aria-hidden
              >
                <span className={`tl-dot ${status}`} />
              </div>

              {/* 3. 内容列 */}
              <div className="min-w-0 max-sm:col-span-1">
                <div className="flex items-center gap-2">
                  <span
                    className="t-body"
                    style={{
                      color:
                        status === "done"
                          ? "var(--text-3)"
                          : "var(--text-1)",
                      fontSize: "15px"
                    }}
                  >
                    {slot.label}
                  </span>
                  <span className="t-aux text-text-4">
                    · {meds_in.length} 种
                  </span>
                </div>

                <div
                  className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1"
                  style={{ fontSize: "13px" }}
                >
                  {meds_in.map((med) => (
                    <span
                      key={med.id}
                      className="flex items-center gap-1.5"
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "999px",
                          background: done ? "var(--text-4)" : med.color
                        }}
                        aria-hidden
                      />
                      <span
                        className={classNames(
                          done ? "line-through" : ""
                        )}
                        style={{
                          color: done
                            ? "var(--text-4)"
                            : "var(--text-2)"
                        }}
                      >
                        {med.name}
                      </span>
                      <span className="text-text-4 t-aux">
                        {med.dose}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* 4. 按钮列 */}
              <div className="max-sm:col-span-2 max-sm:flex max-sm:justify-end">
                <SlotButton
                  status={status}
                  onClick={() => onToggleSlot(slot.key)}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SlotButton({
  status,
  onClick
}: {
  status: "done" | "current" | "upcoming" | "overdue";
  onClick: () => void;
}) {
  if (status === "done") {
    return (
      <button onClick={onClick} className="btn btn-outline">
        <RotateCcw size={12} strokeWidth={1.5} />
        撤销
      </button>
    );
  }

  if (status === "current") {
    return (
      <button
        onClick={onClick}
        className="btn"
        style={{
          background: "var(--accent-deep)",
          color: "#fff",
          border: "1px solid var(--accent-deep)",
          padding: "12px 18px",
          fontSize: "13px",
          fontWeight: 400,
          minHeight: "44px"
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
        <Check size={13} strokeWidth={2} />
        立即打卡
      </button>
    );
  }

  if (status === "overdue") {
    return (
      <button
        onClick={onClick}
        className="btn"
        style={{
          background: "var(--danger)",
          color: "#fff",
          border: "1px solid var(--danger)",
          padding: "12px 18px",
          fontSize: "13px",
          fontWeight: 400,
          minHeight: "44px"
        }}
      >
        <Clock size={12} strokeWidth={1.5} />
        补打卡
      </button>
    );
  }

  return (
    <button onClick={onClick} className="btn btn-outline">
      <Circle size={12} strokeWidth={1.5} />
      提前打卡
    </button>
  );
}
