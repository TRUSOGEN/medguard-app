# MedGuard · 设计规范
## Design System v2.0 · Stripe-Inspired · 2026

---

## 一、设计哲学

### 核心原则

**1. 信息权重系统（Visual Weight Hierarchy）**
每一屏最多只有一个"视觉主角"。用户的眼睛应该在 0.3 秒内知道该看哪里。所有其他元素都是配角，为主角让路。

**2. 密度渐变（Density Gradient）**
页面从上到下密度递增：Hero 区最稀疏（大字 + 大留白），中部适中（数据行），底部最紧凑（列表 + 操作）。这创造了"呼吸感"，避免平铺直叙。

**3. 减法设计（Subtraction First）**
每次加入一个元素前，先问：去掉它会怎样？如果去掉没有损失，就不加。边框、背景色、图标——全都先试着去掉。

**4. 系统感（Systematic Consistency）**
颜色只有一套，字号只有四档，按钮只有两种，间距只有一套倍数关系。设计感来自一致，不来自多样。

---

## 二、色彩系统

### 基础色板

```
/* 背景层（从亮到暗）*/
--bg:         #ffffff   纯白，主背景
--bg-2:       #f6f6f4   极浅暖灰，用于悬停、区块
--bg-3:       #f0ede6   浅米，用于低优先级区域

/* 文字层（从重到轻，4 层）*/
--text-1:     #1a1a1a   主要文字，标题，数据
--text-2:     #4a4a4a   次要文字，描述，标签
--text-3:     #8a8a8a   辅助文字，时间，提示
--text-4:     #b8b8b8   最弱文字，占位，装饰

/* 分割线 */
--border:       #e8e4dc   默认细线（1px）
--border-strong: #c8c4bc  强调细线（hover、激活状态）

/* 主色 · 赤陶橙（低饱和暖橙）*/
--accent:     #b86b4f   主要强调色（CTA、当前状态、警告）
--accent-deep: #9a5339  深一档（hover、pressed）
--accent-soft: #e8c4b1  浅一档（背景染色）
--accent-bg:   #fdf0e8  极浅背景（轻提示区域）

/* 辅色 · 艾草绿（雾感低饱和绿）*/
--sage:        #7d8a6e  成功、完成、健康状态
--sage-soft:   #cfd4c0  浅绿（背景）
--sage-bg:     #f0f2ea  极浅绿（轻提示）

/* 强调 · 老铜金 */
--gold:        #a8864a  次要强调，数字高亮，特殊提示
--gold-bg:     #f7eed6  极浅金（背景）

/* 状态色 */
--danger:      #a85444  错误、高风险（与 accent 区分：danger 更红）
--warn:        #c89960  警告、中等风险
--ok:          #7a9070  正常、安全（接近 sage）
```

### 颜色使用规则

**规则 1：饱和度克制**
所有颜色饱和度控制在 30% 以下。不用纯红（#ff0000）、纯蓝（#0000ff）。颜色应该像纸张染料，而不是霓虹灯。

**规则 2：最多同时出现 3 种颜色**
一个页面/组件里，accent + sage + 一个状态色。超过 3 种颜色会让视觉混乱。

**规则 3：颜色不传达唯一信息**
不能只靠颜色区分状态（考虑色盲用户）。颜色必须配合图标、文字、位置共同传达信息。

**规则 4：白底为王**
背景永远是白色或极浅暖灰。黑色背景只用于少数特殊强调卡片（如 Coaching 黑卡、续方报告）。

---

## 三、字体系统

### 字体家族

```
主字体:   Noto Sans SC    中文无衬线，用于正文、UI 文字
衬线字体: Noto Serif SC   中文衬线，用于标题、重要信息
展示字体: DM Serif Display 英文展示斜体，用于数字、英文标签、装饰
```

### 字号系统（只有 4 档）

