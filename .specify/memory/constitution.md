# AI Text Polisher 宪法

## 项目范围

### 做什么
AI Text Polisher 是一个纯前端文本润色工具。用户粘贴一段文字、选择一个场景，通过 DeepSeek API 获取润色结果并展示给用户。仅此而已。

### 不做什么
- 不是 CMS（内容管理系统）——没有文章发布、分类管理、用户投稿
- 不是协作平台——没有多人在线编辑、评论、分享、权限管理
- 不处理敏感数据——不收集个人身份信息、密码、支付信息
- 不需要注册/登录——没有用户认证、会话管理、OAuth
- 不是全栈应用——没有后端服务、数据库、服务器端渲染

## 一、技术栈（硬约束）

> 以下技术栈已确定，禁止 AI 在开发过程中自作主张更换。

### React 19 + TypeScript（严格模式）
框架和语言版本锁定。React 19 的并发特性、use() hook 等新 API 优先使用。TypeScript 必须启用严格模式。

### Vite 构建
使用 Vite 作为构建工具，开发服务器和生产构建均通过 Vite 配置完成。

### Tailwind CSS v4
样式方案锁定 Tailwind CSS v4 原子类。不允许引入任何其他 CSS 框架（如 MUI、Ant Design、Chakra UI、Headless UI 等），不允许使用 CSS Modules，不允许使用 styled-components 或任何 CSS-in-JS 方案。

理由：Tailwind 原子类已经足够覆盖全部样式需求。叠加其他方案只会增加打包体积、引入风格不一致的风险。这是硬约束，不商量。

## 二、代码复用

- 同一 UI 模式出现两次以上必须抽取为可复用组件
- 所有 API 调用统一走 `src/api/` 目录下的封装函数，组件中不允许直接调用 `fetch`
- 6 个润色场景的 prompt 模板统一存放在 `src/config/` 下，不允许散落在各个组件中

## 三、项目结构

```
src/components/   ← UI 组件
src/api/          ← API 调用封装
src/config/       ← 场景配置、prompt 模板
src/types/        ← TypeScript 类型定义
```

- 不允许引入 router（React Router、TanStack Router 等）——项目只有一个页面，不需要路由
- 不允许引入状态管理库（Redux、Zustand、Jotai、Valtio 等）——React 的 `useState` 足够

理由：一个小型 SPA 加这些库只是增加心智负担，没有任何实际好处。

## 四、质量约束

- TypeScript 严格模式必须开启，代码中**不允许出现 `any`**
- 一个组件一个文件，不准一个文件 export 多个组件
- 场景的 prompt 配置和 UI 组件完全分离——修改配置不需要改动 UI 代码

## 五、AI 接口

- 模型固定使用 `deepseek-v4-flash`
- 开发环境通过 Vite proxy 解决跨域 —— `/api/*` 转发到 `https://api.deepseek.com/*`
- API Key 从环境变量 `VITE_DEEPSEEK_API_KEY` 读取，不准硬编码写进源码

## Governance

本宪法是 AI Text Polisher 项目的最高约束文档，所有开发决策必须与之保持一致。

- 在进行技术选型或代码生成时，AI 必须优先遵循本宪法中的条款
- 如果用户需求与本宪法冲突，以宪法为准，AI 应提醒用户存在冲突
- 修改宪法需要记录修改日期和版本号，并说明修改理由
- 每个 feature 实现前，AI 应快速对照宪法各章节检查，确认没有违反
- 宪法中标注「硬约束」的条目不接受妥协——如果某个三方库或方案触发了约束，必须寻找替代方案

**版本**: v1.0.0 | **批准日期**: 2026-06-07 | **最后修订**: 2026-06-07
