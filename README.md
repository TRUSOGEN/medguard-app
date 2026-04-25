# MedGuard · 用药小管家

> 慢病用药管理界面原型 · HCI 课题作品
>
> Stripe-Inspired Design System v2.0
>
> 文档版本 2.0 · 编写于 2026-04

---

## 启动

```bash
npm install
npm run dev          # http://localhost:3000
```

需要 Node.js ≥ 18.18。如果是第一次跑，确保网络能拉到 Google Fonts（中文字体来自 Noto，体积较大）。

打开浏览器后无需登录，所有数据存在 `localStorage`，演示账号是"李阿姨"。

---

## 项目结构

```
app/
  layout.tsx                字体注入（Noto Sans/Serif SC + DM Serif Display）
  globals.css               设计 token + 工具类（@theme inline）
  page.tsx                  主入口：3 个一级页面 + 全局状态 + Modal 编排

components/
  Topbar.tsx                顶部导航（3 个一级页签）
  TabBar.tsx                通用二级 Tab 组件
  PrimaryAction.tsx         首页 Hero（72px 主角数字 + 打卡按钮）
  Timeline.tsx              今日服药时间线
  MedicationGrid.tsx        药品列表 + 筛选
  AddMedModal.tsx           添加药品的真实表单
  FollowupCalendar.tsx      续方复诊（日历 + 三联卡片）
  FamilyGuard.tsx           家属守护
  InviteModal.tsx           邀请家人（带真实复制链接功能）
  Insights.tsx              健康洞察
  BreatheOverlay.tsx        全屏 30 秒呼吸放松（带音乐）
  InfoCards.tsx             4 等分数据概览（已不在首页使用,保留备用）
  Modal.tsx                 通用 Modal
  Toast.tsx                 通用 Toast

lib/
  types.ts                  类型定义
  data.ts                   演示数据
  utils.ts                  工具函数（依从率、库存、状态判定）
  storage.ts                localStorage 封装

public/
  breathe.mp3               放松模式背景音（用户自备）
```

---

## 信息架构（v2.0）

之前是 5 个一级页签，老人理解成本高。现在收敛为 **3 个一级 + 二级 Tab** 的结构：

```
今日（home）
  └─ Hero 主行动区（下次用药 / 全部完成）
  └─ 今日服药时间线

我的药（myMeds）
  ├─ 我的药品   ← 原 MedicationGrid
  └─ 续方复诊   ← 原 FollowupCalendar

更多（more）
  ├─ 家人守护   ← 原 FamilyGuard
  └─ 健康洞察   ← 原 Insights
```

设计原则：

- **首页只做一件事**：让用户能看清下次用药、能打卡。InfoCards 4 格和「风险与提醒」不再出现在首页，避免视觉权重稀释 Hero。
- **二级 Tab 视觉语言统一**：跟 Topbar 的底线 Tab 完全一致（同样的 `t-micro` 序号 + accent 色高亮）。
- **原页面组件零改动**：MedicationGrid / FollowupCalendar / FamilyGuard / Insights 完全保留，只是被包在新的二级 Tab 容器里。

---

## 已实现的"真功能"清单

把按钮分成三类：**真改数据 / 真有效果但不持久 / 仅 Toast 占位**。

### 真改数据（写 localStorage）

| 入口 | 行为 |
|---|---|
| 时间线 · 立即打卡 / 提前 / 补打卡 | 切换打卡状态，**自动扣对应药品库存**（按 perDose） |
| 时间线 · 撤销 | 撤销打卡，库存加回 |
| 我的药 · 添加药品 | 弹出真表单，提交后写入药品列表 |
| 我的药 · +7 | 补充库存 7 片 |
| 我的药 · -1 | 消耗库存 1 片 |
| 我的药 · 暂停/恢复 | 切换药品 active / paused |
| 页脚 · 重置演示数据 | 清空 localStorage 恢复初始 |

### 真有效果但不持久

| 入口 | 行为 |
|---|---|
| 30 秒放松模式 | 全屏深色覆盖 + 大圆呼吸 + 自动播 mp3 + 静音切换 + ESC 退出 |
| 邀请家人 | 弹出含随机 token 的真实链接，"复制"按钮真能复制到剪贴板 |
| 家人守护 · 通知规则开关 | 切换显示状态（不写后端） |

### 仅 Toast 占位（HCI 演示用，未来需要接真实流程）

- 续方页：日历点击、立即续方、线下预约、同步给家人、分享给医生
- 健康洞察：应用建议、切换声音模式
- 家人守护：同步进度给家人、启用守护模式
- 设置：账户管理、提醒声音切换

---

## 设计系统（v2.0）

### 颜色 token（全部在 `globals.css` 的 `:root`）

```
背景:   --bg / --bg-2 / --bg-3
文字:   --text-1..4
边框:   --border / --border-strong
主色:   --accent (赤陶橙) / --accent-deep / --accent-soft / --accent-bg
辅色:   --sage (艾草绿) / --sage-soft / --sage-bg
强调:   --gold (老铜金) / --gold-bg
状态:   --danger / --danger-bg / --warn / --ok
```

**红线**：组件里**不准**写 `#xxxxxx`，必须从 token 取。

### 字号（4 档 + 1 微标签）

| 类名 | 大小 | 用途 |
|---|---|---|
| `.t-display` | 72px DM Serif italic | Hero 主角数字 |
| `.t-title` | 28px Noto Serif SC light | 区块/卡片标题 |
| `.t-body` | 14px Noto Sans SC light | 正文 |
| `.t-aux` | 12px | 注释、时间 |
| `.t-micro` | 11px DM Serif italic, letter-spacing 0.22em | 章节英文标 |

### 圆角

