# 休息站与问卷整合

2026-12-11：按当前需求，保留现有休息站和原仓库问卷；删除原账号、社区、图像札记、云同步及其服务器、依赖、旧皮肤和部署流程。旧休息工具的行为与存储键继续沿用。

193 份原问卷源文件保持保留。公开范围沿用原仓库审阅后的 16 份，没有将其余内容自动开放。新问卷 UI 采用休息站的样式、可随时退出及明确保存方式，Next.js 和 Hydro 共用实现。

旧问卷链接跳转到 `/wellbeing/?questionnaire=<id>#questionnaires`。旧本机回答通过明确操作读取；只有云端结果摘要的旧记录无法重新评分。清理源码不删除 `.data/`、浏览器记录或任何生产数据。

构建、限制与验收入口见 [README](../README.md)、[QA checklist](../QA_CHECKLIST.md) 和 [Hydro 集成](../integrations/hydro/README.md)。本轮本地验证结果见 [验收记录](questionnaire-integration-qa-2026-12-11.md)。2026-12-11 已定向发布到主站，生产清单和验证边界见 [站内衔接与发布记录](site-integration-2026-12-11.md)。
