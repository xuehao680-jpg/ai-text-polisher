# Tasks: AI Text Polisher

**Input**: `specs/ai-text-polisher/spec.md`, `specs/ai-text-polisher/plan.md`

**Prerequisites**: spec.md (done), plan.md (done)

**Organization**: 5 phases, each ending with `npm run build` verification. Tasks within a phase run sequentially unless marked `[P]` (parallel-safe).

---

## Phase 1: 项目脚手架搭建

**Purpose**: 初始化 Vite + React 19 + TypeScript 严格模式 + Tailwind CSS v4 项目

**输出**: 可 `npm run build` 的空项目骨架

---

- [x] **T001** 使用 Vite 脚手架创建 React + TypeScript 项目，并完成 Tailwind CSS v4 集成

  **动作清单**：
  1. 执行 `npm create vite@latest . -- --template react-ts` 在当前目录初始化
  2. 执行 `npm install` 安装初始依赖
  3. 确认 `tsconfig.json` 中 `"strict": true` 已开启，如未开启则手动写入
  4. 安装 Tailwind CSS v4：`npm install tailwindcss @tailwindcss/vite`
  5. 修改 `vite.config.ts`，添加 Tailwind 插件：

     ```ts
     import { defineConfig } from 'vite'
     import react from '@vitejs/plugin-react'
     import tailwindcss from '@tailwindcss/vite'

     export default defineConfig({
       plugins: [react(), tailwindcss()],
     })
     ```

  6. 创建 `src/index.css`，写入 Tailwind 入口：

     ```css
     @import "tailwindcss";
     ```

  7. 确认 `src/main.tsx` 中 `import './index.css'` 已存在
  8. 清理模板脚手架中不必要的文件（如默认的 App.css、logo.svg、assets/ 目录等）
  9. 在 `src/index.css` 中添加设计 Token：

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

- [x] **T002** 创建 `.gitignore` 排除敏感文件和环境变量

  **动作清单**：
  1. 写入以下忽略规则：

     ```gitignore
     node_modules/
     dist/
     .env
     .env.local
     .env.*.local
     *.local
     .DS_Store
     ```

- [x] **T003** 配置 Vite proxy 跨域代理和 TypeScript 环境变量类型声明

  **动作清单**：
  1. 在 `vite.config.ts` 的 `defineConfig` 中添加 `server.proxy`：

     ```ts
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
     })
     ```

  2. 创建/更新 `src/vite-env.d.ts`：

     ```ts
     /// <reference types="vite/client" />
     interface ImportMetaEnv {
       readonly VITE_DEEPSEEK_API_KEY: string
     }
     interface ImportMeta {
       readonly env: ImportMetaEnv
     }
     ```

  **Verification**: `npm run build` 通过，无 TypeScript 错误

---

## Phase 2: 类型定义 + 配置 + API 封装

**Purpose**: 完成所有阻塞 UI 开发的底层模块——类型定义、6 个场景预设的 prompt 配置、DeepSeek API 调用封装

**输出**: `src/types/`, `src/config/presets.ts`, `src/api/polish.ts` 全部就绪

**⚠️ CRITICAL**: 此 Phase 完成前不可进入 UI 组件开发

---

- [x] **T004** 创建类型定义文件 `src/types/preset.ts` 和 `src/types/api.ts`

  **文件**: `src/types/preset.ts`

  ```ts
  export type PresetId =
    | 'academic'
    | 'business-email'
    | 'social-media'
    | 'tech-doc'
    | 'creative'
    | 'translation'

  export interface Preset {
    id: PresetId
    name: string
    systemPrompt: string
    temperature: number
    maxOutputChars?: number  // 仅 social-media 预设使用
  }
  ```

  **文件**: `src/types/api.ts`

  ```ts
  import type { PresetId } from './preset'

  export interface PolishRequest {
    sourceText: string
    presetId: PresetId
  }

  export interface PolishResponse {
    polishedText: string
    presetId: PresetId
  }

  export interface ApiError {
    type: 'network' | 'timeout' | 'api-error' | 'retry-exhausted'
    message: string
  }
  ```

  **要求**:
  - TypeScript strict mode 下编译通过，无 `any`
  - 使用 `import type` 而非 `import`（编译期消除）

