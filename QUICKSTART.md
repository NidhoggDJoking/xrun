# xrun 快速开始指南

## 安装

### 方式 1: 全局安装（推荐）

```bash
npm install -g xrun
```

### 方式 2: 本地开发

```bash
# 克隆仓库
git clone <repository-url>
cd xrun

# 安装依赖
npm install

# 创建全局链接
npm link
```

## 基本使用

### 1. 添加第一个项目

```bash
xrun add oms --command "nvm use 10 && npm run dev"
```

输出：
```
✓ Project 'oms' configured successfully
  Command: nvm use 10 && npm run dev
```

### 2. 查看所有项目

```bash
xrun list
```

输出：
```
Configured projects:

  oms
    Command: nvm use 10 && npm run dev
    Created: 2024-01-15 10:30:00
    Updated: 2024-01-15 10:30:00

Total: 1 project(s)
```

### 3. 运行项目

```bash
xrun run oms
```

输出：
```
Running project: oms
Command: nvm use 10 && npm run dev

Now using node v10.24.1 (npm v6.14.12)
> oms@1.0.0 dev
> webpack-dev-server --mode development
...
```

### 4. 修改项目命令

```bash
xrun edit oms --command "nvm use 12 && npm run dev"
```

输出：
```
Old command: nvm use 10 && npm run dev
✓ Project 'oms' updated successfully
New command: nvm use 12 && npm run dev
```

**提示**: 也可以使用 `xrun add` 来更新项目，但 `xrun edit` 会先检查项目是否存在。

### 5. 删除项目

```bash
xrun del oms
```

输出：
```
✓ Project 'oms' deleted successfully
```

## 常见使用场景

### 场景 1: 管理多个前端项目

```bash
# 添加 OMS 项目
xrun add oms --command "nvm use 10 && npm run dev"

# 添加 Admin 项目
xrun add admin --command "nvm use 14 && npm run serve"

# 添加 Mobile 项目
xrun add mobile --command "nvm use 16 && npm start"

# 查看所有项目
xrun list

# 运行特定项目
xrun run oms
```

### 场景 2: 后端项目管理

```bash
# API 服务
xrun add api --command "cd backend && npm run dev"

# 数据库迁移
xrun add db-migrate --command "cd backend && npm run migrate"

# 启动 Redis
xrun add redis --command "redis-server"
```

### 场景 3: 全栈项目

```bash
# 前端开发服务器
xrun add frontend --command "cd client && npm run dev"

# 后端 API 服务器
xrun add backend --command "cd server && npm run dev"

# 数据库
xrun add database --command "docker-compose up postgres"
```

## 高级技巧

### 使用别名

```bash
# 删除命令的别名
xrun delete oms  # 等同于 xrun del oms
xrun rm oms      # 等同于 xrun del oms
```

### 复杂命令链

```bash
# 多个命令串联
xrun add deploy --command "npm run build && npm run test && npm run deploy"

# 使用 OR 操作符
xrun add start --command "npm start || npm run dev"
```

### 环境变量

```bash
# 设置环境变量
xrun add prod --command "NODE_ENV=production npm start"

# 多个环境变量
xrun add dev --command "NODE_ENV=development PORT=3000 npm start"
```

## 故障排除

### 问题 1: 命令未找到

```bash
# 确保已全局安装或使用 npm link
npm link

# 或者使用完整路径
node /path/to/xrun/bin/xrun.js --help
```

### 问题 2: 配置文件损坏

```bash
# 备份当前配置
cp ~/.xrunrc.json ~/.xrunrc.json.backup

# 删除损坏的配置（将创建新的默认配置）
rm ~/.xrunrc.json

# 重新添加项目
xrun add oms --command "nvm use 10 && npm run dev"
```

### 问题 3: 权限错误

```bash
# 检查配置文件权限
ls -la ~/.xrunrc.json

# 应该显示 -rw------- (600)
# 如果不是，手动设置：
chmod 600 ~/.xrunrc.json
```

## 下一步

- 阅读完整的 [README.md](README.md) 了解更多功能
- 查看 [CHANGELOG.md](CHANGELOG.md) 了解版本历史
- 贡献代码或报告问题

## 获取帮助

```bash
# 查看帮助
xrun --help

# 查看特定命令的帮助
xrun add --help
xrun run --help
```