```
展示级  72px  DM Serif Display  italic   · 用于页面主角数字（时间、核心数据）
标题级  28px  Noto Serif SC    light    · 用于区块标题、卡片主标题
内容级  14px  Noto Sans SC     light    · 用于正文、药品名称、描述
辅助级  12px  Noto Sans SC     light    · 用于剂量、时间、标签、注释
```

附加：
```
微标签  11px  DM Serif Display  italic  letter-spacing: 0.22em  · 用于章节编号、分类标签（全大写英文）
```

### 字重使用规则

```
font-weight: 100  Thin    · 不单独使用，太细
font-weight: 300  Light   · 全局默认正文字重
font-weight: 400  Regular · 用于需要稍微强调的正文
font-weight: 500  Medium  · 用于按钮文字、重要数据
font-weight: 700  Bold    · 慎用，只在需要最强对比时
```

**核心原则：用字号差异创造层次，而不是字重差异。**
72px light 比 14px bold 更有力量感。

### 行高与字间距

```
展示数字: line-height: 1.0   letter-spacing: -0.02em  （紧凑）
标题文字: line-height: 1.25  letter-spacing: -0.01em  （略紧）
正文内容: line-height: 1.65  letter-spacing: 0.005em  （舒适）
微标签:   line-height: 1.0   letter-spacing: 0.22em   （超宽松）
```

---

## 四、间距系统

### 基础单位：8px

所有间距都是 8 的倍数：

```
4px   · 组件内紧凑间距（图标与文字之间）
8px   · 小间距（chip 内边距、标签间距）
12px  · 内容间距（列表行间距）
16px  · 标准间距（卡片内边距小）
24px  · 内容块间距
32px  · 区块间距（section 之间）
40px  · 页面侧边距
48px  · 大区块间距
64px  · Hero 区上下内边距
```

### 留白使用原则

**越重要的内容，留白越大。**

- Hero 主角区：上下各 64px
- 次要数据区：上下各 32px  
- 列表行：上下各 12-16px
- 标签/按钮内边距：上下 8-12px，左右 14-20px

**不要"填满"空间。** 大块空白不是浪费，是给用户视线的休息处。

---

## 五、布局系统

### 页面结构

```
最大宽度: 1100px
侧边距:   40px（桌面）/ 20px（移动）
```

### 网格规则

**不用"卡片网格"**——不要把所有内容都放进等高等宽的卡片盒子里。

**用"行列分割"代替卡片：**
- 水平分割用 `1px solid var(--border)` 线
- 垂直分割用 `1px solid var(--border)` 线
- 多列并排时，用 `gap: 1px; background: var(--border)` 做分隔（子元素背景白色，缝隙即为分割线）

### 布局层次

```
第一层：Hero 区（全宽，双列：左侧主角内容 + 右侧操作）
第二层：数据概览行（四等分，无卡片，只有分割线）
第三层：时间线（全宽，三列：时间 + 节点 + 内容 + 操作）
第四层：底部信息区（双列，用分割线隔开）
```

### 列比例

```
Hero 双列:    1fr : 320px（内容占多，操作定宽）
底部双列:     1fr : 1fr（均等）
时间线四列:   88px : 28px : 1fr : auto（时间定宽，内容弹性，按钮自适应）
```

---

## 六、组件规范

### 6.1 按钮（只有 2 种）

**主按钮（Primary）**
```css
background: var(--text-1)     深色底
color: #ffffff
border: none
padding: 16px 20px
font-size: 14px
font-weight: 400
border-radius: 0              无圆角
transition: background .15s

hover: background: var(--accent)   hover 变为主色
active: transform: translateY(1px) 轻微下压反馈
```

**次按钮（Secondary / Outline）**
```css
background: transparent
color: var(--text-2)
border: 1px solid var(--border)
padding: 12px 18px
font-size: 13px
font-weight: 300
border-radius: 0

hover: border-color: var(--text-2), color: var(--text-1)
```

**禁止使用：**
- 渐变按钮
- 带图标装饰的大圆角按钮
- 超过 2 种视觉风格的按钮
- 大面积彩色按钮（除特殊强调场景）

