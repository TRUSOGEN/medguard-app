"use client";

/**
 * 健康提示滚动条 · 信息条 (NewsTicker)
 *
 * - 横向无限滚动（CSS 动画驱动，性能好）
 * - 8 条精选健康提示循环播放
 * - 鼠标悬浮自动暂停
 * - 标签 + 文字两段式
 *
 * 数据现在是前端常量。未来想接真 API（如天聚数行 API）只需把
 * `TIPS` 改成 useEffect + fetch，组件本身完全不动。
 */

type TipKind = "health" | "community" | "weather" | "reminder";

type Tip = {
  kind: TipKind;
  label: string;
  text: string;
};

const TIPS: Tip[] = [
  {
    kind: "weather",
    label: "今日空气",
    text: "PM2.5 优 · 适合早晚户外散步,建议在阳光柔和时段进行"
  },
  {
    kind: "health",
    label: "健康提示",
    text: "饭后半小时再散步更养胃,血压偏高者可放慢脚步"
  },
  {
    kind: "community",
    label: "社区动态",
    text: "本周六 海淀社区医院 65 岁以上老人免费基础体检,可预约"
  },
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "降压药请用温水送服,避免与西柚汁同服影响代谢"
  },
  {
    kind: "health",
    label: "健康提示",
    text: "每天饮水 1500-1700ml 即可,睡前 2 小时少喝水有助睡眠"
  },
  {
    kind: "weather",
    label: "今日提醒",
    text: "昼夜温差较大,出门记得带件薄外套"
  },
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "二甲双胍随餐服用可减少胃部不适"
  },
  {
    kind: "community",
    label: "便民信息",
    text: "全国老年人优待证可在多家医院、公园、地铁享受免费或半价"
  }
];

const KIND_COLOR: Record<TipKind, string> = {
  health: "var(--sage)",
  community: "var(--accent)",
  weather: "var(--gold)",
  reminder: "var(--accent-deep)"
};

export function NewsTicker() {
  // 复制一份用于无缝循环（CSS 动画从 0% 到 -50%，正好走完原数组一遍）
  const looped = [...TIPS, ...TIPS];

  return (
    <section
      className="news-ticker fade-in relative overflow-hidden"
      style={{
        border: "1px solid var(--border)",
        background: "var(--bg-2)",
        height: "44px"
      }}
      aria-label="健康资讯滚动"
    >
      {/* 左侧标签 */}
      <div
        className="absolute left-0 top-0 z-10 flex h-full items-center"
        style={{
          padding: "0 16px",
          background: "var(--bg-2)",
          borderRight: "1px solid var(--border)"
        }}
      >
        <div className="t-micro flex items-center gap-2 text-text-3">
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "999px",
              background: "var(--accent)",
              animation: "pulse 2s ease-in-out infinite"
            }}
            aria-hidden
          />
          LIVE · 资讯
        </div>
      </div>

      {/* 滚动轨道 */}
      <div
        className="ticker-track flex h-full items-center"
        style={{
          paddingLeft: "120px",
          gap: "48px",
          animation: "ticker-scroll 60s linear infinite",
          willChange: "transform"
        }}
      >
        {looped.map((tip, i) => (
          <div
            key={`${i}-${tip.label}`}
            className="flex shrink-0 items-center gap-3"
          >
            <span
              className="t-micro shrink-0"
              style={{
                color: KIND_COLOR[tip.kind],
                letterSpacing: "0.18em"
              }}
            >
              [{tip.label}]
            </span>
            <span
              className="t-aux shrink-0 text-text-2"
              style={{ fontSize: "13px" }}
            >
              {tip.text}
            </span>
          </div>
        ))}
      </div>

      {/* 右侧渐变遮罩，让文字在边缘有淡出效果 */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-full"
        style={{
          width: "60px",
          background:
            "linear-gradient(to right, transparent, var(--bg-2) 80%)"
        }}
        aria-hidden
      />

      <style jsx>{`
        @keyframes ticker-scroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.4;
          }
        }

        /* 鼠标悬浮暂停 */
        .news-ticker:hover .ticker-track {
          animation-play-state: paused;
        }

        /* 移动端字号略减 */
        @media (max-width: 640px) {
          .ticker-track {
            gap: 32px !important;
            padding-left: 100px !important;
          }
        }
      `}</style>
    </section>
  );
}
