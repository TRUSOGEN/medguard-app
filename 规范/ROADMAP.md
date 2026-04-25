# MedGuard · 优化路线图

> 朝着 **Accessibility（可达性）/ Usability（可用性）/ User-Friendliness（用户友好性）** 三个方向。
>
> 路线图分成 P0 / P1 / P2 三档：
> - **P0** = 用户当下就在受影响的硬伤，必须先做
> - **P1** = 显著提升体验、技术上不复杂的事
> - **P2** = 锦上添花、有一个就能讲故事的事
>
> 每条都标了 **预估工作量**（半天 / 1 天 / 数天），方便排期。

---

## 总览

| 优先级 | 项目数 | 主题 |
|---|---|---|
| P0 | 6 | 视障/键盘/焦点管理、触控目标、错误恢复 |
| P1 | 11 | 真实数据可信度、移动端、状态反馈、夜间模式 |
| P2 | 9 | 多模态、个性化、AI 洞察、生态接入 |

---

# P0 · 必须先做的事

> **你的用户画像里有「老人」「慢病」「家属代操作」这三个标签**，意味着视力下降、手抖、不熟悉数字界面是默认假设。下面这些不是「加分项」是「能不能用」的及格线。

## P0.1 焦点陷阱（Focus Trap）—— Modal 必修

**问题**：现在的 `Modal.tsx` 打开后，按 Tab 键，焦点会跑到 Modal **外面**的页面元素上。视障用户用屏幕阅读器，会以为弹窗已经关了，但其实背景还被遮罩盖着，操作不了任何东西。

**修复**：

```ts
// components/Modal.tsx 里加这块
useEffect(() => {
  const dialog = dialogRef.current;
  if (!dialog) return;

  const focusable = dialog.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  first?.focus();

  const trap = (e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };
  window.addEventListener("keydown", trap);
  return () => window.removeEventListener("keydown", trap);
}, []);
```

**还要做**：Modal 关闭后，焦点要**还回去**给打开它的那个按钮（保存 `previouslyFocused = document.activeElement` 在 onMount，onUnmount 时 `.focus()`）。

**工作量**：半天（含手工无障碍测试）。

---

## P0.2 触控目标尺寸（Touch Target ≥ 44×44）

**问题**：当前许多按钮 `padding: 10px 0` 实际高度约 36px，按规范（WCAG 2.5.5 / Apple HIG）至少 **44px**。老人手指粗、屏幕反应慢，按不准会反复戳。

**典型违规位置**：
- `MedicationGrid.tsx` 里的 `+7 / -1 / 暂停` 三个按钮 → 高度只有约 36px
- `Topbar.tsx` 里的 `Settings` 图标按钮 → 36×36
- `Modal.tsx` 右上角关闭按钮 → 32×32 ⚠️ 最小

**修复**：

1. 在 `globals.css` 加一行约定：

   ```css
   .btn, button[aria-label] {
     min-height: 44px;
     min-width: 44px;
   }
   ```

2. `Modal.tsx` 关闭按钮直接改成 `h-11 w-11`（44px）。

3. **审查所有图标按钮**：在 Chrome DevTools 里勾选 `Show rulers`，逐个量。

**工作量**：1 天。

---

## P0.3 颜色对比度审查（WCAG AA 4.5:1）

**问题**：当前 `--text-3: #8a8a8a` 在 `--bg: #ffffff` 上的对比度 **3.54:1**，不达 4.5:1。这意味着低视力用户看辅助文字（时间、注释）会模糊。

**自查方法**：用 Chrome DevTools 的 Lighthouse Accessibility 扫一遍，或在线工具 https://webaim.org/resources/contrastchecker/

**修复方案**（二选一）：
- A. 把 `--text-3` 改深到 `#767676`（4.54:1，刚好达标）
- B. 加大「辅助文字」的字号到 13px（小字+浅色 = 双重违规）

**推荐 A**，因为字号已经压到设计系统的最小档了，不能再放大。

**还要查**：
- `--text-4: #b8b8b8` 在白底上只有 2.56:1。这个 token 仅用于「占位 / 禁用」，按规范禁用文字可以放宽到 3:1，**但**当前在 `InfoCards.tsx` 里被用作「7 天前 / 今天」标签 → 这是必读信息，要么换 token 要么不用 text-4

**工作量**：半天 + 半天回归视觉检查。

---

