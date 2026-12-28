# 贡献指南 · DeskSill 官方精选插件库

欢迎提交你制作或用 AI 生成的优质 **DeskSill** 插件！

## 1. 目录结构要求

每个插件放在 `plugins/<plugin-id>/` 下：

```text
plugins/<plugin-id>/
├── manifest.json   # 必填：插件元数据、权限声明与首页 widget 配置
├── index.html      # 必填：单文件离线页面（内联 CSS / JS，无外部 CDN）
└── bundle.json     # 自动生成：供 DeskSill「AI Agent 插件工坊」粘贴秒装
```

## 2. `manifest.json` 校验规则

- `id`：必填，与目录名一致，仅允许小写字母、数字、`-` 和 `_`，长度 `2–49` 位，禁止保留名（`__sdk`、`__proto__`、`constructor`、`prototype`、`core`）。
- `name`：必填，`1–40` 个字符。
- `version`：建议使用语义化版本（如 `1.0.0`）。
- `description`：建议用一句话讲清插件解决什么问题（最长 `200` 字符）。
- `entry`：默认 `"index.html"`，必须是插件目录内的相对 `.html` 文件路径，禁止 `..`。
- `widget`（推荐，SDK `v1.1`）：
  ```json
  "widget": {
    "defaultSpan": 6,
    "defaultRows": 1
  }
  ```
  - `defaultSpan`：`6`（半宽）或 `12`（整行）。
  - `defaultRows`：`1`（约 `220px` 卡高，内容区约 `145–155px`）或 `2`（约 `460px` 卡高，内容区约 `385–395px`）。
- `permissions`：按最小权限原则声明，仅允许以下 10 项：
  `storage`, `toast`, `theme`, `todos:read`, `todos:write`, `notes:read`, `notes:write`, `pomodoro:read`, `checkin:read`, `navigate`。

## 3. 质量与离线规范

1. **100% 离线零外部依赖**：禁止引用任何外部 `http://` 或 `https://` 的 `<script src>`、`<link href>`、`@import` 或字体 CDN。
2. **数据持久化**：插件运行在无 `allow-same-origin` 的沙箱 `<iframe>` 中，请务必通过 `window.DeskSill.storage` 持久化数据，**不要依赖 `localStorage`**。
3. **深浅色 & 3 套主题色适配**：使用宿主注入的 CSS 变量（`--bg-app`、`--bg-card`、`--bg-elevated`、`--bg-hover`、`--border-subtle`、`--border-strong`、`--text-primary`、`--text-secondary`、`--text-muted`、`--accent`、`--accent-hover`、`--accent-soft`、`--success`、`--warning`、`--danger`）并附带浅色 fallback，同时留意 `html.dark` 下的对比度。
4. **原生 Bento 首页卡片适配**：实现 `html[data-desksill-mode="widget"]` 样式，去掉外层 `body` 内边距与冗余大标题/表单，只留最核心的今日状态和高频一键操作。
5. **安全转义**：渲染用户输入内容前务必进行 HTML 转义，事件使用 `addEventListener` + `data-*` 属性绑定。
6. **开箱即用体验**：首次打开若存储为空，建议预置几条贴近学习/工作场景的示例数据（日期尽量动态相对当天生成）。

## 4. 本地构建与校验

在提交 PR 前，请运行（仅依赖 Node.js 18+ 内置模块，无需 `npm install`）：

```bash
node scripts/build-and-validate.mjs
```

该命令会自动校验所有插件、重新生成：
- `plugins/<id>/bundle.json`
- `dist/<id>.zip`
- `registry.json`

CI 会自动执行 `node scripts/build-and-validate.mjs --check` 进行校验。
