# 2026-12-11 主站嵌入与练题往返

本轮参考 dfacm.xyz 的实际匿名首页和 `/wellbeing` 页面，并对照本地 `dfacm` 仓库。改动前线上已有休息站 addon，尚无新增问卷。此前 3333 端口是独立 Next.js 预览，无法代表主站中的最终布局。新版已于 2026-12-11 14:53（北京时间）发布至 https://dfacm.xyz/wellbeing 。

## 实现

- Hydro 模板继承原 `layout/basic.html`，使用主站内容容器，复用玻璃导航、背景画、账号入口及页脚。React 嵌入模式不渲染第二套品牌头尾，主题来自 `--df-*`，不建立另一份站内主题偏好。
- 页面提供当前位置、返回训练或原题按钮，以及休息、放下心事、轻互动、问卷和做题感受的分区链接。原问卷内容、评分、明确保存和本机存储协议沿用上一轮实现。
- 主站新增共享 `dfacm/wellbeing_entry.html`，接入训练目录、路线详情和日常题目侧栏。链接带 `returnTo`，保留原题、域前缀、训练参数、筛选及章节锚点。比赛题面不增加入口。
- 返回路径仅接受明确支持的站内练习页面，拒绝外部地址、执行协议与无关路由；无效参数回到训练目录。没有显式参数时可采用同源来源页，不持久保存浏览历史。
- 与工作台重名的 `wb-main`、面包屑和分区标题样式限定在 `.wb-shell` 内，避免模块 CSS 在导航后影响宿主页。
- 模块内片段链接保留浏览器原生跳转，阻止宿主平滑滚动处理器接管，并显式展开对应的 details。生产 Hydro 的处理器使用 `pushState`，不会触发 `hashchange` 且会丢弃查询参数；此修正覆盖“了解自己”展开、关闭后再次打开及 `returnTo` 保留。
- 新增 `npm run preview:site`，在 3335 端口直接读取相邻主仓库的共享模板与资源，公开 Hydro 基础 CSS 缓存于忽略目录 `.tmp-browser/site-shell/`。预览中的训练和题目是固定示例，其他站点入口指向 dfacm.xyz。

## 代码位置

源仓库：`src/components/wellbeing/wellbeing-station.tsx`、`src/app/styles/wellbeing.css`、`src/lib/station-navigation.ts`、`integrations/hydro/templates/dfacm_wellbeing.html`、`scripts/preview-site.mjs`。

主仓库：`plugin-dfacm-site-ui/templates/dfacm/wellbeing_entry.html`、`dfacm/training_index.html`、`dfacm/problem_detail.html` 与 `templates/training_detail.html`；插件构建同步到 `plugin-dfacm-wellbeing/`。发布时需要同时审阅站点模板和完整 addon 产物，新增问卷包含按需加载分块，不能只复制两个入口文件。

## 本地验证与边界

主仓库导航、训练目录、路线起步和共享入口的 18 项测试通过，站点构建检查覆盖 79 份模板。返回路径的正反例测试、Hydro 路由与清单测试、lint 和 TypeScript 检查通过。

浏览器检查记录在忽略目录 `.tmp-browser/site-reference-2026-12-11/`。覆盖共享外壳、16 份问卷入口、完成结果和明确保存、全站主题联动、320–1920px 布局、手机菜单、原题往返、无脚本入口、节点卸载后重挂载、返回路径拒绝，以及页面、字体和问卷分块无错误请求；另外检查模块样式不会改变宿主工作台的同名元素。

该预览读取实际主站模板并运行本地插件，但没有启动真实 Hydro。它与下面的生产检查分开记录；生产登录态、原生 PJAX 全链路、认证后的题目编辑器和代码提交仍未验收。

## 生产发布

2026-12-11 14:53（北京时间）定向发布完整 wellbeing addon（239 个 manifest 条目及 manifest 本身）、四份站点模板和两份对应的运行源码下载包，共 246 个目标。未全量部署主站工作区的其他改动。批次为 `/root/swpu-deploy-backups/wellbeing-embedding-20261211-6uum_ibl`，沿用既有激活锁、前置哈希、私有完整备份及原子替换。

