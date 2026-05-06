# Quiet Chat

> 一个安静的AI对话工具 · 基于 DeepSeek API · Svelte 5 构建

**意图核心**：做一个quiet chat工具

| 安静 | 专注 | 简洁 | 私密 |
|------|------|------|------|
| 不被打扰 | 不分散注意力 | 不复杂 | 不公开 |

---

## 快速开始

```bash
npm install
npm run dev      # 开发（热重载）
npm run build    # 构建单文件 → dist/index.html
```

构建后直接双击 `dist/index.html` 即可使用。

## 功能

- 流式对话 + 思考模式
- 修改消息 / 重新生成（创建分支）
- 分支地图（树形结构）
- 温度控制（滑块 + 实时提示）
- API Key AES-256-GCM 加密存储
- 主密码保护 + 超时自动清除
- 暗色/亮色模式

## 技术栈

Svelte 5 + Vite 6 + vite-plugin-singlefile

## 意图框架

详见 [docs/quiet-chat-design.md](../docs/quiet-chat-design.md)（不提交到 GitHub）
