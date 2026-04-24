# xrun

一个用于简化本地项目运行多个命令的 CLI 工具。

## 功能特性

- 🚀 快速运行预配置的项目命令
- 📝 简单的命令管理（添加、列表、删除）
- 💾 配置持久化存储
- 🎨 彩色终端输出
- ⚡ 实时命令输出流
- 🔒 安全的配置文件权限

## 安装

### 全局安装

```bash
npm install -g xrun
```

### 本地开发

```bash
git clone <repository-url>
cd xrun
npm install
npm link
```

## 使用方法

### 添加项目配置

为项目添加新的命令配置：

```bash
xrun add <project-name> --command "<command>"
```

**示例：**

```bash
# 添加 OMS 项目配置
xrun add oms --command "nvm use 10 && npm run dev"

# 添加 Admin 项目配置
xrun add admin --command "nvm use 14 && npm run serve"
```

### 修改项目配置

修改已存在的项目命令配置：

```bash
xrun edit <project-name> --command "<new-command>"
```

**别名**: `update`

**示例：**

```bash
# 修改 OMS 项目配置
xrun edit oms --command "nvm use 12 && npm run dev"

# 使用别名
xrun update oms --command "nvm use 12 && npm run dev"
```

**注意**: `xrun add` 也可以更新现有项目，但 `xrun edit` 会先检查项目是否存在，更加明确。

### 运行项目命令

执行已配置的项目命令：

```bash
xrun run <project-name>
```

**示例：**

```bash
# 运行 OMS 项目
xrun run oms

# 运行 Admin 项目
xrun run admin
```

### 查看所有项目

列出所有已配置的项目：

```bash
xrun list
```

输出示例：

```
Configured projects:

  oms
    Command: nvm use 10 && npm run dev
    Created: 2024-01-15 10:30:00
    Updated: 2024-01-15 10:30:00

  admin
    Command: nvm use 14 && npm run serve
    Created: 2024-01-16 09:00:00
    Updated: 2024-01-16 09:00:00

Total: 2 project(s)
```

### 删除项目配置

删除不再需要的项目配置：

```bash
xrun del <project-name>
```

**示例：**

```bash
xrun del oms
```

### 查看帮助

```bash
xrun --help
```

### 查看版本

```bash
xrun --version
```

## 配置文件

配置文件存储在用户主目录：`~/.xrunrc.json`

**配置文件格式：**

```json
{
  "version": "1.0.0",
  "projects": {
    "oms": {
      "command": "nvm use 10 && npm run dev",
      "description": "",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

## 项目名称规则

项目名称只能包含：
- 字母数字字符（a-z, A-Z, 0-9）
- 连字符（-）
- 下划线（_）

## 文档

- [README.md](README.md) - 完整文档
- [QUICKSTART.md](QUICKSTART.md) - 快速开始指南
- [EXAMPLES.md](EXAMPLES.md) - 实际使用示例
- [COMMAND_COMPARISON.md](COMMAND_COMPARISON.md) - 命令对比说明
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - 故障排除指南
- [CHANGELOG.md](CHANGELOG.md) - 版本变更历史
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - 项目结构说明

## 常见问题

### 配置文件在哪里？

配置文件位于 `~/.xrunrc.json`

### 如何备份配置？

```bash
cp ~/.xrunrc.json ~/.xrunrc.json.backup
```

### 如何恢复配置？

```bash
cp ~/.xrunrc.json.backup ~/.xrunrc.json
```

### 命令执行失败怎么办？

1. 检查命令是否正确
2. 确保所需的环境已安装（如 nvm、npm 等）
3. 使用 `xrun list` 查看配置的命令

**注意**: xrun 会自动加载你的 shell 配置文件（~/.zshrc 或 ~/.bashrc），所以 nvm、rvm 等工具可以正常使用。

### nvm 命令无法使用？

xrun 已经自动处理了这个问题！它会：
1. 检测你使用的 shell（bash 或 zsh）
2. 自动加载对应的配置文件（~/.bashrc 或 ~/.zshrc）
3. 使用交互式登录 shell 执行命令

所以 `nvm use 14 && npm run dev` 这样的命令可以直接使用。

### 如何更新项目命令？

有两种方式：

**方式 1: 使用 edit 命令（推荐）**

```bash
xrun edit oms --command "nvm use 12 && npm run dev"
```

**方式 2: 使用 add 命令**

```bash
xrun add oms --command "nvm use 12 && npm run dev"
```

`edit` 命令会先检查项目是否存在，如果不存在会提示错误。`add` 命令则会创建新项目或更新现有项目。

## 系统要求

- Node.js >= 14.0.0
- 支持的操作系统：Linux、macOS、Windows

## 开发

### 运行测试

```bash
npm test
```

### 代码检查

```bash
npm run lint
```

### 代码格式化

```bash
npm run format
```

### 测试覆盖率

```bash
npm run test:coverage
```

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT
