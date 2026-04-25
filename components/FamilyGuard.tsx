"use client";

import { Shield, UserPlus, Check } from "lucide-react";
import { useState } from "react";
import { classNames } from "@/lib/utils";

const RULE_LABELS = [
  "漏服 2 小时后通知家人",
  "每周同步健康摘要",
  "库存不足时通知家人",
  "异常血压自动推送"
];

const STEPS = [
  {
    num: "01",
    title: "准时服药",
    copy: "仅记录,不打扰。家人看到绿色进度。",
    level: "ok" as const
  },
  {
    num: "02",
    title: "延迟 30 分钟",
    copy: "本机温柔提醒。家人无感知。",
    level: "warn" as const
  },
  {
    num: "03",
    title: "延迟 2 小时",
    copy: "系统发送轻量提醒给授权家人。",
    level: "accent" as const
  },
  {
    num: "04",
    title: "连续漏服",
    copy: "家人收到风险提示,可协助联系医生。",
    level: "danger" as const
  }
];

const MESSAGES = [
  {
    color: "var(--sage)",
    abbr: "女",
    name: "大女儿",
    time: "今天 08:12",
    msg: "妈,看到您按时吃了早餐的药,我就放心了。今晚炖了您爱吃的鸡汤。"
  },
  {
    color: "var(--gold)",
    abbr: "儿",
    name: "小儿子",
    time: "昨天 21:30",
    msg: "我这周出差回来就去看您。记得睡前那颗药别忘。"
  }
];

export function FamilyGuard({
  onToast,
  onOpenInvite
}: {
  onToast: (title: string, text: string) => void;
  onOpenInvite?: () => void;
}) {
  const [rules, setRules] = useState([true, true, true, false]);

  const toggleRule = (idx: number) => {
    const next = [...rules];
    next[idx] = !next[idx];
    setRules(next);
    onToast(
      "规则已更新",
      `${RULE_LABELS[idx]}:${next[idx] ? "开启" : "关闭"}`
    );
  };

  return (
    <section className="fade-in flex flex-col gap-6">
      {/* === 三栏 === */}
      <div className="split-grid grid-cols-3 max-lg:grid-cols-1">
        {/* 已授权亲属 */}
        <Panel label="TRUSTED FAMILY" title="已授权亲属">
          <div
            className="mt-5 flex flex-wrap items-start"
            style={{ gap: "20px" }}
          >
            {[
              { abbr: "女", name: "大女儿", status: "在线", color: "var(--sage)" },
              {
                abbr: "儿",
                name: "小儿子",
                status: "3 小时前",
                color: "var(--gold)"
              }
            ].map((p) => (
              <div key={p.name} className="text-center">
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center font-serif text-bg"
                  style={{ background: p.color, fontSize: "16px" }}
                  aria-hidden
                >
                  {p.abbr}
                </div>
                <div className="t-body mt-2 text-text-1">{p.name}</div>
                <div className="t-aux text-text-3">{p.status}</div>
              </div>
            ))}

            <button
              onClick={() => {
                if (onOpenInvite) onOpenInvite();
                else onToast("邀请链接已生成", "可发送给亲属加入守护。");
              }}
              className="group text-center"
              aria-label="邀请新家人"
            >
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center text-text-3 transition-colors group-hover:text-text-1"
                style={{ border: "1px dashed var(--border)" }}
              >
                <UserPlus size={16} strokeWidth={1.5} />
              </div>
              <div className="t-body mt-2 text-text-3">邀请</div>
            </button>
          </div>
        </Panel>

        {/* 通知规则 */}
        <Panel label="NOTIFICATION RULES" title="通知规则">
          <ul className="mt-4">
            {RULE_LABELS.map((label, idx) => (
              <li
                key={label}
                className="flex items-center justify-between"
                style={{
                  padding: "12px 0",
                  borderBottom:
                    idx < RULE_LABELS.length - 1
                      ? "1px solid var(--border)"
                      : "0"
                }}
              >
                <span className="t-body text-text-2">{label}</span>
                <Switch
                  on={rules[idx]}
                  onClick={() => toggleRule(idx)}
                  label={label}
                />
              </li>
            ))}
          </ul>
        </Panel>

        {/* 隐私范围 */}
        <Panel label="PRIVACY SCOPE" title="隐私范围">
          <p className="t-body mt-4 text-text-2">
            家人只能看到用药完成情况、库存状态和健康摘要,无法看到具体病情、处方内容与医生沟通记录。
          </p>
          <div
            className="mt-5 inline-flex items-center gap-2 tag tag-sage"
          >
            <Shield size={12} strokeWidth={1.5} />
            温柔共管 · 不越界
          </div>
        </Panel>
      </div>

      {/* === 分级提醒阶梯 === */}
      <div className="bg-bg" style={{ border: "1px solid var(--border)", padding: "32px" }}>
        <div className="t-micro text-text-3">ESCALATION LADDER</div>
        <h2
          className="font-serif text-text-1"
          style={{
            fontSize: "28px",
            fontWeight: 300,
            marginTop: "8px",
            lineHeight: 1.25
          }}
        >
          漏服风险 · <span style={{ color: "var(--accent)" }}>分级提醒</span>
        </h2>
        <p className="t-body mt-2 text-text-2">
          准时吃药时,家人只看到绿色进度;只有风险升级,通知才会一步步传递。
        </p>

        <div className="mt-6 split-grid grid-cols-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
          {STEPS.map((step) => (
            <StepCard key={step.num} step={step} />
          ))}
        </div>
      </div>

      {/* === 家人留言 === */}
      <div className="split-grid grid-cols-2 max-lg:grid-cols-1">
        {MESSAGES.map((m) => (
          <article key={m.name} className="bg-bg" style={{ padding: "24px" }}>
            <div className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 items-center justify-center font-serif text-bg"
                style={{ background: m.color, fontSize: "14px" }}
                aria-hidden
              >
                {m.abbr}
              </div>
              <div>
                <div className="t-body text-text-1">{m.name}</div>
                <div className="t-aux text-text-3">{m.time}</div>
              </div>
            </div>
            <p
              className="font-serif"
              style={{
                marginTop: "16px",
                paddingLeft: "16px",
                borderLeft: "2px solid var(--border)",
                fontSize: "14px",
                fontWeight: 300,
                fontStyle: "italic",
                lineHeight: 1.7,
                color: "var(--text-2)"
              }}
            >
              &ldquo;{m.msg}&rdquo;
            </p>
          </article>
        ))}
      </div>

      {/* === 快捷操作 === */}
      <div
        className="flex flex-wrap gap-3 bg-bg max-sm:flex-col"
        style={{ border: "1px solid var(--border)", padding: "20px" }}
      >
        <button
          onClick={() =>
            onToast("消息已发送", "已将今日用药状态同步给家人。")
          }
          className="btn btn-outline flex-1 max-sm:w-full"
        >
          <Check size={14} strokeWidth={1.5} />
          同步今日进度给家人
        </button>
        <button
          onClick={() => onToast("设置已保存", "家属守护模式已启用。")}
          className="btn btn-primary flex-1 max-sm:w-full"
        >
          启用守护模式
        </button>
      </div>
    </section>
  );
}