- [x] **T005** 创建 6 个场景预设的配置和 system prompt，写入 `src/config/presets.ts`

  **文件**: `src/config/presets.ts`

  **动作清单**：
  1. 导入 `Preset`, `PresetId` 类型
  2. 导出 `presets: Preset[]` 数组（注意：是 `Preset[]` 而非 `Record`，方便遍历）
  3. 导出 `presetMap: Record<PresetId, Preset>` 对象，方便按 ID 查找
  4. 导出 `presetIds: PresetId[]` 常量
  5. 导出辅助函数 `getPresetById(id: PresetId): Preset`

  **6 条 system prompt 内容**：

  | ID | name | temperature | maxOutputChars | systemPrompt |
  |-----|------|-------------|---------------|--------------|
  | academic | 学术润色 | 0.5 | — | `"你是一位资深的学术写作编辑专家。请将以下文本改写为正式的学术风格：\n1. 将口语化、网络用语改为正式书面语\n2. 保持原意和核心论点不变\n3. 使用严谨的学术句式和词汇\n4. 保持逻辑清晰、论证连贯\n5. 不要添加原文没有的新信息\n\n以下是需要润色的文本："` |
  | business-email | 商务邮件 | 0.6 | — | `"你是一位专业的商务沟通写作专家。请将以下文本改写为一封专业的商务邮件：\n1. 开头有得体的称呼和问候\n2. 正文结构清晰、段落分明\n3. 语气专业、礼貌、尊重\n4. 结尾有礼貌的结束语和署名\n5. 保持核心信息完整，不要添加原文没有的内容\n\n以下是需要润色的文本："` |
  | social-media | 社交媒体 | 0.8 | 280 | `"你是一位社交媒体内容创作专家。请将以下文本改写成适合社交媒体发布的风格：\n1. 语气轻松活泼、有吸引力\n2. 可以适当使用 emoji 增加趣味性\n3. 使用短句，朗朗上口\n4. 总字数控制在 280 字以内\n5. 保持核心信息不变\n\n以下是需要润色的文本："` |
  | tech-doc | 技术文档 | 0.4 | — | `"你是一位技术文档撰写专家。请将以下文本改写为专业的技术文档风格：\n1. 使用精确的技术术语\n2. 多用被动语态，保持客观\n3. 步骤性内容使用编号列表\n4. 保留代码格式和特殊标记（如反引号、代码块）\n5. 逻辑清晰、表达简洁\n6. 不要添加原文不存在的新信息\n\n以下是需要润色的文本："` |
  | creative | 创意写作 | 0.9 | — | `"你是一位创意写作专家。请将以下文本改写为富有文学色彩的表达：\n1. 适当使用比喻、拟人、排比等修辞手法\n2. 语言生动形象，富有感染力\n3. 保持原意的核心情感和主题\n4. 可以适度发挥创意增加文学性\n\n以下是需要润色的文本："` |
  | translation | 翻译优化 | 0.7 | — | `"你是一位专业翻译专家。请根据输入文本的语言自动判断翻译方向：\n- 如果输入是中文，请翻译为地道、流畅的英文\n- 如果输入是英文，请翻译为地道、流畅的中文\n- 不要逐字硬译，要符合目标语言的表达习惯\n- 保持原意和语气风格\n- 专业术语要准确\n\n以下是需要翻译/优化的文本："` |

  **要求**:
  - **禁止**在组件或其他文件中直接写字符串 prompt
  - 修改任意 prompt 仅需改此文件

- [x] **T006** 封装 DeepSeek API 调用，写入 `src/api/polish.ts`

  **文件**: `src/api/polish.ts`

  **动作清单**：
  1. 实现 `polishText(request: PolishRequest, signal?: AbortSignal): Promise<PolishResponse>`
  2. 请求体格式：

     ```json
     {
       "model": "deepseek-v4-flash",
       "messages": [
         { "role": "system", "content": "<从 getPresetById 获取>" },
         { "role": "user", "content": "<sourceText>" }
       ],
       "max_tokens": 4096,
       "temperature": "<从 preset 获取>"
     }
     ```

  3. API 路径：`POST /api/chat/completions`（通过 Vite proxy 转发）
  4. 请求头：

     ```http
     Content-Type: application/json
     Authorization: Bearer ${import.meta.env.VITE_DEEPSEEK_API_KEY}
     ```

  5. 超时：创建 `AbortController` 设定 30 秒超时，与传入的 `signal` 合并
  6. 重试：最多 3 次，指数退避 1s → 2s → 4s

     ```ts
     // 重试伪代码
     const MAX_RETRIES = 3
     const RETRY_DELAYS = [1_000, 2_000, 4_000]
     // 仅对网络错误 (TypeError) 和 5xx 重试
     // 4xx 和超时 不重试
     ```

  7. 返回统一错误类型 `ApiError`：

     ```ts
     // 网络错误 → { type: 'network', message: '网络连接异常，请检查网络后重试' }
     // 超时 → { type: 'timeout', message: '响应超时，请稍后重试' }
     // 4xx/5xx → { type: 'api-error', message: '润色服务暂时不可用，请稍后重试' }
     // 重试耗尽 → { type: 'retry-exhausted', message: '润色服务暂时不可用，请稍后重试' }
     ```

  8. 响应解析：从 `data.choices[0].message.content` 提取 `polishedText`

  **Verification**: `npm run build` 通过，无 TypeScript 错误