## P0.4 屏幕阅读器测试（VoiceOver / NVDA）

**问题**：从来没用屏幕阅读器实测过。猜测会发现：
- 时间线里「08:00 早餐后 氨氯地平 5mg 立即打卡」会被读成一坨拼接，没有停顿
- 4 等分数据格读出来的顺序未必是视觉顺序
- Toast 闪现，VoiceOver 可能根本没读到（没设 `aria-live="polite"`，**已设**，但要确认）
- 进度条只有视觉变化，没有 `aria-valuenow` 朗读（**已设**，要核对）

**修复**：

1. macOS 用户：`Cmd + F5` 开 VoiceOver，从首页 Tab 一遍到底，把每个不顺的地方记下来
2. 给关键内容补 `aria-label`：
   ```jsx
   <li aria-label={`${slot.label}，${slot.time}，${meds_in.length}种药，状态：${stateLabel}`}>
   ```
3. 给 PrimaryAction 的大数字加可读化：
   ```jsx
   <span aria-label="下一次用药时间 8 点整">
     <span aria-hidden="true">08:00</span>
   </span>
   ```

**工作量**：1 天测试 + 1 天修复。

---

## P0.5 错误恢复（Undo / Confirm）

**问题**：现在「重置演示数据」有 Modal 二次确认 ✅，但「打卡完成」没有 undo —— 用户点错了一次打卡，没有任何方式撤销。Toast 又是 2.8s 飘走，老人根本来不及看清。

**修复**：

1. **Toast 加 Undo 按钮**：
   ```
   ┌──────────────────────┐
   │ ✓ 用药打卡完成       │
   │   已同步到家属守护    │
   │                      │
   │   [ 撤销 ]           │
   └──────────────────────┘
   ```
   点击撤销立即触发反向操作，Toast 收回。技术上：扩展 `ToastState` 加 `action?: { label: string; onAction: () => void }`。

2. **Toast 显示时间从 2.8s 延长到 5s**（老人阅读速度），且 hover 时暂停消失。

3. **危险操作硬约束**：暂停药品、删除药品（未来）必须 Modal 确认，不能只 Toast。

**工作量**：半天（Toast 改造）+ 半天（全局排查所有破坏性操作）。

---

## P0.6 加载与空状态

**问题**：刷新页面瞬间，因为 `useEffect` 异步加载 localStorage，会有一瞬间显示「初始 demo 数据」然后跳到「真实保存数据」。视觉上是一闪。

**修复**：

```ts
// app/page.tsx
const [mounted, setMounted] = useState(false);
useEffect(() => { /* load... */ setMounted(true); }, []);

if (!mounted) {
  return <SkeletonScreen />;  // 或者干脆 return null
}
```

**SkeletonScreen** 不需要做得花哨，按设计系统：1px 边框矩形 + 一个浅灰色矩形撑住高度，避免布局抖动。

**也包括**：药品列表为空、家属为空、复诊为空时的 empty state 文案 —— 现在 `MedicationGrid` 已经有了，**其它页面也要补**。

**工作量**：半天。

---

# P1 · 显著提升体验的事

## P1.1 真实数据来源 —— 把演示数据接到真后端

**当前**：所有数据写死在 `lib/data.ts`。

**目标**：能让用户输入自己真实的药品。

**最小可行版本（不上后端）**：

1. 「添加药品」按钮当前是 `addDemoMed()` 直接 push 演示数据。改成弹出表单 Modal：
   ```
   药品名称：[__________]
   规格：[__________]
   服用时段：☑ 早 ☐ 午 ☐ 晚 ☐ 睡前
   每次剂量：[__] 片
   现有库存：[__] 片
   备注医嘱：[___________]
   ```
2. 校验：名字不能空、库存非负整数、至少选一个时段
3. 数据照旧存 localStorage，但可以开始累积真数据

**进阶（上后端）**：选 Vercel + Supabase 组合。
- Supabase 提供 Postgres + Auth + Storage 全套
- Vercel 一键部署 Next.js
- 加一层 `lib/api.ts` 抽象，把 `loadLocal/saveLocal` 替换成 `fetch('/api/meds')` 即可

**工作量**：表单 1 天；后端集成 3-5 天。

---

## P1.2 真实的药物条码扫描

**问题**：用户手输药名容易错（「氨氯地平」三个字老人能不能写对？）。