function Panel({
  label,
  title,
  children
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-bg" style={{ padding: "28px" }}>
      <div className="t-micro text-text-3">{label}</div>
      <div
        className="font-serif text-text-1"
        style={{
          fontSize: "18px",
          fontWeight: 300,
          marginTop: "8px",
          lineHeight: 1.25
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function Switch({
  on,
  onClick,
  label
}: {
  on: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="relative transition-colors"
      style={{
        width: "36px",
        height: "20px",
        borderRadius: "999px",
        background: on ? "var(--accent)" : "var(--border-strong)"
      }}
    >
      <span
        className="absolute top-0.5 transition-all"
        style={{
          left: on ? "18px" : "2px",
          width: "16px",
          height: "16px",
          borderRadius: "999px",
          background: "#fff"
        }}
        aria-hidden
      />
    </button>
  );
}

function StepCard({
  step
}: {
  step: {
    num: string;
    title: string;
    copy: string;
    level: "ok" | "warn" | "accent" | "danger";
  };
}) {
  const isDanger = step.level === "danger";

  const colorMap = {
    ok:     "var(--sage)",
    warn:   "var(--gold)",
    accent: "var(--accent)",
    danger: "var(--danger)"
  };
  const dotColor = colorMap[step.level];

  return (
    <div
      className={classNames(
        "relative bg-bg transition-colors hover:bg-bg-2"
      )}
      style={{ padding: "20px" }}
    >
      {/* 顶部 3px 色条 */}
      <div
        className="absolute inset-x-0 top-0"
        style={{ height: "3px", background: dotColor }}
        aria-hidden
      />
      <div className="flex items-baseline gap-2">
        <span
          className="numeric leading-none"
          style={{ fontSize: "28px", color: "var(--text-4)" }}
        >
          {step.num}
        </span>
        {isDanger ? (
          <span className="tag tag-danger">高</span>
        ) : null}
      </div>
      <div
        className="font-serif mt-3"
        style={{
          fontSize: "16px",
          fontWeight: 300,
          color: "var(--text-1)",
          lineHeight: 1.3
        }}
      >
        {step.title}
      </div>
      <div className="t-aux mt-1.5 text-text-3" style={{ lineHeight: 1.6 }}>
        {step.copy}
      </div>
    </div>
  );
}