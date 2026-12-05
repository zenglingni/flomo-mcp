# flomo-mcp

Write notes to flomo.

## Usage

```json
{
  "mcpServers": {
    "flomo-mcp": {
      "command": "npx",
      "args": ["-y", "flomo-mcp"],
      "env": {
        "FLOMO_API_URL": "https://flomoapp.com/iwh/xxx/xxx/"
      }
    }
  }
}
```

把项目上传到 GitHub 是个好习惯！不过在直接敲 `git push` 之前，我们必须先做一件事：**防止把敏感信息和不需要的文件传上去**。

因为我们在之前的对话里暴露过你的 flomo token，并且 Node 项目会产生大量不需要提交的文件夹。

以下是保姆级的发布流程：

---

### 第一步：配置 `.gitignore`（最重要）

在项目根目录（`flomo-mcp`）下，创建一个名为 `.gitignore` 的文件，把下面内容复制进去：

```text
# 依赖目录
node_modules/

# 编译产物（一般不建议提交，由 CI/CD 或使用者自行 build）
build/

# 环境变量与敏感信息
.env
.env.local

# macOS 系统文件
.DS_Store

# 日志
*.log
npm-debug.log*
```

> **安全二次确认**：检查一下你的 `src/index.ts` 和 `src/flomo.ts`，确保里面**没有硬编码**你的真实 token（目前代码里是读环境变量和参数，是安全的）。

---

### 第二步：本地初始化 Git 并提交

在你的终端（`flomo-mcp` 目录下）依次执行：

```zsh
# 1. 初始化 git 仓库
git init

# 2. 将当前分支重命名为 main（GitHub 的默认分支）
git branch -M main

# 3. 将所有文件添加到暂存区
git add .

# 4. 检查一下暂存的文件，确保没有 node_modules 和 build
git status

# 5. 提交
git commit -m "feat: init flomo-mcp server"
```

*(注：如果你之前没有配置过 Git 的全局用户名和邮箱，这一步会报错。请先执行 `git config --global user.name "你的名字"` 和 `git config --global user.email "你的邮箱"`)*

---

### 第三步：在 GitHub 上创建空仓库

1. 登录 [GitHub](https://github.com/)。
2. 点击右上角的 `+` 号，选择 **New repository**。
3. 填写 `Repository name`（例如：`flomo-mcp`）。
4. **不要**勾选 "Add a README file"、"Add .gitignore" 或 "Choose a license"（保持完全空白）。
5. 点击 **Create repository**。

---

### 第四步：关联远程仓库并推送

创建成功后，GitHub 会给你展示一长串命令。你只需要复制 `git remote add origin ...` 和 `git push ...` 这两行，在你的终端里执行：

```zsh
# 1. 关联远程仓库（把后面的 URL 替换成你刚创建的仓库 URL）
git remote add origin https://github.com/你的用户名/flomo-mcp.git

# 2. 推送到 GitHub
git push -u origin main
```

*(如果提示需要输入账号密码，现在 GitHub 不支持密码了，需要输入 Personal Access Token (PAT)。如果你配置了 SSH Key，把上面的 `https://` 换成 `git@` 开头的链接即可)*

---

### 第五步（强烈建议）：写一个 README.md

一个没有 README 的 MCP 项目别人是不会用的。在本地新建一个 `README.md` 文件，可以贴下面这个模板：

```markdown
# Flomo MCP Server

一个基于 Model Context Protocol (MCP) 的服务器，用于将笔记写入 [flomo](https://flomoapp.com/)。

## 特性
- 支持 Markdown 格式（加粗、链接、`#标签` 等）
- 基于官方 `@modelcontextprotocol/sdk` 开发

## 使用方法

### 1. 编译构建
```bash
npm install
npm run build
```

### 2. 获取 flomo Webhook 地址
前往 flomo 扩展与 API 中心，获取专属的 `iwh` Webhook 地址（如 `https://flomoapp.com/iwh/xxx/yyy/`）。

### 3. 配置到 MCP 客户端 (以 Claude Desktop 为例)
修改 `claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "flomo": {
      "command": "node",
      "args": [
        "/绝对路径/flomo-mcp/build/index.js",
        "--flomo_api_url=https://flomoapp.com/iwh/你的token/"
      ]
    }
  }
}
```
```

写好之后，再次执行：
```zsh
git add README.md
git commit -m "docs: add README"
git push
```

### 🎁 进阶建议
1. **修改 license**：如果你想开源，建议在 GitHub 页面上点 `Add file` -> `Create new file`，输入 `LICENSE`，系统会提供 MIT 等协议的模板。
2. **发版到 npm（可选）**：因为这个项目有 `bin` 字段，其实它可以发布到 npm 上，别人就可以直接通过 `npx flomo-mcp` 运行。在终端执行 `npm publish` 即可（前提是你登录了 npm 账号，并且包名 `flomo-mcp` 没被别人占用）。