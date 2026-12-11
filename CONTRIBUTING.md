# 开发

使用 Node >= 22.6、npm 与 `package-lock.json`，先运行 `npm ci`。项目范围是休息站及原仓库问卷，技术结构见 [ARCHITECTURE.md](ARCHITECTURE.md)。

问卷公开范围从 `src/lib/home-facets.ts` 和注册表派生，不因新增源文件自动公开。修改题目或评分后运行 `npm test`、`npm run audit:flagship`、类型与 lint 检查。界面还须按 [QA_CHECKLIST.md](QA_CHECKLIST.md) 检查。

不得提交凭据、浏览器个人记录或 `.env`。主站发布遵循集成仓库现行流程，当前 CI 仅校验并生成插件产物。
