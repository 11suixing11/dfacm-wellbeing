# 本地构建与主站接入

主站使用 `npm run package:hydro` 生成的 addon，详见 [Hydro README](../integrations/hydro/README.md)。当前源码没有自动向原 Know Yourself 服务器发布的流程。

独立 Next.js 预览：

```powershell
npm run build
npm run package:standalone
$env:PORT = '3333'
$env:HOSTNAME = '127.0.0.1'
npm start
```

运行原生 Next.js standalone server，不再启动媒体 worker，也不需要 SQLite、SMTP、Turnstile 或第二套账号。Windows 构建产物用于本机验证；要运行于 Linux 应在目标系统构建。

插件发布前备份当前 addon、核对 manifest、在隔离 Hydro 验证后按主站流程发布。源码或 fixture 检查不能替代真实主站验收。