### 6.2 标签/徽章（Tag）

```css
display: inline-flex
align-items: center
padding: 3px 8px
font-size: 11px
font-weight: 400
letter-spacing: 0.08em
border-radius: 0              无圆角（方形标签更有设计感）
```

颜色变体：
```
默认:   background: var(--bg-2),  color: var(--text-3)
强调:   background: var(--accent-bg), color: var(--accent)
成功:   background: var(--sage-bg), color: var(--sage)
警告:   background: var(--gold-bg), color: var(--gold)
危险:   background: #fdf0ee, color: var(--danger)
```

### 6.3 分割线

```css
/* 水平线 */
height: 1px
background: var(--border)
border: none
margin: 0

/* 不用 <hr> 默认样式，用 div 或 border-bottom */
```

### 6.4 数据概览格（Stat Cell）

**不用卡片包裹，直接放在分割线网格中：**

```
结构：
  标签行    11px 大写英文，text-3 颜色
  数值行    展示级字号，主色或强调色
  说明行    12px，text-3
  进度条    2px 高，border 底色，fill 颜色表示状态
```

### 6.5 时间线行（Timeline Row）

```
四列网格: [时间] [节点] [内容] [操作]

时间: DM Serif Display 22px
  · 已完成 → text-4（很浅）
  · 当前   → accent（橙）
  · 未来   → text-1（深）

节点圆点: 8px 圆
  · 已完成 → sage 绿
  · 当前   → accent 橙，带 box-shadow 光环
  · 未来   → border 灰

按钮:
  · 当前   → accent 实心按钮
  · 已完成 → sage 浅色背景
  · 未来   → outline 空心
```

### 6.6 药品列表行（Medication Row）

```
结构: [色点] [药名] — — — [剂量]
      6px圆点   14px text-1    12px text-3

中间用 flex 撑开，两端对齐
上下用 border-bottom: 1px solid var(--border) 分隔
padding: 11px 0
```

### 6.7 章节标题（Section Header）

```
结构:
  微标签   "SECTION 01"   DM Serif Display italic 10px text-4 letter-spacing 0.22em
  主标题   "今日服药时间线"  Noto Serif SC 20px light
  右侧元信息  "1/4 个时段完成"  12px text-3

用 border-bottom 分隔，不用背景色块
```

### 6.8 Toast 通知

```
位置: 右上角固定，top: 24px, right: 24px
宽度: 280-380px
背景: white
边框: 1px solid var(--border)
左侧色条: 3px 实色（success=sage，warn=gold，error=danger）
圆角: 0

进场动画: 从上方 -20px 滑入 + scale(0.95→1)
持续时间: 2.8 秒后消失
```

### 6.9 Modal 弹窗

```
遮罩: rgba(26,26,26, 0.3) + backdrop-blur(4px)
内容区: white, 无圆角
顶部色条: 3px accent
最大宽: 500px
内边距: header 28px / body 24px
ESC 关闭: 必须支持
锁定滚动: 必须（overflow: hidden on body）

进场动画: translateY(16px→0) + scale(0.96→1)
```

---

## 七、动效规范

### 动效哲学
**动效是信息，不是装饰。** 每个动效都应该帮助用户理解"什么变了"或"在哪里"。

### 时长与缓动

```
即时反馈（按钮 hover、颜色变化）: 150ms  ease
状态变化（完成打卡、切换）:        250ms  ease
页面进入:                          400ms  cubic-bezier(0.22, 1, 0.36, 1)
数值动画（进度条）:                 600ms  cubic-bezier(0.22, 1, 0.36, 1)
弹窗进场:                          350ms  cubic-bezier(0.22, 1, 0.36, 1)
Toast 进场:                        400ms  cubic-bezier(0.22, 1, 0.36, 1)
```

### 具体动效清单