---

## Phase 3: 核心润色流程 — User Story 1 (P1) 🎯 MVP

**Purpose**: 实现核心用户流程——粘贴文本 → 选择预设 → 点击润色 → 显示结果

**依赖**: Phase 1 + Phase 2 全部完成

**Independent Test**: 在页面中粘贴任意文本 → 选择任一预设 → 点击"润色" → 右侧出现改写结果

---

- [x] **T007** 创建顶层 App 组件 `src/App.tsx`，实现左右分栏布局

  **动作清单**：
  1. 创建 `src/App.tsx`，声明 5 个 `useState`：

     ```ts
     const [sourceText, setSourceText] = useState('')
     const [selectedPreset, setSelectedPreset] = useState<PresetId>('academic')
     const [polishedText, setPolishedText] = useState('')
     const [isLoading, setIsLoading] = useState(false)
     const [error, setError] = useState<string | null>(null)
     ```

  2. 实现 `handlePolish` 异步函数：

     ```ts
     const handlePolish = async () => {
       if (!sourceText.trim()) return
       setIsLoading(true)
       setError(null)
       setPolishedText('')
       try {
         const result = await polishText({ sourceText, presetId: selectedPreset })
         setPolishedText(result.polishedText)
       } catch (e) {
         const apiError = e as ApiError
         setError(apiError.message)
       } finally {
         setIsLoading(false)
       }
     }
     ```

  3. 布局结构（Tailwind 原子类）：

     ```tsx
     <div className="min-h-screen bg-gray-50">
       <Header
         selectedPreset={selectedPreset}
         onPresetChange={setSelectedPreset}
         onPolish={handlePolish}
         isLoading={isLoading}
         disabled={!sourceText.trim() || sourceText.length > 3000}
       />
       <main className="flex gap-6 p-6 max-w-7xl mx-auto">
         <InputPanel
           value={sourceText}
           onChange={setSourceText}
           maxChars={3000}
         />
         <OutputPanel
           text={polishedText}
           isLoading={isLoading}
           error={error}
         />
       </main>
     </div>
     ```

  4. 更新 `src/main.tsx` 确保渲染 `<App />`

- [x] **T008** 创建 Header 组件 `src/components/Header.tsx`

  **Props**:

  ```ts
  interface HeaderProps {
    selectedPreset: PresetId
    onPresetChange: (id: PresetId) => void
    onPolish: () => void
    isLoading: boolean
    disabled: boolean  // 输入为空或超限时禁用
  }
  ```

  **动作清单**：
  1. 左侧显示品牌名 **"AI Text Polisher"**（使用 `--color-primary` 主题色）
  2. 中间为场景预设 `<select>` 下拉框，遍历 `presets` 数组渲染 6 个 `<option>`
  3. 右侧为"润色"按钮：
     - 空闲态：显示"润色"文字
     - 加载态：`disabled` + 旋转动画 SVG 图标 + "润色中..." 文字
     - 禁用态（输入为空或超限）：`disabled` + 半透明样式
  4. 布局：`fixed top-0` 顶部固定，白色背景，阴影
  5. 从 `presets/presetIds/getPresetById` 导入配置数据