**方案**：用手机摄像头扫药盒条码，自动填名字、规格。

**技术路径**：
- 库：[`@zxing/library`](https://www.npmjs.com/package/@zxing/library) 或 [`html5-qrcode`](https://www.npmjs.com/package/html5-qrcode)
- 数据库：国家药监局开放数据接口（药品 OTC 编码）/ 国药准字号查询 API

**需要 HTTPS**（摄像头权限要求），所以要先部署到 Vercel 才能测。

**工作量**：3 天（含调试摄像头权限/各种环境兼容）。

---

## P1.3 提醒：从「视觉」升级到「多通道」

**当前**：靠用户主动打开 App 看时间。

**目标**：到点了主动通知。三个层次：

### A. Web Push（已经在浏览器后台也能收到）

```ts
// 流程
1. 用户首次访问，弹温柔的「需要通知您按时吃药」对话框
2. 用户同意 → 浏览器订阅 push
3. 服务端定时（或者用 Service Worker 的定时唤醒）发送通知
```

技术：`navigator.serviceWorker` + `PushManager` + Notification API。

### B. PWA 安装到手机桌面

加 `manifest.json` + Service Worker，让 App 能「添加到主屏幕」。
图标用 `Topbar.tsx` 的「守」字方块。

### C. 短信/语音电话兜底（未来）

漏服超过 1 小时，调用阿里云通信发短信；漏服超过 2 小时，发 AI 语音电话「李阿姨，到点吃药了」。

这一步成本高（通信费/合规备案），但对家属安心感巨大。

**工作量**：A 2 天 / B 1 天 / C 数周（含合规）。

---

## P1.4 移动端深度适配

**当前**：用 Tailwind 的 `max-sm` `max-lg` 做了基础响应式，但**没系统性走查**。

**要补的**：

1. **横向滚动检查**：iPhone SE（375px）打开每一页，看有没有溢出导致左右滑
2. **顶部导航折行问题**：当前 5 个页签在 < 600px 时会换行+整体高度变高，破坏 Topbar 的视觉
   - 方案：移动端隐藏部分页签到「更多」抽屉
   - 或者改成底部 Tab Bar（更原生）
3. **PrimaryAction 在小屏的 grid 问题**：`gridTemplateColumns: "1fr 320px"` 在小屏 fallback 到单列，但 320px 的右侧操作区已经塞不下
4. **手势支持**：
   - 时间线左滑 → 撤销打卡
   - 药品列表左滑 → 暂停 / 删除
   - 用 `framer-motion` 的 `useDragControls` 或者轻量库 `react-swipeable`

**工作量**：3-5 天。

---

## P1.5 夜间模式（Dark Mode）

**老年人夜间起床吃药**是高频场景。当前白底深字，夜里晃眼睛。

**实现思路**：

`globals.css` 里把所有 token 翻一遍：

```css
@media (prefers-color-scheme: dark) {
  :root {
    --bg:   #1a1a1a;
    --bg-2: #242424;
    --bg-3: #2e2e2e;
    --text-1: #f0ede6;
    --text-2: #c8c4bc;
    /* ... */
  }
}
```

加用户切换开关（不只跟系统）：

```ts
<html data-theme={theme}>
:root[data-theme="dark"] { ... }
```

**注意**：
- 主色（赤陶橙）在深底上要适当调亮，不然对比度不够
- 深色模式下「黑卡」（智能预测、教练那几张）要变成「白卡」反向
- 全部组件回归测试

**工作量**：3 天。

---

## P1.6 文字大小：用户可调

**当前**：14px 正文写死。

**目标**：在「设置」里加 3 档：标准 / 大 / 超大。

**实现**：

```ts
// 三档对应的 root font-size
'standard': '14px',
'large':    '16px',
'xlarge':   '18px',

// 全局缩放：把所有像素值改成 rem
.t-body { font-size: 1rem; }       // 跟随 root
.t-display { font-size: 5.14rem; } // 72/14
```

要改的工程量大（所有 `style={{ fontSize: 'XXpx' }}` 都要改成 rem 或 token）。但**对老年用户的体验提升是质变**。

**工作量**：3-4 天（系统性重构）。

---

## P1.7 错误页面（404 / 500）

**当前**：没有自定义错误页，Next 用默认丑页面。

**修复**：建 `app/not-found.tsx` 和 `app/error.tsx`，按设计系统画。

```tsx
// app/not-found.tsx
export default function NotFound() {
  return (
    <main style={{ padding: 64, textAlign: 'center' }}>
      <div className="t-micro text-text-3">ERROR · 404</div>
      <h1 className="t-display" style={{ color: 'var(--accent)' }}>404</h1>
      <p className="t-body text-text-2">这个页面好像走丢了。</p>
      <a href="/" className="btn btn-primary">回到今日任务</a>
    </main>
  );
}
```

**工作量**：半天。

---

## P1.8 真实日期 / 农历

**问题**：FollowupCalendar 里月份硬编码 4 月 2026 + 5 月 8 日复诊。这只是 demo。

**修复**：
- 用 `new Date()` 算当月
- 复诊日期变成数据字段 `Medication.refillDate?` 或独立 `appointments[]`
- 老人对农历更敏感，加农历日期显示（库 `lunar-calendar`）

**工作量**：1 天。

---

## P1.9 Toast 队列

**当前**：Toast 用单个 state，新 Toast 直接覆盖旧的。如果连续打卡 3 次，前两次的 Toast 用户根本没看到。

**修复**：改成队列：

```ts
const [toasts, setToasts] = useState<ToastState[]>([]);

const showToast = (...) => {
  const id = Date.now();
  setToasts(prev => [...prev, { ...new, id }]);
  setTimeout(() => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, 5000);
};
```

UI 上 Toast 垂直堆叠，最多显示 3 条，超出的等待。

**工作量**：半天。

---

## P1.10 表单自动保存

**当前**：还没真表单。但**未来加表单时**，老年用户填到一半被电话打断，回来全没了 → 灾难。

**约定**：所有多字段表单必须做 draft 自动保存到 localStorage，下次打开恢复。

**工作量**：未来加表单时一并做。

---

## P1.11 单元测试 —— 给 `lib/utils.ts` 加测试

**当前**：`computeStreak` `recentDailyAdherence` `getSlotStatus` 这些纯函数，没有测试。改一改就可能算错家属看到的「连续打卡 12 天」。

**修复**：装 Vitest，给 `lib/utils.ts` 写测试。

```ts
// lib/utils.test.ts
import { describe, it, expect } from 'vitest';
import { computeStreak, getSlotStatus } from './utils';

describe('computeStreak', () => {
  it('returns 0 for empty taken map', () => {
    expect(computeStreak(meds, {})).toBe(0);
  });
  it('counts consecutive complete days', () => {
    // ... fixtures
  });
});
```

**工作量**：1 天。

---

# P2 · 锦上添花的事

## P2.1 真正的健康教练（接 LLM）

**当前**：Coaching 卡里的「把午餐后用药提醒提前 8 分钟」是死的。

**目标**：调用 Claude API（或国内合规的智谱/通义），基于用户最近 30 天的用药数据生成**真实**建议。

**Prompt 思路**：
```
你是一位关怀老年慢病患者的健康助手。
基于以下数据，给出一条今日个性化建议：
- 最近 30 天每日打卡时间分布
- 漏服记录
- 库存变化
要求：温柔、不焦虑、可执行、≤30 字。
```

**工作量**：3 天（含 Prompt 工程 + 反馈循环）。

---

## P2.2 多模态：声音

> 你的 user preferences 写明 **「专注音频 声音」** —— 这个方向你最熟。

提醒声音设计成：
- 不同时段（早/午/晚/睡前）不同音色
- 老年人偏好的频段（避免高频）
- 自然元素：木鱼、风铃、清水声、轻笛
- 长度 1.5 秒，渐入渐出，不要突然
- 触发后开始播放，用户进入 App 看到时已经听了一段

技术：Web Audio API + 自录素材库。

**和 PrimaryAction 的「30 秒放松模式」整合**：
- 弹窗时同步播放呼吸引导（吸气-停顿-呼气，4-7-8 法）
- 闭着眼也知道节奏

**工作量**：5-7 天（含录音/调音）。

---

## P2.3 家属端独立视图

**当前**：`FamilyGuard.tsx` 是「李阿姨」视角看「我授权了谁」。

**未来**：家属用同一套 App，但登录后看到的是「妈妈的用药情况」**只读看板**：
- 今日完成进度
- 7 天依从率趋势
- 库存预警
- 一键发关心消息（语音 / 文字）

权限逻辑：
- 患者本人：完整功能
- 家属：只读 + 发消息 + 接通知
- 医生（未来）：只读 + 调整处方建议

**工作量**：1-2 周（含权限设计）。

---

## P2.4 数据可视化深化

`Insights.tsx` 现在的柱状图是手工 div。可以升级到 [`recharts`](https://recharts.org/) 或 [`visx`](https://airbnb.io/visx/)：
- 7 天 → 30 天 → 90 天切换
- 时段热力图（哪个时段最容易漏）
- 月度对比环形图

**工作量**：3 天。

---

## P2.5 医生端报告自动生成 PDF

「分享给医生」按钮当前只是 Toast。

**目标**：生成一个真 PDF 报告，包含：
- 患者基本信息
- 30 天打卡汇总
- 异常事件（漏服、暂停、库存中断）
- 不良反应记录（未来字段）

技术：[`@react-pdf/renderer`](https://react-pdf.org/) 直接 React 组件生成 PDF。

**工作量**：2 天。

---

## P2.6 离线优先（Offline First）

老年家中 WiFi 不稳。当前断网即不可用（字体加载、原本路由都依赖网络）。

**修复**：完整 PWA + Service Worker 缓存策略。
- 字体本地化（不走 Google Fonts）
- 图标 SVG 内联
- 接入 IndexedDB 替代 localStorage（更大容量、支持索引）

**工作量**：1 周。

---

## P2.7 微交互动效升级

当前动效列表：
- ✅ Toast 滑入
- ✅ Modal 缩放进入
- ✅ 当前时段 dot 脉冲
- ✅ 呼吸圆形

**可以加但要克制**（设计系统说「克制」）：
- 打卡完成时，时段那一行 fade-out + collapse 到完成区
- 数字变化（如库存 -1）从 28 滚动到 27
- 进度条到 100% 时的「完成」一闪（金色）

技术：用现有 CSS keyframes 即可，不要为了一个动效装 framer-motion。

**工作量**：3 天。

---

## P2.8 智能算法：漏服预测

**目标**：基于历史 30 天，预测「下个时段大概率漏」，提前 30 分钟提醒。

简单实现：
```
对每个时段，统计过去 30 天的漏服率
若漏服率 > 30%，主动在该时段前 30 分钟弹「温柔预警」
```

复杂版：用线性回归 / 决策树看是否周末/节假日有规律。

**工作量**：2-3 天（数据建模 + UI 提示）。

---

## P2.9 多用户场景（一户多人）

老人家里可能多人同时管理：自己 + 配偶。

**模式**：单设备多 Profile 切换，Topbar 头像点开切换「李阿姨 / 张伯伯」。

**工作量**：3 天。

---

# 该如何排期？

如果只能挑 **3 件事先做**，建议：

1. **P0.4 屏幕阅读器测试** —— 立刻能发现一堆问题，最高 ROI
2. **P0.2 触控目标修整** —— 1 天搞定，老人直接受益
3. **P1.3-A Web Push 通知** —— 解决「为啥要打开 App」的根本问题

如果是想做 **作品集 demo**：

1. **P1.5 夜间模式** —— 视觉冲击力强，截图好看
2. **P2.1 LLM 教练** —— 是当下最容易讲故事的点
3. **P2.2 音频提醒** —— 你的强项，差异化

如果目标是 **真上线给真人用**：

按 P0 全部 → P1.1 表单 → P1.3-A 推送 → P1.4 移动端的顺序。

---

# 风险提醒

1. **隐私法规**：一旦上线给真人用，「李阿姨吃了什么药」是医疗健康信息，国内属于敏感个人信息。需要：
   - 隐私政策页面
   - 用户协议
   - 数据出境合规（如果用 Vercel / Supabase 海外服务）
   - 国内还要考虑互联网医疗相关备案

2. **不能替代医嘱**：所有 UI 文案都要避免「建议您服用」这种用词，必须是「按医嘱您应该……」。打官司就是这种细节。

3. **依赖膨胀**：每加一个 npm 包都要在 `PROJECT.md` 的「依赖变更日志」记一笔。Bundle size 超过 500KB 时停下来盘一遍。

4. **「老人友好」≠「功能简陋」**：克制是对的，但不要因为「老人不需要」而砍掉所有进阶功能 —— 真实老年用户中也有大量精通数字的。提供「简单模式 / 完整模式」开关比一刀切更尊重用户。
