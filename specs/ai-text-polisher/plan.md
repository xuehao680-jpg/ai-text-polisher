# Implementation Plan: AI Text Polisher

**Branch**: `001-ai-text-polisher` | **Date**: 2026-06-07 | **Spec**: [`specs/ai-text-polisher/spec.md`](../specs/ai-text-polisher/spec.md)

## Summary

AI Text Polisher 是一个纯前端文本润色工具。用户粘贴原始文本 → 选择一个场景预设 → 调用 DeepSeek API 获取润色结果 → 展示在右侧面板并支持一键复制。共 6 个预设场景，每个使用不同的 system prompt 模板。单次输入上限 3000 字符。

## Constitution Check

> **GATE**: 本方案已逐条对照宪法各章节，全部符合，无违规项。

| 宪法章节 | 检查结果 | 说明 |
|---------|---------|------|
| 一、技术栈（硬约束） | ✅ 通过 | React 19 + TS 严格模式 + Vite + Tailwind CSS v4，无偏离 |
| 二、代码复用 | ✅ 通过 | API 统一 `src/api/`，prompt 统一 `src/config/`，组件可复用抽取 |
| 三、项目结构 | ✅ 通过 | 严格按 `src/{components,api,config,types}` 结构，无 router、无状态管理库 |
| 四、质量约束 | ✅ 通过 | TS 严格模式、一个组件一个文件、prompt 配置与 UI 完全分离 |
| 五、AI 接口 | ✅ 通过 | DeepSeek API (`deepseek-v4-flash`)、Vite proxy 跨域、环境变量注入 |

---

## Technical Context

### Unit 0：项目脚手架

| 项目 | 值 |
|------|-----|
| **Language/Version** | TypeScript 5.x (strict mode) + React 19 |
| **Build** | Vite 5.x |
| **Styling** | Tailwind CSS v4（原子类，无任何其他 CSS 方案） |
| **AI Provider** | DeepSeek API（模型: `deepseek-v4-flash`） |
| **Storage** | 无（纯前端 SPA，无持久化） |
| **Testing** | Vitest（与 Vite 生态一致） |
| **Target Platform** | 现代浏览器（Chrome/Firefox/Safari/Edge 最新两版） |
| **Project Type** | 纯前端单页应用（SPA） |

---

## Design Decisions

| 决策 | 选择 | 理由（引用宪法条款） |
|------|------|---------------------|
| 框架 | React 19 + Vite | 宪法 §1：技术栈硬约束 |
| 样式方案 | Tailwind CSS v4 原子类 | 宪法 §1：禁止其他 CSS 框架/CSS-in-JS |
| 状态管理 | React `useState` | 宪法 §3：禁止引入 Redux/Zustand/Jotai 等状态库 |
| 路由 | 无路由 | 宪法 §3：单页面，禁止引入 React Router |
| AI 调用 | 统一 `src/api/polish.ts` | 宪法 §2：API 封装到 `src/api/`，组件不直接调 `fetch` |
| Prompt 管理 | 统一 `src/config/presets.ts` | 宪法 §2+§4：6 个 prompt 模板集中配置，修改配置不碰 UI |
| 跨域 | Vite proxy `/api/*` → `https://api.deepseek.com/*` | 宪法 §5 |
| API Key | 环境变量 `VITE_DEEPSEEK_API_KEY` | 宪法 §5：不准硬编码 |
| 类型安全 | TypeScript strict mode，禁止 `any` | 宪法 §4 |

---

## 架构概览

### 数据流

```
User Input (textarea)
    │
    ▼
┌─────────────────────────────────────────────────────┐
│                   App (顶层组件)                      │
│                                                      │
│  useState: sourceText, selectedPreset,               │
│            result, isLoading, error                  │
│                                                      │
│  handlePolish()  ──►  src/api/polish.ts              │
│                            │                         │
│                            ▼                         │
│                     deepseek-v4-flash                 │
│                     (Vite proxy → /api/*)             │
│                            │                         │
│                            ▼                         │
│  setResult(response)  ◄── 返回改写文本               │
│                                                      │
│  ┌──────────────┐   ┌──────────────┐                │
│  │  InputPanel   │   │ OutputPanel  │                │
│  │  (左侧输入)   │   │ (右侧结果)   │                │
│  └──────────────┘   └──────────────┘                │
└─────────────────────────────────────────────────────┘
```

### 6 个预设 → 6 条 system prompt（`src/config/presets.ts`）

```
presets/
  ├── academic        → "你是一个学术写作专家… 正式学术语气，去除口语化…"
  ├── business-email  → "你是一个商务写作专家… 专业邮件格式，含招呼/结尾…"
  ├── social-media    → "你是一个社交媒体运营专家… 轻松活泼，≤280字…"
  ├── tech-doc        → "你是一个技术文档专家… 术语精确，保留代码格式…"
  ├── creative        → "你是一个创意写作专家… 文学修辞：比喻、排比、拟人…"
  └── translation     → "你是一个专业翻译… 自动检测语言方向，地道输出…"
```