- [x] **T009** 创建 InputPanel 组件 `src/components/InputPanel.tsx`

  **Props**:

  ```ts
  interface InputPanelProps {
    value: string
    onChange: (text: string) => void
    maxChars: number
  }
  ```

  **动作清单**：
  1. `<textarea>` 输入框：`flex-1` 填充高度，`resize-none` 禁止拖动，`p-4` 内边距，等宽字体
  2. `onChange` 更新父组件状态（不做本地 state 副本，直接受控）
  3. 底部字符计数：
     - 正常：`{value.length}/{maxChars}` 灰色文字
     - 超过 3000：红色文字 + 警告信息 "文本超出 3000 字限制，请裁剪后重试"
  4. 边框样式：正常 `border-gray-200`，超限 `border-red-500`
  5. 标签文本："原始文本"（显示在 textarea 上方）

- [x] **T010** 创建 OutputPanel 组件 `src/components/OutputPanel.tsx` 和 CopyButton 组件 `src/components/CopyButton.tsx`

  **OutputPanel Props**:

  ```ts
  interface OutputPanelProps {
    text: string
    isLoading: boolean
    error: string | null
  }
  ```

  **动作清单**：
  1. 条件渲染三种状态：
     - **初始态**（`!text && !isLoading && !error`）：显示灰色占位文字"润色后的结果将显示在这里"
     - **加载态**（`isLoading`）：居中显示旋转动画 + "润色中，请稍候..."
     - **错误态**（`error`）：红色背景区块 `bg-red-50` + 错误图标 + 错误文字
     - **结果态**（`text`）：显示改写结果文本，保留换行
  2. 右上角固定 `<CopyButton>`（仅在结果态时启用）
  3. 标签文本："改写结果"

  **CopyButton Props**:

  ```ts
  interface CopyButtonProps {
    text: string  // 要复制的内容
  }
  ```

  **动作清单**：
  1. 使用 `navigator.clipboard.writeText(text)` API
  2. 点击时复制文本，按钮文字变为"已复制！"（绿色反馈）
  3. 2 秒后自动恢复为"复制"
  4. 若 `text` 为空字符串，按钮 `disabled`
  5. 降级处理：如果 `navigator.clipboard` 不可用，调用 `document.execCommand('copy')` 作为 fallback，两方案都失败时提示"复制失败，请手动选择文本复制"
  6. 视觉：小图标 + "复制" / "已复制！" 文字

  **Verification**: `npm run build` 通过，无 TypeScript 错误

---

## Phase 4: 预设验证 + 复制反馈 + 长度限制 — User Story 2 & 3 (P2)

**Purpose**: 完善次要用户故事——一键复制（US2）、3000 字符限制提示（US3）

**依赖**: Phase 3 所有组件就位

**Independent Test (US2)**: 完成一次润色 → 点击复制 → 粘贴验证内容一致  
**Independent Test (US3)**: 输入 >3000 字 → 检查超限警告 + 按钮禁用 → 缩减到 ≤3000 → 警告消失

---

- [x] **T011** 实现一键复制完整交互逻辑（US2）

  **验证**：CopyButton 组件中的以下功能（T010 已写入相关逻辑，此任务用于验证和完善）：
  1. 复制成功后按钮显示 "已复制！"（绿色图标 + 文字）
  2. 2 秒后自动恢复为"复制"
  3. `navigator.clipboard` fallback 到 `document.execCommand('copy')`
  4. 无内容时按钮 `disabled`

- [x] **T012** 完善 3000 字符输入限制逻辑（US3）

  **动作清单**：
  1. 验证 `InputPanel` 中字符计数显示是否正确
  2. 验证超限时：红色警告 + 给父组件 `disabled` 信号 → 润色按钮 `disabled`
  3. 验证输入为空时：润色按钮 `disabled` + textarea placeholder 提示"请输入待润色文本"
  4. 验证从超限裁剪到正常范围后：红色警告自动消失 + 按钮恢复可用

  **Verification**: `npm run build` 通过，无 TypeScript 错误

---

## Phase 5: 状态集成 + 错误处理 + 边界打磨 + 响应式

**Purpose**: 联通所有状态流转、错误处理逻辑、边界场景、响应式适配和最终验证

**依赖**: 所有组件和 API 封装就位

---

- [x] **T013** 状态串联 + 完整数据流验证

  **动作清单**：
  1. 空输入 → "润色"按钮 `disabled`
  2. 输入文本 → 选择预设 → 点击润色 → `isLoading=true`（按钮变"润色中..."） → API 返回 → 右侧显示结果
  3. 润色中重复点击 → `isLoading=true` 时按钮 `disabled`
  4. 润色中切换预设 → 下拉可操作，不打断当前请求（上次结果保留）
  5. API 成功后 → 结果面板显示文本，CopyButton 可用
  6. API 失败后 → 错误提示显示，输入内容保留不变（不清除 `sourceText`）

