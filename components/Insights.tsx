"use client";

import { foodRisks, weeklyAdherence } from "@/lib/data";
import { Activity, Brain, Utensils, Volume2, VolumeX, ArrowUpRight, Check } from "lucide-react";
import { classNames } from "@/lib/utils";

const WEEK_LABELS = ["一", "二", "三", "四", "五", "六", "日"];

/**
 * 健康洞察（设计规范综合）
 *
 * 结构（自上而下密度递增）：
 *   1. 顶部双列：周依从率柱图 / Coaching 黑卡（唯一允许的黑色特殊卡）
 *   2. 食物相互作用 3 等分（用 split-grid）
 *   3. 提醒声音设置条
 *
 * 颜色克制：sage 表示稳定 / gold 表示中等 / danger 表示高风险
 */
export function Insights({
  onToast,
  onApplyNoonTip,
  noonTipApplied = false,
  soundOn = true,
  onToggleSound
}: {
  onToast: (title: string, text: string, type?: "success" | "info") => void;
  onApplyNoonTip?: () => void;
  noonTipApplied?: boolean;
  soundOn?: boolean;
  onToggleSound?: () => void;
}) {
  const avg = Math.round(
    weeklyAdherence.reduce((a, b) => a + b, 0) / weeklyAdherence.length
  );

  // 风险分级颜色
  const riskColor = (level: string) => {
    if (level.includes("高")) return "var(--danger)";
    if (level.includes("中")) return "var(--gold)";
    return "var(--sage)";
  };

  return (
    <section className="fade-in flex flex-col gap-6">
      {/* === 顶部：周依从率 + Coaching === */}
      <div
        className="grid gap-px max-lg:grid-cols-1"
        style={{
          gridTemplateColumns: "1.3fr 1fr",
          background: "var(--border)",
          border: "1px solid var(--border)"
        }}
      >
        {/* 周依从率 */}
        <div className="bg-bg" style={{ padding: "32px" }}>
          <div className="t-micro flex items-center gap-2 text-text-3">
            <Activity size={11} strokeWidth={1.5} />
            WEEKLY ADHERENCE
          </div>
          <h2
            className="font-serif text-text-1"
            style={{
              fontSize: "28px",
              fontWeight: 300,
              marginTop: "8px",
              lineHeight: 1.25
            }}
          >
            这周整体
            <span style={{ color: "var(--sage)" }}> 稳定</span>
            ,中午时段容易被打断
          </h2>

          {/* 平均依从率 */}
          <div className="mt-5 flex items-baseline gap-3">
            <span
              className="numeric leading-none"
              style={{ fontSize: "56px", color: "var(--sage)" }}
            >
              {avg}
              <span className="t-aux text-text-4" style={{ marginLeft: "4px" }}>
                %
              </span>
            </span>
            <div className="t-aux pb-2 text-text-3">平均依从率</div>
          </div>

          {/* 柱状图 */}
          <div
            className="mt-6 flex items-end gap-2"
            style={{
              height: "160px",
              borderBottom: "1px solid var(--border)",
              paddingBottom: "8px"
            }}
            role="img"
            aria-label={`本周每日依从率：${weeklyAdherence
              .map((v, i) => `周${WEEK_LABELS[i]} ${v}%`)
              .join("、")}`}
          >
            {weeklyAdherence.map((v, idx) => (
              <div
                key={idx}
                className="group flex flex-1 flex-col items-center"
                style={{ height: "100%", justifyContent: "flex-end", gap: "8px" }}
              >
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    className="w-full transition-all"
                    style={{
                      height: `${v}%`,
                      background: "var(--sage)",
                      opacity: 0.4 + (v / 100) * 0.6
                    }}
                  />
                </div>
                <span className="t-micro text-text-3" style={{ fontSize: "10px" }}>
                  {WEEK_LABELS[idx]}
                </span>
                <span className="numeric text-text-4" style={{ fontSize: "10px" }}>
                  {v}
                </span>
              </div>
            ))}
          </div>

          <p className="t-aux mt-4 text-text-3">
            系统基于打卡时段、库存变化和风险提醒生成,不替代医生意见。
          </p>
        </div>

        {/* Coaching 黑卡 */}
        <div
          className="relative"
          style={{
            background: "var(--text-1)",
            color: "#fff",
            padding: "28px"
          }}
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
            <Brain size={11} strokeWidth={1.5} />
            COACHING MODE
          </div>
          <h2
            className="font-serif"
            style={{
              fontSize: "22px",
              fontWeight: 300,
              marginTop: "12px",
              lineHeight: 1.3
            }}
          >
            微型健康教练
          </h2>
          <p
            className="t-body"
            style={{ color: "rgba(255,255,255,0.65)", marginTop: "12px" }}
          >
            每天只给一个建议,避免把慢病管理变成压力源。
          </p>

          {/* Tip 块 */}
          <div
            style={{
              marginTop: "20px",
              padding: "16px",
              borderLeft: "2px solid var(--gold)",
              background: "rgba(255,255,255,0.05)",
              color: "rgba(255,255,255,0.85)"
            }}
          >
            <div
              className="t-micro"
              style={{ color: "var(--gold)", marginBottom: "6px" }}
            >
              TODAY&rsquo;S TIP
            </div>
            <div className="t-body">
              把午餐后用药提醒提前{" "}
              <span
                className="numeric"
                style={{ color: "var(--gold)", fontSize: "16px" }}
              >
                8
              </span>{" "}
              分钟。
            </div>
          </div>

          <button
            onClick={() => {
              if (noonTipApplied) return;
              if (onApplyNoonTip) onApplyNoonTip();
              else onToast("提醒已优化", "午餐后提醒已提前 8 分钟。");
            }}
            disabled={noonTipApplied}
            className="mt-5 flex w-full items-center justify-between transition-colors"
            style={{
              background: noonTipApplied
                ? "rgba(255,255,255,0.08)"
                : "var(--accent)",
              color: noonTipApplied ? "rgba(255,255,255,0.5)" : "#fff",
              padding: "14px 16px",
              fontSize: "13px",
              fontWeight: 400,
              border: noonTipApplied
                ? "1px solid rgba(255,255,255,0.1)"
                : "1px solid var(--accent)",
              cursor: noonTipApplied ? "default" : "pointer"
            }}
            onMouseEnter={(e) => {
              if (noonTipApplied) return;
              const t = e.currentTarget as HTMLButtonElement;
              t.style.background = "var(--accent-deep)";
              t.style.borderColor = "var(--accent-deep)";
            }}
            onMouseLeave={(e) => {
              if (noonTipApplied) return;
              const t = e.currentTarget as HTMLButtonElement;
              t.style.background = "var(--accent)";
              t.style.borderColor = "var(--accent)";
            }}
          >
            <span>{noonTipApplied ? "已采纳 · 提醒已提前到 12:22" : "应用这条建议"}</span>
            {noonTipApplied ? (
              <Check size={12} strokeWidth={2} />
            ) : (
              <ArrowUpRight size={12} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* === 食物相互作用 === */}
      <div>
        <div className="section-head">
          <div>
            <div className="t-micro text-text-3">FOOD × MEDICATION</div>
            <h2
              className="font-serif text-text-1"
              style={{
                fontSize: "22px",
                fontWeight: 300,
                marginTop: "8px",
                lineHeight: 1.25
              }}
            >
              食物相互作用
            </h2>
          </div>
          <div className="t-aux text-text-3 max-sm:hidden">
            常见慢病用药 · 共 {foodRisks.length} 条
          </div>
        </div>

        <div className="split-grid grid-cols-3 max-lg:grid-cols-1">
          {foodRisks.map((risk) => {
            const color = riskColor(risk.level);
            return (
              <article
                key={risk.title}
                className="relative bg-bg transition-colors hover:bg-bg-2"
                style={{ padding: "24px" }}
              >
                <div
                  className="absolute inset-x-0 top-0"
                  style={{ height: "3px", background: color }}
                  aria-hidden
                />
                <div
                  className="t-micro flex items-center gap-2"
                  style={{ color }}
                >
                  <Utensils size={11} strokeWidth={1.5} />
                  {risk.level.toUpperCase()}
                </div>
                <h3
                  className="font-serif text-text-1"
                  style={{
                    fontSize: "18px",
                    fontWeight: 300,
                    marginTop: "12px",
                    lineHeight: 1.3
                  }}
                >
                  {risk.title}
                </h3>
                <p className="t-body mt-2 text-text-2">{risk.copy}</p>
              </article>
            );
          })}
        </div>
      </div>

      {/* === 提醒声音 === */}
      <div
        className="flex flex-wrap items-center justify-between gap-6 bg-bg max-sm:flex-col max-sm:items-start"
        style={{ border: "1px solid var(--border)", padding: "28px" }}
      >
        <div className="min-w-0 flex-1">
          <div className="t-micro flex items-center gap-2 text-text-3">
            <Volume2 size={11} strokeWidth={1.5} />
            AUDIO REMINDER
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
            提醒声音可以做成
            <span style={{ color: "var(--accent)", fontStyle: "italic" }}>
              {" "}
              低打扰{" "}
            </span>
            模式
          </h3>
          <p className="t-aux mt-1 text-text-3">
            适合老人夜间、公共场景和家庭共住场景。
          </p>
        </div>
        <button
          onClick={() => {
            if (onToggleSound) {
              onToggleSound();
              onToast(
                soundOn ? "已切换为静音" : "已开启提示音",
                soundOn ? "提醒不再发声。" : "已恢复柔和提示音。",
                "info"
              );
            } else {
              onToast("声音模式已切换", "已切换为低打扰柔和提示音。");
            }
          }}
          className="btn btn-primary max-sm:w-full"
        >
          {soundOn ? (
            <>
              <Volume2 size={12} strokeWidth={1.5} />
              切换为静音
            </>
          ) : (
            <>
              <VolumeX size={12} strokeWidth={1.5} />
              开启提示音
            </>
          )}
        </button>
      </div>
    </section>
  );
}