所有 prompt 集中存放于 `src/config/presets.ts`，UI 组件通过 `import { presets } from '../config/presets'` 引用。修改 prompt 内容无需改动任何 UI 代码。

---

## 项目文件结构

```text
specs/ai-text-polisher/
├── spec.md              # 规格说明（已创建）
├── plan.md              # 本文件
└── tasks.md             # 由 /speckit-tasks 生成

src/
├── main.tsx                     # 应用入口
├── App.tsx                      # 顶层组件，管理所有状态
├── index.css                    # Tailwind CSS v4 入口
├── vite-env.d.ts                # Vite 环境变量类型声明
│
├── components/
│   ├── Header.tsx               # 顶部栏：品牌名 + 预设下拉 + 润色按钮
│   ├── InputPanel.tsx           # 左侧：文本输入框 + 字符计数 + 超限警告
│   ├── OutputPanel.tsx          # 右侧：结果展示 + 复制按钮 + 加载/错误状态
│   └── CopyButton.tsx           # 复制按钮（"复制" ↔ "已复制！" 状态切换）
│
├── api/
│   └── polish.ts                # DeepSeek API 调用封装（含超时、重试机制）
│
├── config/
│   └── presets.ts               # 6 个预设的配置定义 + system prompt 模板
│
└── types/
    ├── preset.ts                # Preset 类型定义
    └── api.ts                   # API 请求/响应类型定义

.vscode/                          # （可选）项目级编辑器配置
├── settings.json                 # TS strict mode 相关设置
└── extensions.json               # 推荐安装 Tailwind CSS IntelliSense

env.development.local             # 开发环境 API Key（不上传 git）
env.production.local              # 生产环境 API Key（不上传 git）
```

---

## 组件树与职责

```
<App>
  ├── <Header>
  │     ├── 品牌名称 "AI Text Polisher"
  │     ├── <select> 场景预设下拉（6 个选项）
  │     └── <button> 润色按钮（loading 态：旋转图标 + "润色中..."）
  │
  ├── <InputPanel>
  │     ├── <textarea> 原始文本输入
  │     └── 字符计数 || 超限警告（红色文字）
  │
  └── <OutputPanel>
        ├── 改写结果显示（<pre> 或 <div>）
        ├── <CopyButton>（右上角固定，结果为空时禁用）
        └── 加载提示 / 错误提示（条件渲染）
```

---

## API 调用设计（`src/api/polish.ts`）

```typescript
// 伪代码契约

interface PolishRequest {
  sourceText: string;           // 原始文本
  presetId: PresetId;           // 预设标识
}

interface PolishResponse {
  polishedText: string;         // 改写结果
  presetId: PresetId;           // 使用的预设
}

async function polishText(request: PolishRequest): Promise<PolishResponse> {
  // 1. 读取 presets 获取对应 systemPrompt
  // 2. 携带 30 秒超时
  // 3. 失败后自动重试 3 次（指数退避）
  // 4. 请求体: { model: 'deepseek-v4-flash', messages: [...] }
  // 5. 路径: POST /api/chat/completions（Vite proxy → api.deepseek.com）
}
```

**重试策略**：
- 最多 3 次重试
- 指数退避：1s → 2s → 4s
- 仅对网络错误和 5xx 重试，4xx 不重试
- 最后一次失败抛出明确错误信息

**错误分类**：
| 场景 | 用户看到的信息 |
|------|--------------|
| 网络断开 | "网络连接异常，请检查网络后重试" |
| 超时 (>30s) | "响应超时，请稍后重试" |
| API 错误 (4xx/5xx) | "润色服务暂时不可用，请稍后重试" |
| 重试耗尽 | "润色服务暂时不可用，请稍后重试" |

---

## 大模型应用配置

### 模型选择

| 项目 | 值 |
|------|-----|
| Provider | DeepSeek API |
| 模型 | `deepseek-v4-flash` |
| 端点 | `https://api.deepseek.com/chat/completions` |
| 开发代理 | Vite proxy: `/api/*` → `https://api.deepseek.com/*` |

### Prompt 工程策略

每个预设使用独立的 **system prompt**，用户输入作为 **user message**。结构如下：

```
POST /api/chat/completions
{
  "model": "deepseek-v4-flash",
  "messages": [
    { "role": "system", "content": "<preset-specific-system-prompt>" },
    { "role": "user", "content": "<sourceText>" }
  ],
  "max_tokens": 4096,
  "temperature": 0.7
}
```

**6 个 system prompt 设计方向**（具体内容在 `src/config/presets.ts` 中定义）：