只有两个值：`0`（默认）和 `999px`（装饰圆点和开关把手）。**不要** `rounded-md/lg/xl`。

### 阴影

**没有**。视觉层次靠 1px 边框 + 底色变化 + 留白完成。
唯一例外：时间线节点 `.tl-dot.current` 的同色光晕（box-shadow 实现）和 BreatheOverlay 中央圆的呼吸光晕。

### 按钮（只有 3 种）

- `.btn-primary` 黑底白字，hover 变赤陶
- `.btn-outline` 透明底 + 1px 灰边
- `.btn-danger` 透明底 + 灰边，hover 变红

---

## 数据持久化

所有数据通过 `lib/storage.ts` 写入 `localStorage`，两个 key：

- `medguard_meds_v2` —— 药品列表
- `medguard_taken_v2` —— 打卡记录 `Record<日期, 时段[]>`

**注意**：

- 改了 `Medication` 类型时，要么改 key 版本号让旧数据失效，要么写迁移函数
- 不要把敏感信息（医生姓名、电话）放进 localStorage
- storage 操作已包 try/catch

---

## 关键交互逻辑

### 打卡 → 库存联动（page.tsx · toggleSlot）

打卡某个时段时：
1. 找出该时段所有 `status === "active"` 且 `times` 包含这个时段的药
2. 每种药扣除 `perDose` 数量（最低保护到 0）
3. Toast 提示"库存已扣减"

撤销打卡时：反向操作，库存加回。

这是让"库存风险"页面变得真实的关键——多打几次卡，库存数字真的会下来。

### 全屏放松模式（BreatheOverlay.tsx）

- 节奏：吸气 4s → 屏息 4s → 呼气 6s（14 秒一轮）
- 30 秒自动结束 → completed=true → 弹 "放松完成" Toast
- 中途关闭 → completed=false → 不弹 Toast
- 用 `requestAnimationFrame` + `easeInOutSine` 缓动驱动 scale 和 glow
- mp3 在用户点击按钮触发后才播（满足浏览器 autoplay 策略）
- `onCloseRef` 模式避免 useEffect 重建循环

---

## 已知限制

### 没做的

- 没有真实后端（数据只在浏览器，换设备就没）
- 没有用户系统（所有人共享"李阿姨"演示账号）
- 没有写测试（手工点击验证）
- 没做国际化（中文写死在组件里）
- 移动端只是"能看"，没系统性优化触控目标尺寸（建议 ≥ 44×44）
- 无障碍只做了基础（aria-label / role），没做键盘焦点陷阱、屏幕阅读器实测

### 假按钮（Toast 占位）

见上方"仅 Toast 占位"清单。HCI 演示足够，但作为真产品需要接入真实流程。

### 数据库 schema 风险

`lib/types.ts` 的 `Medication.color` 是 `string` 类型，理论上能塞 `#hexvalue`。未来可改成模板字面量类型 `var(--${string})` 严格化。

---

## 开发约定

1. **新增组件前**先看现有组件能不能改造复用
2. **新增颜色前**先看 token 够不够；不够再加 token
3. **新增字号前**先想能不能用现有 4 档；99% 能
4. **新增按钮样式前**先用 `.btn-primary` / `.btn-outline` 试试
5. **新增依赖前**先在依赖变更日志里说明原因
6. **改 `lib/utils.ts` 后**手工跑一遍：今日打卡 → 撤销 → 全部完成 → 切到药品页 → 修改库存 → 添加药品 → 重置数据
7. **任何 PR / commit**改了配置文件都要在 commit message 里写明"为什么"

---

## 路线图（接下来可以做）

按优先级排：

### 短期（1-2 小时）

- **A2 续方日历点击交互** —— 点日期弹小卡片，可标记完成 / 改期 / 删除
- **A3 库存按钮升级** —— `+7` 改成弹窗输入数字（默认 30），`-1` 直接删掉（已有打卡自动扣库存）
- **B1 .ics 日历导出** —— 续方/复诊事件可导出，电脑日历直接识别（PWA 集成的最低成本落地）

### 中期（半天到一天）

- **真正可信的"应用建议"按钮** —— Insights 页"应用这条建议"应该真改提醒时间，让时间线立刻反映
- **设置弹窗清理** —— 删掉做不到的"账户管理"，只保留"声音模式"和"重置数据"
- **首页"全部完成"卡片的暖色优化** —— 现在用 `var(--text-1)` 黑色，可以试试 `var(--accent-deep)` 或新增暖色 token

### 长期（一周以上）

- **PWA 化** —— 加 manifest.json + Service Worker，让用户能"添加到主屏"，解锁部分推送能力
- **真实后端** —— 接 Supabase 或自建 Node 服务，做用户登录、家庭成员邀请、医生端报告
- **Capacitor 包原生 App** —— 接入 iOS 提醒事项、HealthKit、原生闹钟

---

## 依赖变更日志

| 日期 | 变更 | 原因 |
|---|---|---|
| 2026-04 | 初始化 | Next 15 + React 18 + Tailwind v4 |
| 2026-04 | 移除 framer-motion | 用 CSS keyframes / RAF 替代 |
| 2026-04 | 首页砍 InfoCards + 风险与提醒 | 突出 Hero |
| 2026-04 | 一级导航 5 → 3 | 降低老人理解成本 |
| 2026-04 | 添加药品改真表单 | 不再演示假数据 |
| 2026-04 | 打卡联动库存 | 让库存风险变真实 |
| 2026-04 | 邀请链接可复制 | 替代假 Toast |
| 2026-04 | 30 秒放松改全屏 | 沉浸感 + 配 mp3 |

---

## 联系与归属

- 项目作者：YEGEN WU 
- 课题：HCI 慢病用药交互设计
- 设计规范：`MedGuard_Design_System.md`