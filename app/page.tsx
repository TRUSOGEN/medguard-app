"use client";

import { useEffect, useMemo, useState } from "react";
import { Topbar } from "@/components/Topbar";
import { PrimaryAction } from "@/components/PrimaryAction";
import { Timeline } from "@/components/Timeline";
import { MedicationGrid } from "@/components/MedicationGrid";
import { FollowupCalendar } from "@/components/FollowupCalendar";
import { FamilyGuard } from "@/components/FamilyGuard";
import { Insights } from "@/components/Insights";
import { Toast } from "@/components/Toast";
import { Modal } from "@/components/Modal";
import { BreatheOverlay } from "@/components/BreatheOverlay";
import { TabBar } from "@/components/TabBar";
import { AddMedModal } from "@/components/AddMedModal";
import { InviteModal } from "@/components/InviteModal";
import { defaultMeds, applyTipToSlot } from "@/lib/data";
import { loadLocal, saveLocal } from "@/lib/storage";
import {
  Medication,
  TimeSlotKey,
  ToastState
} from "@/lib/types";
import { getTodayKey, getActiveSlots } from "@/lib/utils";

const MEDS_KEY = "medguard_meds_v2";
const TAKEN_KEY = "medguard_taken_v2";

type ModalKind = "settings" | "breathe" | "reset-confirm" | "about" | "add-med" | "invite" | null;

const PAGE_META: Record<
  "home" | "myMeds" | "more",
  { title: string; num: string; meta: string }
> = {
  home:   { title: "今日任务", num: "01", meta: "Today · 当下最重要的事" },
  myMeds: { title: "我的药",   num: "02", meta: "My Medications · 药品与续方" },
  more:   { title: "更多",     num: "03", meta: "More · 守护与健康洞察" }
};

type MyMedsTab = "meds" | "followup";
type MoreTab = "family" | "insights";

