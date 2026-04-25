# MedGuard · 项目说明文档

> 一个慢病用药管理界面原型 · HCI 课题 / 个人作品集
>
> 文档版本 1.0 · 项目代码版本 v2.0 · 编写于 2026-04

---

## 0. 这份文档要解决什么

之前一次次踩到「Tailwind v3 / v4 配置不一致」的坑，根本原因是没有一个权威的版本说明。这份文档**就是权威**：未来任何人（包括你自己半年后）打开项目，先看这份；任何依赖、任何配置文件、任何不能动的红线，写在这里。

如果发现实际代码和这份文档对不上 —— **以代码为准、然后立刻更新这份文档**，不要相信旧文档。

---

## 1. 技术栈（锁定版本）

### 运行时

| 项目 | 版本 | 说明 |
|---|---|---|
| Node.js | ≥ 18.18 | Next 15 最低要求 |
| 包管理器 | npm（推荐）/ pnpm / yarn 任选 | 项目用 npm，混用会乱 |
| 操作系统 | macOS / Linux / Windows | 当前在 macOS 测试 |

### 应用框架

| 包 | 版本 | 用途 |
|---|---|---|
| `next` | `^15.0.0` | React 框架 + App Router |
| `react` | `^18.3.0` | UI 库 |
| `react-dom` | `^18.3.0` | DOM 渲染 |
| `typescript` | `^5.6.0` | 类型系统 |

### 样式系统 ⚠️ 关键

**当前项目使用 Tailwind CSS v4**，**不要降级到 v3**。

| 包 | 版本 | 必须 |
|---|---|---|
| `tailwindcss` | `^4.0.0` | ✅ |
| `@tailwindcss/postcss` | `^4.0.0` | ✅ v4 把 PostCSS 插件拆出来了，必须装这个 |
| `postcss` | `^8.4.49` | ✅ |

**v4 和 v3 的区别（一次说清，以后不再纠结）：**

| 维度 | v3（不用） | v4（当前） |
|---|---|---|
| 入口 CSS | `@tailwind base; @tailwind components; @tailwind utilities;` | `@import "tailwindcss";` |
| 主题配置文件 | `tailwind.config.ts`（必须） | **不存在**，主题写在 CSS 里的 `@theme` 块 |
| PostCSS 插件 | `tailwindcss: {}` | `"@tailwindcss/postcss": {}` |
| 配置文件后缀 | `.js` 或 `.ts` 都行 | 项目里用 `.mjs`（ESM）|

**红线**：
- 别在项目里建 `tailwind.config.ts`，v4 不读它，建了也是烂尾文件
- 别把 `globals.css` 顶部那行 `@import "tailwindcss";` 改成 `@tailwind ...`，会立刻报「PostCSS plugin moved」错误
- 别在 `package.json` 里同时出现 `tailwindcss@3.x` 和 `@tailwindcss/postcss`，二者不兼容

### 图标

| 包 | 版本 | 用途 |
|---|---|---|
| `lucide-react` | `^0.460.0` | 整套图标库，全项目统一 strokeWidth=1.5 |

### 字体

通过 Next.js 的 `next/font/google` 自托管加载，三套：

- **Noto Sans SC**（300 / 400 / 500）— 正文
- **Noto Serif SC**（300 / 500）— 中文标题
- **DM Serif Display**（400 italic + normal）— 英文展示数字与微标签

字体加载在 `app/layout.tsx`，不要额外引入其它字体；多一种字体就多一档视觉噪声。

### 没有用什么

为了避免引入复杂度，下面这些**都没装**：

- ❌ Framer Motion / GSAP 等动画库 — 当前所有动效用 CSS keyframes 实现
- ❌ shadcn / Radix UI / Headless UI — 当前 Modal/Toast 自写
- ❌ Zustand / Redux / Jotai — 状态用 React `useState` + localStorage
- ❌ React Query / SWR — 当前没有真后端
- ❌ Sass / Less / styled-components — 用 Tailwind v4 + 原生 CSS 变量

> **如果未来要加这些，先在这份文档的「依赖变更」一节说明原因**。慢慢加，不要一上来全堆。

