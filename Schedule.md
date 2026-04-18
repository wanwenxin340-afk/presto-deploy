# Presto 项目开发计划 (10天)

本项目是一个基于 React 的演示文稿管理系统。本计划旨在 10 天内完成所有核心功能及加分项，并严格遵守每次提交不超过 200 行代码的约束。

## 文档说明

在项目根目录下有以下文档，其作用如下：
- **[A11Y.md](file:///c:/Users/5800X/presto-1/A11Y.md)**: 用于记录项目在无障碍性（Accessibility）方面的实现，包括语义化 HTML、键盘导航支持、ARIA 属性等。
- **[BONUS.md](file:///c:/Users/5800X/presto-1/BONUS.md)**: 记录所有实现的加分项功能（README 中标记为 🙉🙉🙉 的部分）。
- **[deployment.md](file:///c:/Users/5800X/presto-1/deployment.md)**: 详细说明如何将前端部署到 Vercel 的步骤。
- **[progress.csv](file:///c:/Users/5800X/presto-1/progress.csv)**: 用于跟踪任务进度并记录最终部署的 `DEPLOYED_URL`。
- **[TESTING.md](file:///c:/Users/5800X/presto-1/TESTING.md)**: 记录除“快乐路径”外的第二个测试路径及其设计初衷。
- **[UIUX.md](file:///c:/Users/5800X/presto-1/UIUX.md)**: 记录 UI/UX 设计决策，包括配色方案、组件库选择逻辑及交互设计。

## 技术栈
- **核心框架**: React + TypeScript
- **路由管理**: React Router
- **样式处理**: Styled-components
- **状态管理**: Context API (用于 Auth 和 Store)
- **图标库**: Lucide-react (可选)

---

## 详细日程

### 第 1 天：基础架构与环境搭建
- **任务**: 初始化 Vite 项目，安装依赖，配置基础目录结构。
- **目标**: 实现全局样式、主题定义及 React Router 基础配置。
- **关键点**: 确保 `package.json` 依赖完整，设置 `src/components`, `src/pages`, `src/hooks`, `src/context` 目录。

### 第 2 天：身份验证系统 (Feature Set 1) - UI
- **任务**: 实现登录（Login）和注册（Register）页面的 UI。
- **目标**: 使用 Styled-components 编写表单，实现响应式布局。
- **约束**: 保持组件拆分，确保单次提交不超过 200 行。

### 第 3 天：身份验证系统 (Feature Set 1) - 逻辑
- **任务**: 接入后端 API，实现 AuthContext，处理登录/注册逻辑。
- **目标**: 实现 Token 持久化（localStorage），登出功能及受保护路由（PrivateRoutes）。
- **关键点**: 实现全局错误弹窗（Error Popup）。

### 第 4 天：仪表盘功能 (Feature Set 2.1-2.3)
- **任务**: 实现 Dashboard 页面，显示演示文稿列表。
- **目标**: 实现“新建演示文稿”弹窗，定义数据存储 Schema。
- **关键点**: 处理 `/store` 的 GET 和 PUT 请求。

### 第 5 天：演示文稿编辑基础 (Feature Set 2.4-2.5)
- **任务**: 实现演示文稿详情页（编辑页），显示标题和基础控制。
- **目标**: 实现删除演示文稿、编辑标题及更新缩略图的功能。

### 第 6 天：幻灯片管理与导航 (Feature Set 2.6-2.7)
- **任务**: 实现幻灯片的增删、幻灯片编号显示及左右切换导航。
- **目标**: 支持键盘快捷键（左右方向键）切换幻灯片。

### 第 7 天：幻灯片元素 - 文本与图片 (Feature Set 3.1-3.2)
- **任务**: 实现向幻灯片添加文本框和图片元素。
- **目标**: 处理元素的位置（x, y）和大小（width, height）百分比逻辑，实现双击编辑。

### 第 8 天：幻灯片元素 - 视频与代码 (Feature Set 3.3-3.4)
- **任务**: 实现视频嵌入（Youtube）和代码块显示。
- **目标**: 接入语法高亮库（如 Prism.js），实现代码语言自动识别。

### 第 9 天：高级特性与预览 (Feature Set 4)
- **任务**: 实现幻灯片控制面板、全屏预览模式、URL 与幻灯片编号同步。
- **目标**: 实现加分项（如元素拖拽/缩放、幻灯片排序）。

### 第 10 天：测试、优化与部署 (Feature Set 2.6-2.7)
- **任务**: 编写 UI 测试（Cypress/Vitest），完成所有文档填写，部署到 Vercel。
- **目标**: 运行 `npm run lint` 和 `npm run tsc` 确保无报错。

---

## 提交规范
- 每次提交仅针对一个小功能或组件。
- 逻辑代码与样式代码尽量分开提交，以控制单次提交行数。
- 每次提交后必须运行 `npm run tsc` 验证类型。