export default function Page() {
  const [activePage, setActivePage] = useState<"home" | "myMeds" | "more">("home");
  const [myMedsTab, setMyMedsTab] = useState<MyMedsTab>("meds");
  const [moreTab, setMoreTab] = useState<MoreTab>("family");
  const [meds, setMeds] = useState<Medication[]>(defaultMeds);
  const [takenMap, setTakenMap] = useState<Record<string, TimeSlotKey[]>>({});
  const [modal, setModal] = useState<ModalKind>(null);
  const [mounted, setMounted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [tipsApplied, setTipsApplied] = useState<string[]>([]);
  const [tipsVersion, setTipsVersion] = useState(0); // 用于强制 timeSlots 改动后重渲染
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    type: "success",
    title: "提示",
    text: "操作已完成"
  });

  const todayKey = getTodayKey();
  const takenSlots = takenMap[todayKey] ?? [];
  const totalSlots = getActiveSlots(meds).length;

  // 初始化（仅客户端）
  useEffect(() => {
    setMeds(loadLocal(MEDS_KEY, defaultMeds));
    setTakenMap(loadLocal(TAKEN_KEY, {}));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) saveLocal(MEDS_KEY, meds);
  }, [meds, mounted]);

  useEffect(() => {
    if (mounted) saveLocal(TAKEN_KEY, takenMap);
  }, [takenMap, mounted]);

  // === 工具 ===
  const showToast = (
    title: string,
    text: string,
    type: ToastState["type"] = "success"
  ) => {
    setToast({ visible: true, title, text, type });
    window.setTimeout(
      () => setToast((old) => ({ ...old, visible: false })),
      2800
    );
  };

  // === 动作 ===
  const toggleSlot = (slot: TimeSlotKey) => {
    const exists = takenSlots.includes(slot);
    const next = exists
      ? takenSlots.filter((s) => s !== slot)
      : [...takenSlots, slot];
    setTakenMap((old) => ({ ...old, [todayKey]: next }));

    // 打卡 → 扣对应药的库存；撤销 → 加回去
    const sign = exists ? +1 : -1;
    setMeds((old) =>
      old.map((m) => {
        if (m.status !== "active") return m;
        if (!m.times.includes(slot)) return m;
        const newStock = Math.max(0, m.stock + sign * m.perDose);
        return { ...m, stock: newStock };
      })
    );

    showToast(
      exists ? "已撤销本时段打卡" : "用药打卡完成",
      exists
        ? "库存已恢复,今日进度已更新。"
        : "库存已扣减,已同步到今日报告。",
      exists ? "info" : "success"
    );
  };

  const updateStock = (id: number, delta: number) => {
    setMeds((old) =>
      old.map((m) =>
        m.id === id ? { ...m, stock: Math.max(0, m.stock + delta) } : m
      )
    );
    showToast(
      delta > 0 ? "库存已补充" : "库存已更新",
      delta > 0 ? "已重新计算续方日期。" : "已同步风险提示。",
      delta > 0 ? "success" : "info"
    );
  };

  const togglePause = (id: number) => {
    setMeds((old) =>
      old.map((m) =>
        m.id === id
          ? { ...m, status: m.status === "active" ? "paused" : "active" }
          : m
      )
    );
    showToast("药品状态已更新", "今日任务和风险计算已同步刷新。", "info");
  };

  const openAddMed = () => {
    setModal("add-med");
  };

  const confirmAddMed = (med: Omit<Medication, "id">) => {
    const id = Math.max(0, ...meds.map((m) => m.id)) + 1;
    setMeds((old) => [...old, { ...med, id }]);
    setModal(null);
    showToast("药品已添加", `${med.name} 已加入您的药品清单。`);
  };

  const resetData = () => {
    setMeds(defaultMeds);
    setTakenMap({});
    setModal(null);
    showToast("数据已重置", "已恢复演示初始状态。", "info");
  };

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 2,
      meds,
      takenMap
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medguard-data-${todayKey}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setModal(null);
    showToast("数据已导出", "您可以保存这份 JSON 备份或交给医生。", "info");
  };

  const applyNoonTip = () => {
    if (tipsApplied.includes("noon-8")) return;
    applyTipToSlot("noon", -8);
    setTipsApplied((old) => [...old, "noon-8"]);
    setTipsVersion((v) => v + 1);
    showToast(
      "建议已采纳",
      "午餐后用药提醒已提前 8 分钟,今日时间线已同步更新。"
    );
    setActivePage("home"); // 自动切回首页让用户看到效果
  };

  // === 顶部章节信息 ===
  const pageMeta = useMemo(() => PAGE_META[activePage], [activePage]);

  return (
    <>
      <Topbar
        activePage={activePage}
        onNavigate={setActivePage}
        onOpenSettings={() => setModal("settings")}
      />

      {/* 主内容 · 最大宽 1100px / 桌面侧边距 40 / 移动 20 */}
      <main
        className="mx-auto max-sm:px-5 max-sm:py-6"
        style={{
          maxWidth: "1100px",
          padding: "40px 40px 64px"
        }}
      >
        {activePage === "home" ? (
          <div className="fade-in flex flex-col gap-12 max-sm:gap-8" key={`home-${tipsVersion}`}>
            {/* Hero 主角 */}
            <PrimaryAction
              meds={meds}
              takenSlots={takenSlots}
              onTakeSlot={toggleSlot}
              onOpenBreathe={() => setModal("breathe")}
            />

            {/* 时间线 */}
            <div>
              <SectionHeader
                num="01"
                title="今日服药时间线"
                meta={`${takenSlots.length} / ${totalSlots} 个时段完成`}
              />
              <Timeline
                meds={meds}
                takenSlots={takenSlots}
                onToggleSlot={toggleSlot}
              />
            </div>
          </div>
        ) : activePage === "myMeds" ? (
          <div className="fade-in" key="myMeds">
            <SectionHeader
              num={pageMeta.num}
              title={pageMeta.title}
              meta={pageMeta.meta}
            />
            <TabBar<MyMedsTab>
              items={[
                { key: "meds",     label: "我的药品", num: "01" },
                { key: "followup", label: "续方复诊", num: "02" }
              ]}
              active={myMedsTab}
              onChange={setMyMedsTab}
            />
            {myMedsTab === "meds" ? (
              <MedicationGrid
                meds={meds}
                onUpdateStock={updateStock}
                onTogglePause={togglePause}
                onAddDemoMed={openAddMed}
              />
            ) : (
              <FollowupCalendar meds={meds} onToast={showToast} />
            )}
          </div>
        ) : (
          <div className="fade-in" key="more">
            <SectionHeader
              num={pageMeta.num}
              title={pageMeta.title}
              meta={pageMeta.meta}
            />
            <TabBar<MoreTab>
              items={[
                { key: "family",   label: "家人守护", num: "01" },
                { key: "insights", label: "健康洞察", num: "02" }
              ]}
              active={moreTab}
              onChange={setMoreTab}
            />
            {moreTab === "family" ? (
              <FamilyGuard
                onToast={showToast}
                onOpenInvite={() => setModal("invite")}
              />
            ) : (
              <Insights
                onToast={showToast}
                onApplyNoonTip={applyNoonTip}
                noonTipApplied={tipsApplied.includes("noon-8")}
                soundOn={soundOn}
                onToggleSound={() => setSoundOn((v) => !v)}
              />
            )}
          </div>
        )}
      </main>

      {/* === 页脚 === */}
      <footer
        className="mx-auto max-sm:px-5"
        style={{
          maxWidth: "1100px",
          padding: "32px 40px",
          borderTop: "1px solid var(--border)",
          marginTop: "32px"
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span
              className="font-serif text-text-1"
              style={{ fontSize: "14px", fontWeight: 400 }}
            >
              MedGuard
            </span>
            <span className="t-micro text-text-3">
              © 2026 · NEXT.JS PROTOTYPE
            </span>
          </div>
          <div className="flex gap-5 t-aux text-text-3">
            <button
              onClick={() => setModal("reset-confirm")}
              className="transition-colors hover:text-danger"
              style={{ color: "inherit" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--danger)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--text-3)";
              }}
            >
              重置演示数据
            </button>
            <button
              onClick={() => setModal("about")}
              className="transition-colors"
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--text-1)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--text-3)";
              }}
            >
              关于产品
            </button>
          </div>
        </div>
      </footer>

      {/* === Toast === */}
      <Toast toast={toast} />

      {/* === Modals === */}
      {modal === "settings" && (
        <Modal
          title="设置"
          subtitle="当前为 Next.js 原型 · 数据存于本地"
          onClose={() => setModal(null)}
        >
          <div className="flex flex-col gap-4">
            {/* 提醒声音 - 真开关 */}
            <div
              style={{
                paddingBottom: "16px",
                borderBottom: "1px solid var(--border)"
              }}
            >
              <div className="t-micro text-text-3">提醒声音</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="t-body text-text-2">
                  {soundOn ? "柔和提示音" : "静音模式"}
                </span>
                <button
                  onClick={() => {
                    setSoundOn((v) => !v);
                    showToast(
                      soundOn ? "已切换为静音" : "已开启提示音",
                      soundOn
                        ? "今后用药提醒不会响。"
                        : "今后用药提醒会有柔和提示音。",
                      "info"
                    );
                  }}
                  role="switch"
                  aria-checked={soundOn}
                  className="relative transition-colors"
                  style={{
                    width: "44px",
                    height: "24px",
                    borderRadius: "999px",
                    background: soundOn ? "var(--sage)" : "var(--border-strong)"
                  }}
                  aria-label={soundOn ? "关闭提示音" : "开启提示音"}
                >
                  <span
                    style={{
                      position: "absolute",
                      top: "2px",
                      left: soundOn ? "22px" : "2px",
                      width: "20px",
                      height: "20px",
                      borderRadius: "999px",
                      background: "#fff",
                      transition: "left 200ms cubic-bezier(0.22,1,0.36,1)"
                    }}
                  />
                </button>
              </div>
            </div>

            {/* 数据导出 */}
            <div
              style={{
                paddingBottom: "16px",
                borderBottom: "1px solid var(--border)"
              }}
            >
              <div className="t-micro text-text-3">数据导出</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="t-body text-text-2">下载 JSON 备份</span>
                <button
                  onClick={exportData}
                  className="t-aux transition-colors"
                  style={{ color: "var(--text-3)" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color =
                      "var(--text-1)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color =
                      "var(--text-3)";
                  }}
                >
                  导出
                </button>
              </div>
            </div>

            {/* 数据重置 */}
            <div>
              <div className="t-micro text-text-3">数据</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="t-body text-text-2">清除本地缓存</span>
                <button
                  onClick={() => setModal("reset-confirm")}
                  className="t-aux transition-colors"
                  style={{ color: "var(--danger)" }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color =
                      "var(--danger)";
                    (e.currentTarget as HTMLButtonElement).style.opacity =
                      "0.7";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.opacity = "1";
                  }}
                >
                  重置
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <BreatheOverlay
        open={modal === "breathe"}
        onClose={(completed) => {
          setModal(null);
          if (completed) {
            showToast("放松完成", "现在可以回到用药任务。");
          }
        }}
      />

      {modal === "add-med" && (
        <AddMedModal
          onClose={() => setModal(null)}
          onConfirm={confirmAddMed}
          todayKey={todayKey}
        />
      )}

      {modal === "invite" && (
        <InviteModal onClose={() => setModal(null)} />
      )}

      {modal === "reset-confirm" && (
        <Modal
          title="确认重置数据?"
          subtitle="此操作无法撤销"
          onClose={() => setModal(null)}
        >
          <p className="t-body text-text-2">
            当前所有打卡记录、库存变动、药品修改都会清空,回到初始演示状态。
          </p>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setModal(null)}
              className="btn btn-outline flex-1"
            >
              取消
            </button>
            <button onClick={resetData} className="btn btn-danger flex-1">
              确认重置
            </button>
          </div>
        </Modal>
      )}

      {modal === "about" && (
        <Modal
          title="关于 MedGuard"
          subtitle="一个温柔的慢病用药管理原型"
          onClose={() => setModal(null)}
        >
          <div className="flex flex-col gap-3">
            <p className="t-body text-text-2">
              这个版本保留原本的温暖陪伴感,但加入了更像真实产品的状态逻辑:今日打卡、库存变动、暂停药品、续方计划、家属守护、健康洞察。
            </p>
            <p className="t-aux text-text-3">
              下一步可继续接入:登录、真实数据库、药品条码扫描、医生端报告、家庭成员邀请流程。
            </p>
            <hr className="hairline" style={{ margin: "12px 0" }} />
            <div className="t-micro text-text-3">HCI PROTOTYPE · 2026</div>
          </div>
        </Modal>
      )}
    </>
  );
}

/** 章节标题（设计规范 6.7） */
function SectionHeader({
  num,
  title,
  meta
}: {
  num: string;
  title: string;
  meta?: string;
}) {
  return (
    <div className="section-head">
      <div>
        <div className="t-micro text-text-3">SECTION {num}</div>
        <h1
          className="font-serif text-text-1"
          style={{
            fontSize: "28px",
            fontWeight: 300,
            marginTop: "8px",
            lineHeight: 1.25
          }}
        >
          {title}
        </h1>
      </div>
      {meta ? <div className="t-aux text-text-3 max-sm:hidden">{meta}</div> : null}
    </div>
  );
}
