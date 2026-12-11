# 结构

产品由休息站与问卷组成。Next.js 预览和 Hydro addon 共用 `src/components/wellbeing/`，组件不依赖 Next.js 路由、账号或服务器接口。

| 目录 | 用途 |
| --- | --- |
| `src/components/wellbeing/` | 现有休息工具、问卷目录、答题与结果 |
| `src/lib/wellbeing.ts`、`relaxation.ts`、`soundscape.ts` | 复盘、练习与环境声 |
| `src/lib/questionnaires.ts` | 问卷本机保存、旧回答读取及结果文案适配 |
| `src/lib/tests/` | 保留的 16 份原问卷内容与旧评分 |
| `src/lib/quiz-definitions/` | 16 份公开问卷标准定义 |
| `src/core/quiz/` | 问卷目录、校验与三类评分适配 |
| `integrations/hydro/` | Hydro 页面、模板和插件入口 |
| `scripts/` | 问卷审阅、测试和两种产物打包 |

问卷在展开时加载目录，选择后加载定义与评分。Hydro 使用 ES modules 和带哈希的分块；后端只注册构建目录中固定资源的路由。服务器没有问卷提交接口。

数据写入 `dfacm:wellbeing:questionnaires:v1`，与已有复盘及声音设置分开。保存和删除都校验已有记录，格式异常时拒绝覆盖。旧 `know-yourself:v3` 仅在用户主动读取时提供有效回答，不读账号专用存储，也不改旧数据。

Next.js 的旧问卷 URL 只做跳转，不挂载旧站运行环境。被移除的账号与社区 URL 返回 404。原数据库、媒体或浏览器旧数据不会由源码清理操作删除。