---

## 2. 项目结构

```
medguard-v2-final/
├── app/
│   ├── globals.css        ← 设计 token + 工具类 + @theme（核心配置）
│   ├── layout.tsx         ← 字体注入 + HTML 骨架
│   └── page.tsx           ← 主入口（5 个一级页签编排 + Modal/Toast 状态）
│
├── components/            ← 9 个组件，每个对应规范的一个区块
│   ├── Topbar.tsx           顶部导航
│   ├── PrimaryAction.tsx    Hero 主角区（72px 大数字）
│   ├── InfoCards.tsx        4 等分数据概览
│   ├── Timeline.tsx         今日服药时间线
│   ├── MedicationGrid.tsx   药品列表 + 筛选
│   ├── FollowupCalendar.tsx 续方复诊（日历 + 三联卡片）
│   ├── FamilyGuard.tsx      家属守护
│   ├── Insights.tsx         健康洞察
│   ├── Modal.tsx            通用弹窗
│   └── Toast.tsx            通用提示
│
├── lib/
│   ├── types.ts           ← 全部类型定义
│   ├── data.ts            ← 演示数据（药品、时段、风险）
│   ├── utils.ts           ← 工具函数（依从率、连续打卡、状态判定）
│   └── storage.ts         ← localStorage 封装
│
├── public/                ← 静态资源（目前空）
│
├── package.json           ← 依赖锁定（不要随手改）
├── postcss.config.mjs     ← PostCSS 配置（v4 关键）
├── tsconfig.json          ← TypeScript 配置
├── next.config.mjs        ← Next 配置
└── README.md              ← 入门指南
```

**总代码量**：约 3950 行（含 CSS 365 行 + TS/TSX 约 3580 行）。

---

## 3. 启动 / 开发 / 构建

```bash
# 第一次
npm install

# 开发
npm run dev          # 默认 http://localhost:3000
                     # 修改文件自动热重载
                     # Ctrl + C 停止

# 类型检查（不改任何文件，纯检查）
npx tsc --noEmit

# 生产构建
npm run build
npm run start        # 跑 build 后的产物，端口同样 3000
```

**重要**：
- 项目不需要 `.env` 文件 —— 没有任何后端配置
- 数据全部存在浏览器的 `localStorage`，清浏览器缓存就清空数据
- 第一次跑 `npm install` 时如果 Google Fonts 拉不下来（公司/校园网常见），换网络环境再试，目前没做离线 fallback

---

## 4. 设计系统（v2.0）

完整规范见原始的 `MedGuard_Design_System.md`。这里只列**代码里实际使用的部分**。

### 4.1 颜色 token（写在 `globals.css` 的 `:root` 里）

```css
/* 背景三档 */
--bg:   #ffffff;
--bg-2: #f6f6f4;
--bg-3: #f0ede6;

/* 文字四档 */
--text-1: #1a1a1a;   /* 主文字 */
--text-2: #4a4a4a;   /* 次要文字 */
--text-3: #8a8a8a;   /* 辅助文字 */
--text-4: #b8b8b8;   /* 占位/禁用 */

/* 边框两档 */
--border:        #e8e4dc;
--border-strong: #c8c4bc;

/* 主色 · 赤陶橙（用药状态、行动按钮） */
--accent:      #b86b4f;
--accent-deep: #9a5339;
--accent-soft: #e8c4b1;
--accent-bg:   #fdf0e8;

/* 辅色 · 艾草绿（成功、稳定） */
--sage:      #7d8a6e;
--sage-soft: #cfd4c0;
--sage-bg:   #f0f2ea;

/* 强调 · 老铜金（教练、报告） */
--gold:    #a8864a;
--gold-bg: #f7eed6;

/* 状态 */
--danger:    #a85444;
--danger-bg: #fdf0ee;
--warn:      #c89960;
--ok:        #7a9070;
```

**规则**：
- 任何颜色都必须从这个 token 表里取，不准在组件里写 `#xxx`
- Tailwind 工具类（如 `bg-bg`、`text-accent`、`border-sage`）通过 `@theme inline` 块自动从这些 CSS 变量生成