- [x] **T014** API 错误分类处理 + 友好提示

  **动作清单**：
  1. 模拟网络断开 → 显示"网络连接异常，请检查网络后重试"
  2. 模拟超时 (30s) → 显示"响应超时，请稍后重试"
  3. 模拟 4xx/5xx → 显示"润色服务暂时不可用，请稍后重试"
  4. 确认以上三种情况均不显示技术堆栈或 JSON 原始错误
  5. 错误提示使用 `bg-red-50` 带红色图标的警示样式

- [x] **T015** 响应式适配：移动端垂直堆叠布局

  **动作清单**：
  1. 桌面端（`lg:` 断点以上）：左右两栏 `flex gap-6`
  2. 平板/手机端（`lg:` 以下）：垂直堆叠 `flex-col`
  3. 顶部 Header 在小屏幕下调节内边距和外边距
  4. 测试：窗口拉到 375px 宽度检查布局不溢出

- [x] **T016** 最终构建验证 + 边界场景检查清单

  **动作清单**：
  1. `npm run build` 通过
  2. 检查 TypeScript 无 `any` 类型（`grep -r "any" src/ --include="*.ts" --include="*.tsx"` 仅允许 type 声明中的引用）
  3. 检查一个组件一个文件（`src/components/` 下每个文件 export 一个默认组件）
  4. 检查无 router 依赖（`package.json` 中无 `react-router`、`@tanstack/react-router`）
  5. 检查无状态管理库依赖（`package.json` 中无 `redux`、`zustand`、`jotai`、`valtio`）
  6. 检查 `src/config/presets.ts` 之外没有散落 prompt 字符串
  7. 检查 `src/api/polish.ts` 之外没有直接 `fetch` 调用 API

  **Verification**: `npm run build` 通过

---

## Constraint Checks

> 以下 10 条约束来自 AI Text Polisher 宪法 v1.0.0，作为项目最终验收的硬性通过条件。每条必须满足。

- [x] **CC-01** React 19 + TypeScript 严格模式已启用，`tsconfig.json` 中 `"strict": true`（宪法 §1.1）
- [x] **CC-02** 使用 Vite 构建，`package.json` 中无其他构建工具（宪法 §1.2）
- [x] **CC-03** 仅使用 Tailwind CSS v4 原子类，无 MUI/Ant Design/Chakra UI/Headless UI/CSS Modules/styled-components/任何 CSS-in-JS（宪法 §1.3）
- [x] **CC-04** 所有 API 调用统一通过 `src/api/polish.ts` 封装，组件中无直接 `fetch` 调用（宪法 §2.2）
- [x] **CC-05** 6 个润色场景的 prompt 模板统一存储在 `src/config/presets.ts` 中，无散落在任何组件文件中（宪法 §2.3）
- [x] **CC-06** 未引入任何 router（如 React Router、TanStack Router）（宪法 §3.2）
- [x] **CC-07** 未引入任何状态管理库（如 Redux、Zustand、Jotai、Valtio），仅使用 React `useState`（宪法 §3.3）
- [x] **CC-08** 代码中不允许出现 `any` 类型，每个组件独占一个文件（宪法 §4.1, §4.2）
- [x] **CC-09** 场景预设的配置与 UI 组件完全分离，修改 `src/config/presets.ts` 不需要改动任何 UI 代码（宪法 §4.3）
- [x] **CC-10** AI 接口使用 `deepseek-v4-flash` 模型，API Key 从 `VITE_DEEPSEEK_API_KEY` 环境变量读取，不硬编码（宪法 §5.1, §5.3）

---

## 任务依赖关系

```
T001 (脚手架)
  ├── T002 (gitignore)
  ├── T003 (Vite proxy + env types)
  │
  ├── T004 (types)
  │   └── T005 (presets config)
  │       └── T006 (API 封装)
  │
  ├── T007 (App.tsx 布局)
  │   ├── T008 (Header)
  │   ├── T009 (InputPanel)
  │   └── T010 (OutputPanel + CopyButton)
  │
  ├── T011 (US2 复制完善)
  ├── T012 (US3 长度限制完善)
  │
  └── T013 (状态集成)
      ├── T014 (错误处理)
      ├── T015 (响应式)
      └── T016 (最终验证)

CC-01 ~ CC-10: 贯穿全程，最终一次性验收
```