Hydro PID `209446` → `236430`；评测、sandbox、Caddy 保持在线且 PID 不变。addon 注册配置 SHA-256 保持 `123783f3af41670c8c0c2e467ae6720fd31aeb89ec813a60b0c160570146060a`，插件顺序未改。构建 manifest SHA-256 为 `0583848f292e2c61566435db1b87e27d73e1c3bf65776ffc4df3d8a22d7ca2ba`。

发布后十项服务内页面检查通过，包含休息站、训练入口、题库、日历、AI 项目、隐私页与注册页。独立复核 246 个目标的 SHA-256 与权限、源码包 1624 个文件清单、全部运行模板及插件与包内维护源码一致；232 个 JS/CSS 资源路由全部返回 200 且响应哈希匹配。初次连续批量探测出现 403，改为间隔请求后全部通过，没有修改服务限流配置。

公网 `/legal/source/download` 的实际下载为 18,058,016 字节，SHA-256 `3c7971683ec9f8da5c39f4094a3756c3910b344a016bfaeb8625dad9c195787c`，与生产两份副本及发布回执一致。公开包包含休息站问卷的完整维护源码、锁文件和构建脚本，不包含本机回答、认证配置或用户数据。

私有生产证据在主仓库 `qa/wellbeing-embedding-2026-12-11/`。恢复时持有同一激活锁，核对本批 inventory、receipt、原文件和当前哈希；只恢复本批四份模板、完整 addon 和两份源码包，随后重启 Hydro 并验证。若后续已有发布，应先合并当前变化，避免覆盖其他维护。

## 仓库维护

2026-12-11 15:17 补发宿主片段链接兼容修正，批次 `/root/swpu-deploy-backups/wellbeing-anchor-20261211-51g2hk32`。修正前在真实宿主完成初始化后复现“地址已变、问卷未展开”，并确认 Hydro 原生平滑滚动使用丢弃查询参数的 `pushState`；候选在相同线上 HTML 和原生脚本中验证展开、关闭后重开及返回参数保留通过。

补发后 Hydro PID `236430` → `237012`，其余服务及 addon 配置保持原样；十项服务内检查、246 个目标及全部 232 个资源路由复核通过。最终 manifest SHA-256 为 `01601a3eab6ca2ace438175b36d452a68e6b5b7ba9908666bcacb2f928fd615f`。最终公网源码包为 18,060,582 字节，SHA-256 `4100a82dcbddbc313e3fc22b45a1d434c41341d941e2e8fb33f036389ef01023`；它取代前一批源码包，前文旧哈希保留为发布历史。

源仓库由 `11suixing11/know-yourself` 改名为 [11suixing11/dfacm-wellbeing](https://github.com/11suixing11/dfacm-wellbeing)，保留提交历史和 MIT 版权。README 已围绕休息站、问卷兼容、Hydro 集成、本机数据与本地预览重写；仓库主页指向生产休息站。GitHub Actions 仅验证和构建产物。

## 最终验收

最终生产版本在两组匿名 Chrome 会话完成七组功能检查：主站外壳与可选问卷、实际问卷分块与完成评分、明确保存/刷新后主动恢复/删除、原生深浅主题及 320–1920px 布局、真实训练与题目往返、挂载节点移除和恢复、返回地址校验与无 JavaScript 入口。关闭问卷后重新点击入口和带 `returnTo` 的分区跳转均通过。

页面脚本错误、站内失败请求和网络写请求均为 0。真实题目页的第三方头像 `cn.gravatar.com` 有三次 DNS 解析失败，另有切页时取消的背景图请求；原始失败记录保留，没有把它们计为问卷资源失败。汇总为主仓库忽略目录 `qa/wellbeing-embedding-2026-12-11/production-browser-final.json`，不把匿名检查扩展为真实登录、编辑器、提交或完整原生 PJAX 的验收。

源仓库功能提交 `8db9211`、兼容修复 `26def94` 已同步 GitHub，兼容修复的 [CI](https://github.com/11suixing11/dfacm-wellbeing/actions/runs/48736113140) 全部通过。主站发布副本提交 `73e1230` 已同步，原有工作区其他未提交工作保留。主站 [CI](https://github.com/11suixing11/dfacm-oj/actions/runs/48736357882) 的仓库、采集器和密钥检查通过，日历原有测试 `a broken data file falls back to the last good copy and flags itself` 仍因读取 `undefined.id` 失败；改动前的 CI 同样失败，本次没有改日历代码。
