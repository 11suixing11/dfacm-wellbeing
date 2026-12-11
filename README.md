# d&f 选手休息站

[打开休息站](https://dfacm.xyz/wellbeing) · [浏览问卷](https://dfacm.xyz/wellbeing#questionnaires) · [Hydro 接入](integrations/hydro/README.md) · [贡献说明](CONTRIBUTING.md)

写代码累了、一道题卡住了，或者只是想换个节奏，可以来这里坐一会儿。

**dfacm-wellbeing** 是 [d&f 算法网](https://dfacm.xyz/) 的选手休息站。它直接嵌入 Hydro，沿用主站的导航、账号入口、背景、页脚和深浅主题；训练与题目页面可以进入休息站，再回到刚才的题目和章节。React 组件也可通过 Next.js 独立运行，方便本地开发与预览。

## 可以做什么

| 内容 | 体验 |
| --- | --- |
| 看看远处 | 风景、环境声混音和小憩计时 |
| 换个心情 | 放下心事、捏泡泡、花瓣上色等轻互动 |
| 调整节奏 | 呼吸练习、赛前清单和针对做题情境的建议 |
| 了解自己 | 默认收起的问卷目录，中英切换、前后翻题、结果解读 |
| 记下感受 | “事实—感受—下一步”复盘，主动保存到当前浏览器 |

问卷只保留原 Know Yourself 项目中经过审阅的 **16 份**。源码、注册表、公开目录和发布产物统一为这一范围，其余 177 份及对应构建分块已删除。保留问卷的原题、标准定义和评分保持兼容，界面统一为休息站的使用方式。

| 方向 | 保留的问卷 |
| --- | --- |
| 自我认知 | MBTI 人格、大五人格、人格原型、动物人格 |
| 情绪与能量 | 情绪调节、情绪韧性、自我关怀、压力韧性 |
| 关系互动 | 依恋风格、沟通风格、冲突处理方式、边界感 |
| 工作与生活 | 职业价值观、工作风格、生活满意度、生活一致性 |

项目已精简为休息工具与问卷；原独立账号、社区、图像札记、上传、云同步、徽章、统计和 AI 解读及其服务端接口已移除。

## 本地启动

使用 **Node.js 22.6+** 和 npm，依赖版本以 `package-lock.json` 为准。以下命令适用于 PowerShell 7，也可在 Linux shell 中运行：

```powershell
git clone https://github.com/11suixing11/dfacm-wellbeing.git
cd dfacm-wellbeing
npm ci
npm run dev -- --hostname 127.0.0.1
```

打开 **http://127.0.0.1:3333/**。本地运行无需数据库、邮件服务、账号密钥或 AI 配置。

需要查看主站布局时，将 [dfacm-oj](https://github.com/11suixing11/dfacm-oj) 的完整站点工作区放在相邻 `dfacm` 目录，或设置 `DFACM_SITE_ROOT` 指向该目录，然后运行：

```powershell
npm run preview:site
```

打开 **http://127.0.0.1:3335/wellbeing**。该预览读取主仓库 `plugin-dfacm-site-ui/` 的模板与资源，并复用其中的开发依赖；`/training` 和 `/p/P1001` 是用于检查站内往返的固定示例。它没有连接 Hydro 账号、题库和评测服务。主仓库尚未完整收录站点层基线时，请使用已有完整工作区；单独克隆本项目可直接使用 3333 或下述 3334 预览。

## 接入 Hydro

```powershell
npm run package:hydro
npm run preview:hydro
```

插件资源预览位于 **http://127.0.0.1:3334/wellbeing**。实际插件产物在 `build/dfacm-wellbeing/`，包含 Hydro 入口、模板、浏览器资源、许可和逐文件 SHA-256 清单。服务器复用现有 Hydro，不运行第二套 Next.js 服务。

发布时核对 `manifest.json`，安装**完整产物目录**，再按实例原有方式注册 addon 并重启。问卷采用按需加载分块，只更新 `station.js` 或 `station.css` 会漏掉必需资源。主站训练和日常题目入口由站点层模板接入，比赛题面保持现有流程。

`returnTo` 保留支持的同站题目、训练、工作台等页面的查询参数与锚点，并校验目标范围；不接受的地址回到训练目录。安装、宿主主题、PJAX 生命周期和回退说明见 [Hydro README](integrations/hydro/README.md)，本次接入记录见 [主站嵌入与验收](docs/site-integration-2026-12-11.md)。GitHub Actions 只验证和产出插件，不自动发布生产。

## 数据与旧版本兼容

问卷与复盘仅在点击保存后写入当前浏览器。问卷每份保留最近一次明确保存，可恢复或删除；复盘与声音继续沿用已有存储协议。

| 数据 | 浏览器存储键 |
| --- | --- |
| 问卷回答 | `dfacm:wellbeing:questionnaires:v1` |
| 本机复盘 | `dfacm:wellbeing:reflections:v1` |
| 声音混音 | `dfacm:wellbeing:sound-mix:v1` |

独立 Next.js 预览会将旧 `/assessments/`、`/test/[id]/`、`/quiz/[type]/` 和 `/result/[type]/` 问卷地址跳转到对应休息站入口。“读取本机回答”可以主动读取**同源** `know-yourself:v3` 中的有效原始回答，并保留旧数据；只有结果摘要的旧云端记录无法重建回答。

这些记录不上传问卷服务端，也不关联 Hydro 账号。存储是本机明文，同源脚本与共用浏览器的其他使用者可能读取；更换域名、端口或设备不会自动迁移，清除浏览器数据会删除记录。问卷与文案用于日常自我观察，不提供诊断或治疗。

## 开发与验证

```powershell
npm run lint
npm run typecheck
npm test
npm run audit:flagship
npm run audit:a11y
npm run build
npm run package:standalone
```

`npm test` 覆盖问卷注册、评分、媒体映射、本机存储、休息工具、返回路径以及 Hydro 路由和构建清单。浏览器检查项见 [QA_CHECKLIST.md](QA_CHECKLIST.md)，生产验收范围以发布记录为准。

本次 16 份问卷的精简范围与验证见 [精简记录](docs/questionnaire-curation-2026-12-11.md)。

| 目录 | 职责 |
| --- | --- |
| `src/components/wellbeing/` | Next.js 和 Hydro 共用的休息站与问卷界面 |
| `src/lib/tests/` | 16 份原问卷内容与旧评分兼容支持 |
| `src/lib/quiz-definitions/`、`src/core/quiz/` | 公开定义、目录与评分核心 |
| `integrations/hydro/` | Hydro addon 入口、模板和安装说明 |
| `scripts/` | 构建、预览、问卷审阅和验证 |
| `docs/` | 精简说明与接入验收记录 |

更多结构信息见 [ARCHITECTURE.md](ARCHITECTURE.md)，设计约定见 [DESIGN.md](DESIGN.md)。

## 来源与许可

本仓库由原 `11suixing11/know-yourself` 改名并演进而来，问卷源文件和评分来自该项目；[改造前的历史版本](https://github.com/11suixing11/dfacm-wellbeing/tree/50f022aa1f86b9f5f33cea11f110380ca2f8a532) 可继续查阅。代码沿用 [MIT License](LICENSE)，保留原版权声明。React 等构建依赖的许可随 Hydro 产物一并保留；主站及其其他组件分别遵循各自许可。