**页面切换**
```css
animation: fadeIn 400ms ease;
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

**脉动提醒点（当前时段）**
```css
animation: pulse 2s ease-in-out infinite;
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%      { opacity: 0.35; transform: scale(1.4); }
}
```

**呼吸圆（放松模式）**
```css
animation: breathe 4s ease-in-out infinite;
@keyframes breathe {
  0%, 100% { transform: scale(0.92); opacity: 0.65; }
  50%      { transform: scale(1.08); opacity: 1; }
}
```

**进度条入场**
```css
transition: width 600ms cubic-bezier(0.22, 1, 0.36, 1);
```

**按钮点击下压**
```css
:active { transform: translateY(1px); }
```

### 禁止的动效
- 旋转动画（除加载中）
- 弹跳动画（过于俏皮，不符合医疗专业感）
- 复杂的 3D 变换
- 超过 800ms 的常规动效（用户会等待）
- 滚动触发的视差效果（老年用户不友好）

---

## 八、图标使用规范

### 图标库：Lucide React

**尺寸规范：**
```
导航图标:   20px  strokeWidth: 1.5
内容图标:   16px  strokeWidth: 1.5
小型图标:   14px  strokeWidth: 1.5
装饰图标:   12px  strokeWidth: 1.5
```

**strokeWidth 统一用 1.5**，不要用默认的 2（太粗）。

**颜色：**
- 跟随文字颜色（color: inherit）
- 状态图标用对应状态色
- 不要给图标单独加背景圆

**使用原则：**
- 图标必须配合文字使用（老年用户不能靠图标识别功能）
- 装饰性图标慎用（只用有信息量的图标）
- 同一区域图标风格必须统一（都用 outline，不混用 fill）

---

## 九、状态设计

### 打卡时段四种状态

| 状态 | 时间颜色 | 节点 | 按钮 | 药名 |
|------|---------|------|------|------|
| done 已完成 | text-4 浅灰 | sage 绿点 | sage 浅底 | 删除线 + 半透明 |
| current 当前 | accent 橙 | accent 橙点 + 光晕 | accent 实心 | 正常 |
| overdue 延迟 | danger 红 | danger 红点 + 光晕 | danger 实心 | 正常 + 警示 |
| upcoming 未来 | text-1 深色 | border 灰点 | outline 空心 | 正常 |

### 库存风险三级

| 等级 | 天数 | 颜色 | 说明文案 |
|------|------|------|---------|
| 安全 | >14天 | sage | "库存充足" |
| 警告 | 8-14天 | gold | "建议关注" |
| 危险 | ≤7天 | danger | "需要续方" |

### 智能评分等级

| 分数 | 等级 | 颜色 | 文案 |
|------|------|------|------|
| 85-100 | 优秀 | sage | "表现优秀" |
| 70-84 | 良好 | gold | "良好状态" |
| <70 | 待改进 | accent | "仍可改进" |

---

## 十、响应式规范

### 断点

```
桌面:  > 1024px   三列/四列布局
平板:  768-1024px 双列布局，部分折叠
手机:  < 768px    单列，导航折叠到底部
```

### 移动端适配规则

1. Hero 的 72px 大数字缩小到 48px
2. 双列 Grid 改为单列 Stack
3. 时间线四列改为三列（隐藏节点列）
4. 导航折叠到 header 下方一行
5. 按钮改为全宽（width: 100%）
6. 侧边距从 40px 缩小到 20px

### 触摸目标尺寸（老年用户特别注意）

```
最小可点击区域: 44px × 44px
推荐按钮高度:   48px（比 Web 标准更大）
列表行高:       min 48px（便于点击）
```

---

## 十一、无障碍规范

### 对比度要求

```
正文文字（text-1 on white）:  对比度 > 13:1  ✅ 超过 AA
次要文字（text-2 on white）:  对比度 > 7:1   ✅ 达到 AAA
辅助文字（text-3 on white）:  对比度 > 4.5:1 ✅ 达到 AA
注意：text-4 仅用于装饰，不用于传达信息
```

### 键盘可访问性

- 所有交互元素支持 Tab 导航
- Modal 弹窗支持 ESC 关闭
- 焦点环：`outline: 2px solid var(--accent); outline-offset: 2px`
- 打卡操作支持回车确认

### 屏幕阅读器

- 所有图标按钮必须有 `aria-label`
- 状态变化后更新 `aria-live` 区域
- 进度条使用 `role="progressbar"` + `aria-valuenow`

---

## 十二、文案规范

### 中英文混排规则

```
章节编号:  全大写英文，DM Serif Display italic，12px
            "SECTION 01"  "NEXT MEDICATION"  "ALL DONE TODAY"