### 4.2 字号系统（严格 4 档 + 1 微标签）

| 工具类 | 大小 | 字体 | 用途 |
|---|---|---|---|
| `.t-display` | 72px | DM Serif italic | Hero 大数字（桌面） |
| `.t-display-mobile` | 48px | DM Serif italic | Hero 大数字（移动） |
| `.t-title` | 28px | Noto Serif SC light | 区块/卡片主标题 |
| `.t-title-mobile` | 22px | Noto Serif SC light | 移动端标题 |
| `.t-body` | 14px | Noto Sans SC light | 正文 |
| `.t-aux` | 12px | Noto Sans SC light | 注释、时间 |
| `.t-micro` | 11px DM Serif italic, letter-spacing 0.22em | DM Serif italic | 章节英文标 |

**红线**：不要再在组件里写 `text-[36px]`、`text-[18px]` 这种自定义字号。需要新尺寸时，先问自己「现有 4 档真的解决不了？」—— 99% 的情况都能。

### 4.3 间距（8 的倍数）

只用：`4 / 8 / 12 / 16 / 24 / 32 / 40 / 48 / 64` px。

**红线**：避免 5、7、11、13 这种「凭手感拍脑袋」的数字。

### 4.4 圆角

只有两个值：
- `0` —— 默认所有矩形（卡片、按钮、输入框）
- `999px` —— 装饰圆点和开关把手

**红线**：不要 `rounded-md` `rounded-lg` `rounded-xl`。

### 4.5 阴影

**没有**。所有视觉层次用 1px 边框、底色变化、空间留白完成。

唯一例外：时间线节点 `.tl-dot.current` 的 4px 同色光晕（用 `box-shadow` 实现，但这是「光晕」不是「阴影」）。

### 4.6 按钮（只有 3 种）

| 类组合 | 视觉 | 用途 |
|---|---|---|
| `.btn .btn-primary` | 黑底白字，hover 变赤陶橙 | 全屏唯一主行动 |
| `.btn .btn-outline` | 透明底 + 1px 灰边 | 次行动 |
| `.btn .btn-danger` | 透明底 + 灰边，hover 变红 | 危险操作（删除、重置） |

**红线**：不要再发明第 4 种按钮样式。

### 4.7 组件类（在 globals.css 里）

`.tag` `.split-grid` `.section-head` `.progress-track` `.progress-fill` `.tl-dot` `.numeric` `.fade-in` `.pulse-dot` `.breathe` `.toast-enter` `.modal-in` `.backdrop-in` `.hairline`

每个的 CSS 都很短，看不懂直接 `Cmd+F` 在 globals.css 里搜。

---

## 5. 应用架构

### 5.1 状态管理

**全部状态都在 `app/page.tsx` 顶层用 `useState` 管理**，组件通过 props 接收：

```ts
const [activePage, setActivePage]   // 当前页签
const [meds, setMeds]               // 药品列表
const [takenMap, setTakenMap]       // 打卡记录 Record<日期key, 时段[]>
const [modal, setModal]             // 弹窗类型
const [toast, setToast]             // 提示信息
```

**为什么不用 Context / Zustand**：
- 组件树浅，prop drilling 不严重
- 状态种类少，5 个全局值
- 提前引入框架是过度工程

**什么时候应该升级**：
- 状态种类超过 10 个
- 出现两个以上"中间组件需要透传"的链
- 多人协作，文件层级超过 3 层

### 5.2 数据持久化

只用 `localStorage`，封装在 `lib/storage.ts`。两个 key：

- `medguard_meds_v2` —— 药品列表
- `medguard_taken_v2` —— 打卡记录

**红线**：
- 改了 `Medication` 类型时，要么改 key（`v2` → `v3`）让旧数据自然失效，要么写迁移函数；不要让旧 schema 的数据带着新代码跑出错
- 不要把敏感信息（医生姓名以外的真实身份）放进 localStorage
- 任何 storage 失败都要 try/catch（已经做了）

### 5.3 时间逻辑

时间相关的判断**全部**在 `lib/utils.ts`，组件不要自己 new Date。关键函数：

