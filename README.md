<div align="center">

# 🧩 DeskSill 官方精选插件库

**100% 本地离线 · 零外部依赖 · 原生适配 DeskSill v1.3.0 自定义 Bento 首页卡片 · 3 套主题色与深浅色自适应**

[![Validate Plugins](https://github.com/mmmmiss/DeskSill-Plugins/actions/workflows/validate.yml/badge.svg)](https://github.com/mmmmiss/DeskSill-Plugins/actions/workflows/validate.yml)
[![DeskSill SDK](https://img.shields.io/badge/DeskSill%20SDK-v1.1-0284c7?style=flat-square)](https://github.com/mmmmiss/DeskSill/blob/main/PLUGIN-DEVELOPMENT.md)
[![License](https://img.shields.io/badge/开源协议-MIT-10b981?style=flat-square)](LICENSE)

**[⬅️ 返回 DeskSill 主仓库](https://github.com/mmmmiss/DeskSill)** · **[⬇️ 安装方式（5 秒上手）](#-怎么安装5-秒即用)** · **[📦 插件目录](#-精选插件一览首批-6-款)** · **[🤝 投稿你的插件](CONTRIBUTING.md)**

</div>

---

## 📦 精选插件一览（首批 6 款）

所有插件均通过 CI 自动化校验（Manifest 规范、离线零 CDN、JS 语法检查），解压即用、数据 100% 存储在本地 SQLite：

| 插件 | 一句话介绍 | 首页默认尺寸 | 权限声明 | 粘贴秒装（推荐） | ZIP 安装包（含国内加速） | 体积 |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: |
| **⏳ 考试与目标倒数日** | 多事件倒数 / 正数纪念日、已过进度条、分类筛选、首页置顶大字倒计时 | 半宽 × 1 格 | `storage` `toast` `theme` | [复制 bundle.json](plugins/exam-countdown/bundle.json) | [GitHub](dist/exam-countdown.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/exam-countdown.zip) | 7.3 KB |
| **🌙 每日三问与复盘** | 联动今日专注时长与连续签到天数，睡前 3 分钟复盘并一键归档为 Markdown 笔记 | 半宽 × 1 格 | `storage` `toast` `theme` `notes:write` `checkin:read` `pomodoro:read` | [复制 bundle.json](plugins/daily-review/bundle.json) | [GitHub](dist/daily-review.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/daily-review.zip) | 6.8 KB |
| **📅 极简课表与日程** | 周一至周日可视化课表与考研作息模板，首页自动高亮当前/下一时段并同步待办 | 半宽 × 2 格 | `storage` `toast` `theme` `todos:write` | [复制 bundle.json](plugins/weekly-timetable/bundle.json) | [GitHub](dist/weekly-timetable.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/weekly-timetable.zip) | 7.6 KB |
| **📖 生词本与听写默写** | 内置高频词汇、批量粘贴导入、看英想中 / 看中拼英默写、离线朗读与首页背词卡 | 半宽 × 1 格 | `storage` `toast` `theme` | [复制 bundle.json](plugins/vocab-notebook/bundle.json) | [GitHub](dist/vocab-notebook.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/vocab-notebook.zip) | 7.7 KB |
| **🎯 周目标与专注进度条** | 自动同步本周番茄钟时长、签到天数与待办进度，搭配自定义刷题/阅读里程碑 | 半宽 × 1 格 | `storage` `toast` `theme` `pomodoro:read` `checkin:read` `todos:read` `navigate` | [复制 bundle.json](plugins/pomodoro-goals/bundle.json) | [GitHub](dist/pomodoro-goals.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/pomodoro-goals.zip) | 5.8 KB |
| **📌 桌面便签与灵感暂存** | 多色置顶便签墙，首页免跳转随手记灵感，一键转为待办任务或正式知识笔记 | 半宽 × 1 格 | `storage` `toast` `theme` `notes:write` `todos:write` | [复制 bundle.json](plugins/quick-scratchpad/bundle.json) | [GitHub](dist/quick-scratchpad.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/quick-scratchpad.zip) | 5.6 KB |

---

## ⚡ 怎么安装？（5 秒即用）

### 方式一：复制粘贴秒装（无需下载文件，最推荐）

1. 在上方表格点击对应插件的 **「复制 bundle.json」**。
2. 在 GitHub 页面右上角点击 **Copy raw file**（复制图标）复制完整 JSON。
3. 打开 **DeskSill → 插件中心 → AI Agent 插件工坊**，粘贴到安装框，点击 **「解析并一键安装插件」**。
4. 安装成功后点击 **「放首页」**，即可直接显示在工作台 Bento 首页网格中自由拖拽与调大小！

### 方式二：导入 ZIP 安装包（支持国内免梯加速）

1. 在上方表格点击 **「加速」**（或 **「GitHub」**）下载 `<plugin-id>.zip`（每个仅 5–8 KB）。
2. 打开 **DeskSill → 插件中心 → 扩展插件库 → 导入 ZIP 包**，选中下载好的 `.zip` 即可秒装。

> 💡 **提示**：所有插件均兼容 **DeskSill v1.3.0+** 的 **海屿晴蓝 / 星河靛蓝 / 森语翠绿** 三套主题色与浅色 / 深色模式；如果你还停留在旧版本，请先升级到 **[DeskSill 最新版](https://github.com/mmmmiss/DeskSill/releases/latest)**（v1.3.0 起支持应用内一键在线更新）。

---

## 🗂️ 仓库结构与自动化索引

```text
DeskSill-Plugins/
├── plugins/
│   ├── exam-countdown/        # manifest.json + index.html + bundle.json
│   ├── daily-review/
│   ├── weekly-timetable/
│   ├── vocab-notebook/
│   ├── pomodoro-goals/
│   └── quick-scratchpad/
├── dist/                      # 预打包的标准 *.zip 插件安装包
├── registry.json              # 机器可读插件索引（含 SHA256 与国内加速链接）
├── scripts/
│   └── build-and-validate.mjs # 零依赖构建与规范校验脚本
└── .github/workflows/
    └── validate.yml           # PR / Push 自动校验流水线
```

---

## 🤝 贡献与提交插件

如果你手写或用 AI Agent 做出了好用的 DeskSill 插件，欢迎提 PR 分享给大家！

1. 阅读 **[CONTRIBUTING.md](CONTRIBUTING.md)** 了解清单规范、离线原则与首页卡片适配标准。
2. 运行 `node scripts/build-and-validate.mjs` 自动校验并生成 `bundle.json`、`dist/*.zip` 与 `registry.json`。
3. 提交 Pull Request，GitHub Actions 会自动验证全部规范。

> 如需了解插件 SDK 开发详情，请参阅主仓库的 **[PLUGIN-DEVELOPMENT.md](https://github.com/mmmmiss/DeskSill/blob/main/PLUGIN-DEVELOPMENT.md)**。

---

<div align="center">
  <sub>基于 MIT 协议开源 · 与 <a href="https://github.com/mmmmiss/DeskSill">DeskSill</a> 主仓库完全解耦</sub>
</div>