| 预设 | Prompt 核心指令 | Temperature | 输出约束 |
|------|----------------|-------------|---------|
| 学术润色 | 正式学术语气，去除口语化、网络用语，保持原意 | 0.5 | 无 |
| 商务邮件 | 专业商务格式：称呼→正文→礼貌结尾，清晰段落 | 0.6 | 无 |
| 社交媒体 | 轻松活泼，可带 emoji，短句，吸引力强 | 0.8 | ≤280 字符 |
| 技术文档 | 精确术语，被动语态，步骤编号，保留代码格式 | 0.4 | 无 |
| 创意写作 | 文学性表达：比喻、排比、拟人、意象，生动感染力 | 0.9 | 无 |
| 翻译优化 | 自动检测语言方向，地道输出，不逐字硬翻 | 0.7 | 无 |

### 环境变量

```bash
# .env.development.local（不上传 git）
VITE_DEEPSEEK_API_KEY=sk-your-key-here
```

```typescript
// vite-env.d.ts
/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_DEEPSEEK_API_KEY: string;
}
```

### Vite 配置

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'https://api.deepseek.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
```

---

## Tailwind CSS v4 配置

### 入口 CSS 文件（`src/index.css`）

```css
@import "tailwindcss";
```

Tailwind CSS v4 使用 **CSS-first configuration**，不再需要 `tailwind.config.js`。自定义主题值通过 CSS 的 `@theme` 指令声明：

```css
@import "tailwindcss";

@theme {
  --color-primary: #4F46E5;
  --color-primary-hover: #4338CA;
  --color-error: #DC2626;
  --color-error-bg: #FEF2F2;
  --color-success: #059669;
}
```

---

## 状态管理设计

App 组件作为单一状态容器，使用 React `useState`：

```typescript
// App.tsx 中的状态（全部）
const [sourceText, setSourceText]       = useState('')           // 原始文本
const [selectedPreset, setSelectedPreset] = useState<PresetId>('academic')
const [polishedText, setPolishedText]   = useState('')           // 改写结果
const [isLoading, setIsLoading]         = useState(false)        // 加载态
const [error, setError]                 = useState<string | null>(null) // 错误信息
```

**状态流转**：
```
空闲态: isLoading=false, error=null
  → 点击润色 → 加载态 (isLoading=true, error=null, disabled)
  → API 成功 → 结果态 (isLoading=false, polishedText=结果)
  → API 失败 → 错误态 (isLoading=false, error=友好提示)
  → 用户重新输入 → 回到空闲态 (error=null)
```

---

## 质量和边界处理矩阵

| 边界场景 | 处理方式 | 涉及文件 |
|---------|---------|---------|
| 输入为 0 字 | 润色按钮 disabled，提示"请输入待润色文本" | `InputPanel.tsx` |
| 输入 > 3000 字 | 红色警告 + 按钮 disabled | `InputPanel.tsx` |
| 润色中重复点击 | 按钮 disabled（根据 isLoading） | `Header.tsx` |
| API 超时 | 30s AbortController + 友好提示 | `polish.ts` |
| API 错误 | 分类处理后展示友好提示 | `OutputPanel.tsx` |
| 复制失败 | fallback：提示手动选中复制 | `CopyButton.tsx` |
| 润色中切换预设 | 允许切换，上次结果保留 | `App.tsx` |
| 润色中切换预设并重新润色 | 正常发起新请求 | `App.tsx` |
| 特殊字符/HTML/URL | 不作预处理，原文发送 API | `polish.ts` |

---

## 实现顺序

| 顺序 | 任务 | 产出 | 依赖 |
|------|------|------|------|
| 1 | 项目脚手架搭建 | Vite + React 19 + TS + Tailwind CSS v4 初始化 | 无 |
| 2 | 类型定义 + preset 配置 | `src/types/`, `src/config/presets.ts` | 任务 1 |
| 3 | API 封装（含超时+重试） | `src/api/polish.ts` | 任务 2 |
| 4 | 布局 + 顶层 App | `App.tsx` 容器 + 左右分栏布局 | 任务 1 |
| 5 | Header 组件（预设下拉+润色按钮） | `Header.tsx` 加载态 | 任务 4 |
| 6 | InputPanel 组件 | `InputPanel.tsx` 输入+计数+超限 | 任务 4 |
| 7 | OutputPanel + CopyButton | `OutputPanel.tsx` + `CopyButton.tsx` 结果+复制+错误 | 任务 4 |
| 8 | 状态串联 + 完整数据流 | 所有组件联动 | 任务 3~7 |
| 9 | 错误处理 + 边界情况 | 友好提示 + 重试 + 降级 | 任务 8 |
| 10 | Vite proxy 配置 + 环境变量 | `vite.config.ts` + `.env.*` | 任务 1 |
| 11 | 响应式适配 | 移动端垂直堆叠布局 | 任务 8 |
| 12 | 最终测试和打磨 | 验收所有 US + 边界场景 | 任务 9~11 |

---

*本方案已严格遵循宪法 v1.0.0 所有条款生成。*