- `getSlotStatus(hhmm, done)` —— 根据当前时间和打卡状态返回 `done | current | upcoming | overdue`
- `minsUntil(hhmm)` —— 距离某时刻的分钟数（正数=未来）
- `computeStreak(meds, takenMap)` —— 连续完成打卡的天数
- `recentDailyAdherence(meds, takenMap, days)` —— 近 N 天的依从率数组

`PrimaryAction` 里有个 `setInterval(... 30000)` 每 30 秒重算一次状态。这是为了让"距离下次用药 12 分钟"这种文案不会卡住。如果以后页面变多，可以提到 page.tsx 顶层做一个全局 tick context。

---

## 6. 已知限制 / 该意识到的「债」

### 6.1 没有真实后端
- 所有数据演示用，刷新设备/换浏览器就没了
- 没有用户系统，所有人共享同一份"李阿姨"演示账号
- 家属守护、医生分享报告等功能只是 UI 流程，按钮点了也不真发送

### 6.2 没有写测试
- 没有单元测试（Vitest / Jest）
- 没有 E2E 测试（Playwright）
- 改 `lib/utils.ts` 时只能靠手工点击验证，容易引入 regression

### 6.3 国际化未做
- 中文写死在组件里
- 日期格式假设了 `yyyy-mm-dd`
- 货币、单位「片」「次」中文写死

### 6.4 移动端只是「能看」，不是「好用」
- 当前断点用 `max-sm` `max-lg`，桌面优先
- 触控目标尺寸**没有系统性审查**（按规范应该 ≥ 44×44）
- 没做手势支持（左滑撤销打卡这类）
- 没有原生 App 的安装提示（PWA）

### 6.5 无障碍只做了基础
- `aria-label` 加在了图标按钮上
- `role="dialog"` `aria-modal` 加在了 Modal 上
- **没做**：键盘焦点陷阱（Modal 内 Tab 会跑出去）、屏幕阅读器实测、色弱模拟

### 6.6 性能没优化
- 没做 code splitting（单页应用，初次加载全部组件）
- 字体没用 `display=block`（中文字体 600KB+，首屏可能闪一下）
- 图标库用的全量 import（lucide-react 支持 tree-shaking，但需要确认 bundler 真的去掉了未用图标）

### 6.7 类型边界
- `lib/types.ts` 用了 `Medication.color: string`，按约定该填 CSS 变量字符串，但**类型系统不阻止你填 `#hexvalue`**。未来想严格化可以改成模板字面量类型 `var(--${string})`。

---

## 7. 开发约定（写代码时贴个便利贴）

1. **新增组件前**先看现有 9 个组件中有没有可复用的；不要为了样式微调新建组件
2. **新增颜色前**先看 `:root` 里 token 够不够用；不够再加 token，不要直接写 hex
3. **新增字号前**先想能不能用现有 4 档解决；解决不了写在文档「字号系统」里再加一档
4. **新增按钮样式前**先用 `.btn-primary` / `.btn-outline` 试试
5. **新增依赖前**先看「没有用什么」那一节；确实需要再装，并在这份文档里加一行说明
6. **改 `lib/utils.ts` 后**手工跑一遍：今日打卡 → 撤销 → 全部完成 → 重置数据 → 切到药品页 → 修改库存
7. **任何 PR / commit**改了配置文件（`postcss.config.mjs` / `package.json` / `globals.css` 顶部），都要在 commit message 里写明「为什么」

---

## 8. 依赖变更日志

| 日期 | 变更 | 原因 |
|---|---|---|
| 2026-04 | 初始化 | Next 15 + React 18 + Tailwind v4 |
| 2026-04 | `framer-motion` 移除 | 用 CSS keyframes 替代，减小 bundle |
| 2026-04 | Tailwind v3 → v4 | v4 性能更好，配置更简单（CSS-first） |

未来每次 `npm install <new-package>` 后在这里加一行。

---

## 9. 联系与归属

- 项目作者：trusoegn
- 课题：HCI 慢病用药交互设计
- 设计规范：`MedGuard_Design_System.md`（独立文件）
- 后续路线图：见 `ROADMAP.md`
