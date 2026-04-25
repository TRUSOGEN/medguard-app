"use client";

/**
 * 健康提示滚动条 · 信息条 (NewsTicker)
 *
 * - 横向无限滚动（CSS 动画驱动，性能好）
 * - 26 条精选健康提示循环播放（基于真实公开资料整理）
 * - 鼠标悬浮自动暂停
 * - 标签 + 文字两段式
 *
 * 数据现在是前端常量,基于以下公开来源整理:
 * - 北京市卫生健康委员会 老年人养生科普
 * - 《中国高血压防治指南 2024 修订版》
 * - 福建医科大学孟超肝胆医院 谷雨养生提醒
 * - 常识性健康科普
 *
 * 未来想接真 API 只需把 TIPS 改成 useEffect + fetch。
 */

type TipKind =
  | "health"     // 健康提示
  | "community"  // 社区动态
  | "weather"    // 今日天气
  | "reminder"   // 用药小贴士
  | "season"     // 节气养生
  | "diet"       // 饮食建议
  | "exercise";  // 运动建议

type Tip = {
  kind: TipKind;
  label: string;
  text: string;
};

const TIPS: Tip[] = [
  // === 节气类(当下时节相关) ===
  {
    kind: "season",
    label: "节气提醒",
    text: "谷雨时节湿气重 · 关节怕冷者注意保暖,室内勤通风"
  },
  {
    kind: "season",
    label: "节气提醒",
    text: "气温超过 15°C 不必再春捂,过捂易内生火气、口干咽痛"
  },
  {
    kind: "season",
    label: "节气养生",
    text: "暮春养肝 · 戒急戒怒、心境舒畅,可听音乐、太极、踏青"
  },
  {
    kind: "season",
    label: "时令提醒",
    text: "雨季来了不要赤脚踩湿地,关节炎、风湿病人尤其注意"
  },

  // === 天气与户外 ===
  {
    kind: "weather",
    label: "今日空气",
    text: "PM2.5 良 · 适合早晚户外散步,建议在阳光柔和时段进行"
  },
  {
    kind: "weather",
    label: "今日提醒",
    text: "昼夜温差较大,出门记得带件薄外套"
  },
  {
    kind: "weather",
    label: "花粉预警",
    text: "暮春花粉偏多,过敏体质外出可戴口罩,回家先洗手洗脸"
  },
  {
    kind: "weather",
    label: "紫外线提示",
    text: "上午 10 点至下午 4 点紫外线较强,户外戴帽或撑伞"
  },

  // === 用药小贴士(基于权威指南) ===
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "降压药请用温水送服,避免与西柚汁同服影响代谢"
  },
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "二甲双胍随餐服用可减少胃部不适"
  },
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "长效降压药建议晨起服用,稳定 24 小时血压"
  },
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "漏服降压药不要双倍补服,下次按原量服用即可"
  },
  {
    kind: "reminder",
    label: "用药小贴士",
    text: "阿司匹林肠溶片应空腹服用,饭后服会减弱效果"
  },

  // === 健康常识 ===
  {
    kind: "health",
    label: "健康提示",
    text: "饭后半小时再散步更养胃,血压偏高者可放慢脚步"
  },
  {
    kind: "health",
    label: "健康提示",
    text: "每天饮水 1500-1700ml 即可,睡前 2 小时少喝水有助睡眠"
  },
  {
    kind: "health",
    label: "健康提示",
    text: "65 岁以上 血压控制在 140/90 mmHg 以下较为理想"
  },
  {
    kind: "health",
    label: "健康提示",
    text: "晨起测血压前先静坐 5 分钟,数值更准确"
  },
  {
    kind: "health",
    label: "睡眠提示",
    text: "晚上 10-11 点入眠最养肝,晨起 6-7 点为宜"
  },

  // === 饮食 ===
  {
    kind: "diet",
    label: "饮食建议",
    text: "暮春多食山药、薏米、赤小豆,健脾祛湿"
  },
  {
    kind: "diet",
    label: "饮食建议",
    text: "高血压患者每日盐摄入控制在 5g 以内,约一啤酒瓶盖"
  },
  {
    kind: "diet",
    label: "饮食建议",
    text: "少辛辣、避生冷,温水温食最养脾胃"
  },

  // === 运动 ===
  {
    kind: "exercise",
    label: "运动建议",
    text: "老人晨练宜慢不宜快 · 太极、散步、八段锦最合适"
  },
  {
    kind: "exercise",
    label: "运动建议",
    text: "运动以微汗为度,大汗淋漓会损伤气血"
  },

  // === 社区便民信息 ===
  {
    kind: "community",
    label: "社区动态",
    text: "本周六 海淀社区医院 65 岁以上老人免费基础体检,可预约"
  },
  {
    kind: "community",
    label: "便民信息",
    text: "全国老年人优待证可在多家医院、公园、地铁享受免费或半价"
  },
  {
    kind: "community",
    label: "便民信息",
    text: "可向社区申请免费血压计借用 · 部分街道每月义诊"
  }
];

const KIND_COLOR: Record<TipKind, string> = {
  health: "var(--sage)",
  community: "var(--accent)",
  weather: "var(--gold)",
  reminder: "var(--accent-deep)",
  season: "var(--sage)",
  diet: "var(--gold)",
  exercise: "var(--accent)"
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
          animation: "ticker-scroll 90s linear infinite",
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