主要内容:  中文
数据标注:  数字 + 中文单位（不加空格）：8天、92%、3种
医学术语:  中文 + 括号英文（如有必要）
```

### 文案语气

- **称呼用"您"**，不用"你"（面向老年用户）
- **成功提示要正面**："已完成" 而非 "操作成功"
- **风险提示要温和**："建议关注" 而非 "警告！"
- **避免技术术语**：用"药品剩余天数"不用"库存量"
- **鼓励性语言**：打卡完成后说"真棒！家人也看到了您的进度"

### 按钮文案规范

```
主按钮:  动词 + 宾语  "确认已服用"  "立即续方"  "同步给家人"
次按钮:  直接说功能   "查看详情"   "取消"     "30 秒放松"
危险操作: 说清楚后果  "确认重置（不可撤销）"
```

---

## 十三、禁止清单

以下设计模式**明确禁止**在 MedGuard 中使用：

### 视觉禁止
- ❌ 渐变背景（除极轻微的装饰性径向渐变）
- ❌ 投影（box-shadow 只用于极特殊的浮层）
- ❌ 大面积圆角（border-radius 最大 2px，只有圆形用 999px）
- ❌ 超过 3 种颜色同时出现在一个区块
- ❌ 图标+颜色背景圆的组合（如蓝底白图标）
- ❌ 横幅/Banner 式的大色块分区
- ❌ 装饰性插图（医疗场景不适合卡通插图）

### 交互禁止
- ❌ 无确认的危险操作（删除、重置必须二次确认）
- ❌ 自动执行的操作（任何涉及数据修改的操作必须用户触发）
- ❌ 超过 3 步的操作流程（不做复杂 wizard）
- ❌ 悬浮 tooltip 传递重要信息（老年用户可能不会 hover）

### 内容禁止
- ❌ 在 UI 中出现医疗建议（只显示记录，不做诊断）
- ❌ 强迫性/焦虑性文案（"危险！立即！必须！"）
- ❌ 过度收集信息的表单（最多 3 个必填项）

---

## 十四、实现检查清单

每次提交新组件前，对照以下清单检查：

### 视觉
- [ ] 字号只用了 4 档（72/28/14/12px）
- [ ] 颜色不超过 3 种
- [ ] 间距是 8 的倍数
- [ ] 没有多余的 box-shadow
- [ ] 按钮只有 2 种视觉风格
- [ ] 分割线统一 1px solid var(--border)

### 交互
- [ ] 所有按钮都有 onClick handler
- [ ] hover 状态有视觉反馈
- [ ] active（点击）有下压反馈
- [ ] 危险操作有二次确认
- [ ] 成功/失败操作触发 Toast

### 无障碍
- [ ] 图标按钮有 aria-label
- [ ] 颜色对比度通过 AA 标准
- [ ] 可点击区域 ≥ 44px

### 代码
- [ ] 使用 CSS 变量，不硬编码颜色值
- [ ] 使用 classNames() 工具处理条件样式
- [ ] 没有内联 style 可以移到 CSS 变量的地方
- [ ] 响应式：移动端不出现横向滚动

---

*MedGuard Design System v2.0 · 基于 Stripe Dashboard 排版语言*
*适配场景：慢病用药管理 · 目标用户：老年慢性病患者及家属*
*最后更新：2026.04*
