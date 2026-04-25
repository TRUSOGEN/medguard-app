"use client";

import { useEffect, useRef, useState } from "react";
import { X, Volume2, VolumeX } from "lucide-react";

/**
 * 全屏 30 秒放松模式
 *
 * - 深色背景 + 中央大圆呼吸动效
 * - 节奏：吸气 4s → 屏息 4s → 呼气 6s（14s 一轮，30s ≈ 2 轮多）
 * - 配音乐：/breathe.mp3（用户自备）
 * - 可静音、可关闭、ESC 退出
 */

const TOTAL_SECONDS = 30;

// 14 秒一轮的呼吸节奏（fraction 0..1）
function getPhase(t: number): {
  label: string;
  scale: number;
  glow: number;
} {
  // t 单位：秒，14s 一个周期
  const s = t % 14;
  // 0–4 吸气：scale 0.55 → 1
  if (s < 4) {
    const k = s / 4;
    return {
      label: "吸气",
      scale: 0.55 + 0.45 * easeInOutSine(k),
      glow: 0.3 + 0.5 * easeInOutSine(k)
    };
  }
  // 4–8 屏息：保持 scale 1
  if (s < 8) {
    return { label: "屏息", scale: 1, glow: 0.8 };
  }
  // 8–14 呼气：scale 1 → 0.55
  const k = (s - 8) / 6;
  return {
    label: "呼气",
    scale: 1 - 0.45 * easeInOutSine(k),
    glow: 0.8 - 0.5 * easeInOutSine(k)
  };
}

function easeInOutSine(x: number) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function BreatheOverlay({
  open,
  onClose
}: {
  open: boolean;
  onClose: (completed: boolean) => void;
}) {
  const [elapsed, setElapsed] = useState(0); // 秒
  const [muted, setMuted] = useState(false);
  const [phase, setPhase] = useState(getPhase(0));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  const startedAtRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  // 启动 / 停止
  useEffect(() => {
    if (!open) return;

    setElapsed(0);
    startedAtRef.current = performance.now();

    // 尝试播放音乐（用户首次交互后才允许 autoplay，这里因为是点击按钮触发的，所以可以）
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.volume = 0.6;
      audio.play().catch(() => {
        // 浏览器拦截就静默失败
      });
    }

    // requestAnimationFrame 循环
    const tick = (now: number) => {
      const t = (now - startedAtRef.current) / 1000;
      setElapsed(t);
      setPhase(getPhase(t));

      if (t >= TOTAL_SECONDS) {
        onCloseRef.current(true);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    // ESC 退出
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current(false);
    };
    window.addEventListener("keydown", onKey);

    // 锁定 body 滚动
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [open]);

  // 静音切换
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  if (!open) return null;

  const remaining = Math.max(0, Math.ceil(TOTAL_SECONDS - elapsed));
  const progress = Math.min(100, (elapsed / TOTAL_SECONDS) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="30 秒放松模式"
      className="fixed inset-0 z-[100]"
      style={{
        background: "var(--text-1)",
        color: "#fff",
        animation: "fadeIn 600ms cubic-bezier(0.22,1,0.36,1)"
      }}
    >
      {/* 隐藏的 audio */}
      <audio ref={audioRef} src="/breathe.mp3" loop preload="auto" />

      {/* 顶部工具栏 */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between"
        style={{ padding: "24px 32px" }}
      >
        <div
          className="t-micro"
          style={{ color: "rgba(255,255,255,0.5)", letterSpacing: "0.22em" }}
        >
          BREATHE · 30S
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "取消静音" : "静音"}
            className="flex h-9 w-9 items-center justify-center transition-colors"
            style={{
              border: "1px solid rgba(255,255,255,0.2)",
              color: "rgba(255,255,255,0.7)"
            }}
            onMouseEnter={(e) => {
              const t = e.currentTarget as HTMLButtonElement;
              t.style.borderColor = "rgba(255,255,255,0.5)";
              t.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              const t = e.currentTarget as HTMLButtonElement;
              t.style.borderColor = "rgba(255,255,255,0.2)";
              t.style.color = "rgba(255,255,255,0.7)";
            }}
          >
            {muted ? (
              <VolumeX size={14} strokeWidth={1.5} />
            ) : (
              <Volume2 size={14} strokeWidth={1.5} />
            )}
          </button>
          <button
            onClick={() => onClose(false)}
            aria-label="关闭"
            className="flex h-9 w-9 items-center justify-center transition-colors"
            style={{
              border: "1px solid rgba(255,255,255,0.2)",
              color: "rgba(255,255,255,0.7)"
            }}
            onMouseEnter={(e) => {
              const t = e.currentTarget as HTMLButtonElement;
              t.style.borderColor = "rgba(255,255,255,0.5)";
              t.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              const t = e.currentTarget as HTMLButtonElement;
              t.style.borderColor = "rgba(255,255,255,0.2)";
              t.style.color = "rgba(255,255,255,0.7)";
            }}
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* 中央呼吸圆 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {/* 外光晕环（更慢更淡） */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            width: "560px",
            height: "560px",
            maxWidth: "85vw",
            maxHeight: "85vw",
            borderRadius: "999px",
            border: "1px solid rgba(125,138,110,0.15)",
            transform: `scale(${0.85 + phase.scale * 0.15})`,
            transition: "transform 200ms linear"
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            width: "440px",
            height: "440px",
            maxWidth: "70vw",
            maxHeight: "70vw",
            borderRadius: "999px",
            border: "1px solid rgba(125,138,110,0.25)",
            transform: `scale(${0.9 + phase.scale * 0.1})`,
            transition: "transform 200ms linear"
          }}
        />

        {/* 主呼吸圆 */}
        <div
          style={{
            width: "320px",
            height: "320px",
            maxWidth: "55vw",
            maxHeight: "55vw",
            borderRadius: "999px",
            background: `radial-gradient(circle, rgba(125,138,110,${0.35 +
              phase.glow * 0.25}) 0%, rgba(125,138,110,${0.15 +
              phase.glow * 0.15}) 60%, rgba(125,138,110,0) 100%)`,
            border: "1px solid var(--sage)",
            transform: `scale(${phase.scale})`,
            transition: "transform 200ms linear, background 400ms linear",
            boxShadow: `0 0 ${60 + phase.glow * 80}px rgba(125,138,110,${0.2 +
              phase.glow * 0.3})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <div className="text-center">
            <div
              className="font-serif"
              style={{
                fontSize: "32px",
                fontWeight: 300,
                color: "#fff",
                letterSpacing: "0.05em",
                transition: "opacity 400ms ease"
              }}
            >
              {phase.label}
            </div>
            <div
              className="t-micro mt-2"
              style={{
                color: "rgba(255,255,255,0.5)",
                letterSpacing: "0.22em"
              }}
            >
              {phase.label === "吸气"
                ? "INHALE"
                : phase.label === "屏息"
                ? "HOLD"
                : "EXHALE"}
            </div>
          </div>
        </div>

        {/* 倒计时数字 */}
        <div
          className="numeric"
          style={{
            marginTop: "48px",
            fontSize: "18px",
            color: "rgba(255,255,255,0.4)",
            letterSpacing: "0.15em"
          }}
        >
          {String(remaining).padStart(2, "0")}s
        </div>
      </div>

      {/* 底部进度条 */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: "1px",
          background: "rgba(255,255,255,0.1)"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress}%`,
            background: "var(--sage)",
            transition: "width 200ms linear"
          }}
        />
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
