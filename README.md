<div align="center">

# 🧩 DeskSill 官方精选插件库

**宁缺毋滥 · 100% 本地离线 · 零外部依赖 · 原生适配 DeskSill v1.3.0+ Bento 首页卡片 · 3 套主题色与深浅色自适应**

[![Validate Plugins](https://github.com/mmmmiss/DeskSill-Plugins/actions/workflows/validate.yml/badge.svg)](https://github.com/mmmmiss/DeskSill-Plugins/actions/workflows/validate.yml)
[![DeskSill SDK](https://img.shields.io/badge/DeskSill%20SDK-v1.1-0284c7?style=flat-square)](https://github.com/mmmmiss/DeskSill/blob/main/PLUGIN-DEVELOPMENT.md)
[![License](https://img.shields.io/badge/开源协议-MIT-10b981?style=flat-square)](LICENSE)

**[⬅️ 返回 DeskSill 主仓库](https://github.com/mmmmiss/DeskSill)** · **[⬇️ 安装方式（5 秒上手）](#-怎么安装5-秒即用)** · **[📦 精选插件](#-精选插件一览4-款桌面旗舰)** · **[🤝 投稿你的插件](CONTRIBUTING.md)**

</div>

---

## 📦 精选插件一览（4 款桌面旗舰 v2.0.0）

我们坚持 **“宁缺毋滥”** —— 只保留真正适合电脑端高频沉浸使用、打磨到细节闭环的精品插件。所有插件均通过 CI 自动化校验（Manifest 规范、离线零 CDN、JS 语法检查）与双主题视觉全检，数据 100% 存储在本地 SQLite：

| 插件 | 核心亮点 | 首页默认尺寸 | 权限声明 | 粘贴秒装（推荐） | ZIP 安装包（含国内加速） | 体积 |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: |
| **📖 生词本与听写默写** | 内置考研/四六级/雅思/编程精选词包、艾宾浩斯遗忘曲线复习、错词本沉淀、四选一 & 拼写纠错、英美离线朗读、纯键盘盲操与 CSV/Anki 导出 | 半宽 × 1 格 | `storage` `toast` `theme` | [复制 bundle.json](plugins/vocab-notebook/bundle.json) | [GitHub](dist/vocab-notebook.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/vocab-notebook.zip) | 16.5 KB |
| **📌 桌面便签与灵感暂存** | 首页免跳转回车秒记灵感、可勾选清单模式（`- [ ]`）、四色分类筛选与归档、误删 5 秒撤销、JSON 备份恢复及一键转待办/知识笔记 | 半宽 × 1 格 | `storage` `toast` `theme` `notes:write` `todos:write` | [复制 bundle.json](plugins/quick-scratchpad/bundle.json) | [GitHub](dist/quick-scratchpad.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/quick-scratchpad.zip) | 9.0 KB |
| **🌙 每日三问与复盘** | 4 套复盘模板（睡前三问 / KPT / 备考日结 / 职场日报）、28 天情绪日历、联动今日专注时长与连签天数、一键生成本周 Markdown 周报归档笔记 | 半宽 × 1 格 | `storage` `toast` `theme` `notes:write` `checkin:read` `pomodoro:read` | [复制 bundle.json](plugins/daily-review/bundle.json) | [GitHub](dist/daily-review.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/daily-review.zip) | 8.8 KB |
| **⏳ 考试与目标倒数日** | 倒数/正数纪念日、子里程碑进度拆解、剩余可用学习小时估算、6 套备考模板、误删撤销、备份恢复与首页大字置顶卡片 | 半宽 × 1 格 | `storage` `toast` `theme` | [复制 bundle.json](plugins/exam-countdown/bundle.json) | [GitHub](dist/exam-countdown.zip) / [加速](https://gh-proxy.com/https://github.com/mmmmiss/DeskSill-Plugins/raw/main/dist/exam-countdown.zip) | 9.6 KB |

---

## ⚡ 怎么安装？（5 秒即用）

### 方式一：复制粘贴秒装（无需下载文件，最推荐）

1. 在上方表格点击对应插件的 **「复制 bundle.json」**。
2. 在 GitHub 页面右上角点击 **Copy raw file**（复制图标）复制完整 JSON。
3. 打开 **DeskSill → 插件中心 → AI Agent 插件工坊**，粘贴到安装框，点击 **「解析并一键安装插件」**。
4. 安装成功后点击 **「放首页」**，即可直接显示在工作台 Bento 首页网格中自由拖拽与调大小！

### 方式二：导入 ZIP 安装包（支持国内免梯加速）

1. 在上方表格点击 **「加速」**（或 **「GitHub」**）下载 `<plugin-id>.zip`（每个仅 8–17 KB）。
2. 打开 **DeskSill → 插件中心 → 扩展插件库 → 导入 ZIP 包**，选中下载好的 `.zip` 即可秒装。

> 💡 **提示**：所有插件均兼容 **DeskSill v1.3.0+** 的 **海屿晴蓝 / 星河靛蓝 / 森语翠绿** 三套主题色与浅色 / 深色模式；如果你还停留在旧版本，请先升级到 **[DeskSill 最新版](https://github.com/mmmmiss/DeskSill/releases/latest)**（v1.3.0 起支持应用内一键在线更新）。

---

## 🗂️ 仓库结构与自动化索引

```text
DeskSill-Plugins/
├── plugins/
│   ├── vocab-notebook/        # manifest.json + index.html + bundle.json
│   ├── quick-scratchpad/
│   ├── daily-review/
│   └── exam-countdown/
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
