# 前端运行手册

本手册涵盖 `frontend/`（React + Webpack）项目的构建、调试与部署流程。

## 环境要求

- Node.js 18+（建议与团队统一使用 `nvm` 管理版本）
- npm 10+

## 安装依赖

```bash
cd frontend
npm install
```

## 本地调试

```bash
npm run dev
```

- Dev Server 监听 `http://localhost:5173`，默认会将 `/api/*` 请求代理到 `http://localhost:8787`，便于和本地 `wrangler dev` 同时运行。
- 如果需要使用线上 Worker，可在启动前设置 `BACKEND_URL`，该值会通过 `DefinePlugin` 注入到 `__BACKEND_URL__`。

### 调试建议

- 使用浏览器 DevTools 检查 `/api/lyrics` 请求是否成功。
- 如需排查构建配置，可在 `webpack.config.js` 中临时加入 `devtool: 'source-map'`。
- `npm run preview` 使用 `serve dist` 预览生产包，可复现大多数打包时的问题。

## 构建产物

```bash
# BACKEND_URL 会写入打包代码，用于生产环境访问指定的 Worker
BACKEND_URL="https://<your-worker>.workers.dev" npm run build
```

- 构建输出位于 `frontend/dist/`，文件名带有 `contenthash`，可直接上传到任意静态资源托管平台。
- CI/CD 中若需要跳过缓存，可搭配 `npm ci && npm run build`。

## 部署流程

1. 在 CI 或本地执行 `npm run build`，得到 `dist/`。
2. 将 `dist/` 上传到静态托管（如 Cloudflare Pages、Vercel、Netlify 或 GitHub Pages）。
3. 若静态托管域名与 Worker 不同，需要在打包时显式指定 `BACKEND_URL` 或在托管平台提供同名环境变量。
4. 部署完成后，通过 `/health` 或页面提交表单验证与后端的连通性。

## 常见问题

- **跨域错误**：确保 Worker 端允许来自前端域名的请求，或通过反向代理将 `/api` 指向 Worker。
- **接口 5xx**：可在浏览器网络面板查看响应体；若返回 `生成结果格式异常`，请检查 Worker 日志确保模型输出满足 `lyricsSchema`。
