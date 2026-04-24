# xrun 使用示例

## 基本操作示例

### 示例 1: 完整的项目生命周期

```bash
# 1. 添加新项目
xrun add my-app --command "npm run dev"
# ✓ Project 'my-app' configured successfully

# 2. 查看项目列表
xrun list
# Configured projects:
#   my-app
#     Command: npm run dev

# 3. 运行项目
xrun run my-app
# Running project: my-app
# Command: npm run dev
# [项目输出...]

# 4. 修改项目命令
xrun edit my-app --command "npm run start"
# Old command: npm run dev
# ✓ Project 'my-app' updated successfully
# New command: npm run start

# 5. 删除项目
xrun del my-app
# ✓ Project 'my-app' deleted successfully
```

## 实际场景示例

### 场景 1: 前端项目管理

```bash
# Vue 项目
xrun add vue-admin --command "nvm use 14 && npm run serve"

# React 项目
xrun add react-app --command "nvm use 16 && npm start"

# Angular 项目
xrun add ng-dashboard --command "nvm use 18 && ng serve"

# 运行特定项目
xrun run vue-admin
```

### 场景 2: 多环境管理

```bash
# 开发环境
xrun add app-dev --command "NODE_ENV=development npm run dev"

# 测试环境
xrun add app-test --command "NODE_ENV=test npm run start"

# 生产环境（本地预览）
xrun add app-prod --command "NODE_ENV=production npm run preview"

# 切换环境
xrun run app-dev
xrun run app-test
```

### 场景 3: 微服务架构

```bash
# API 网关
xrun add gateway --command "cd services/gateway && npm run dev"

# 用户服务
xrun add user-service --command "cd services/user && npm run dev"

# 订单服务
xrun add order-service --command "cd services/order && npm run dev"

# 支付服务
xrun add payment-service --command "cd services/payment && npm run dev"

# 启动特定服务
xrun run user-service
```

### 场景 4: 全栈开发

```bash
# 前端开发服务器
xrun add frontend --command "cd client && npm run dev"

# 后端 API 服务器
xrun add backend --command "cd server && npm run dev"

# 数据库（Docker）
xrun add database --command "docker-compose up postgres"

# Redis 缓存
xrun add redis --command "docker-compose up redis"

# 启动完整堆栈（需要多个终端）
# 终端 1: xrun run database
# 终端 2: xrun run redis
# 终端 3: xrun run backend
# 终端 4: xrun run frontend
```

### 场景 5: 构建和部署

```bash
# 开发构建
xrun add build-dev --command "npm run build:dev"

# 生产构建
xrun add build-prod --command "npm run build && npm run optimize"

# 运行测试
xrun add test --command "npm run test:unit && npm run test:e2e"

# 代码检查
xrun add lint --command "npm run lint && npm run format"

# 部署到测试环境
xrun add deploy-test --command "npm run build && scp -r dist/ user@test-server:/var/www/"

# 部署到生产环境
xrun add deploy-prod --command "npm run build && npm run test && scp -r dist/ user@prod-server:/var/www/"
```

### 场景 6: 数据库管理

```bash
# 数据库迁移
xrun add db-migrate --command "cd backend && npm run migrate"

# 数据库回滚
xrun add db-rollback --command "cd backend && npm run migrate:rollback"

# 数据库种子数据
xrun add db-seed --command "cd backend && npm run seed"

# 数据库备份
xrun add db-backup --command "pg_dump mydb > backup_$(date +%Y%m%d).sql"
```

### 场景 7: 开发工具链

```bash
# 启动 Storybook
xrun add storybook --command "npm run storybook"

# 启动文档服务器
xrun add docs --command "npm run docs:dev"

# 启动 Mock API 服务器
xrun add mock-api --command "json-server --watch db.json --port 3001"

# 启动代理服务器
xrun add proxy --command "http-proxy-middleware --target http://api.example.com"
```

### 场景 8: 复杂命令链

```bash
# 清理 + 安装 + 构建
xrun add fresh-build --command "rm -rf node_modules && npm install && npm run build"

# 测试 + 构建 + 部署
xrun add ci-cd --command "npm run test && npm run build && npm run deploy"

# 多命令并行（使用 &）
xrun add dev-all --command "npm run api & npm run web & npm run mobile"

# 条件执行（使用 ||）
xrun add safe-start --command "npm run migrate || echo 'Migration failed' && npm start"
```

## 命令对比

### add vs edit

```bash
# add: 创建新项目或更新现有项目
xrun add my-project --command "npm run dev"
# 如果项目不存在 → 创建
# 如果项目存在 → 更新

# edit: 只更新现有项目
xrun edit my-project --command "npm run start"
# 如果项目不存在 → 报错
# 如果项目存在 → 更新

# 推荐使用场景：
# - 首次添加项目: 使用 add
# - 修改现有项目: 使用 edit（更安全，避免拼写错误）
```

### del 的别名

```bash
# 以下命令完全等价
xrun del my-project
xrun delete my-project
xrun rm my-project
```

### edit 的别名

```bash
# 以下命令完全等价
xrun edit my-project --command "npm start"
xrun update my-project --command "npm start"
```

## 错误处理示例

### 错误 1: 项目不存在

```bash
xrun run nonexistent
# Error: Project 'nonexistent' not found
# Run "xrun list" to see available projects
```

### 错误 2: 无效的项目名称

```bash
xrun add "my/project" --command "npm start"
# Error: Invalid project name. Use only alphanumeric characters, hyphens, and underscores
```

### 错误 3: 空命令

```bash
xrun add my-project --command ""
# Error: Command cannot be empty
```

### 错误 4: 编辑不存在的项目

```bash
xrun edit nonexistent --command "npm start"
# Error: Project 'nonexistent' not found
# Run "xrun list" to see available projects
# Use "xrun add" to create a new project
```

## 高级技巧

### 技巧 1: 使用环境变量

```bash
# 设置多个环境变量
xrun add my-app --command "PORT=3000 NODE_ENV=development DEBUG=* npm start"

# 使用 .env 文件
xrun add my-app --command "source .env && npm start"
```

### 技巧 2: 使用别名简化命令

```bash
# 在 ~/.bashrc 或 ~/.zshrc 中添加
alias xr="xrun run"
alias xa="xrun add"
alias xe="xrun edit"
alias xl="xrun list"
alias xd="xrun del"

# 使用别名
xr my-app        # 等同于 xrun run my-app
xa test --command "npm test"  # 等同于 xrun add test --command "npm test"
```

### 技巧 3: 项目命名规范

```bash
# 推荐的命名规范
xrun add frontend-dev --command "..."
xrun add frontend-prod --command "..."
xrun add backend-api --command "..."
xrun add backend-worker --command "..."

# 按功能分组
xrun add build-dev --command "..."
xrun add build-prod --command "..."
xrun add test-unit --command "..."
xrun add test-e2e --command "..."
```

### 技巧 4: 查看配置文件

```bash
# 查看配置文件内容
cat ~/.xrunrc.json

# 格式化显示
cat ~/.xrunrc.json | python -m json.tool

# 或使用 jq
cat ~/.xrunrc.json | jq
```

### 技巧 5: 备份和恢复

```bash
# 备份配置
cp ~/.xrunrc.json ~/xrunrc-backup-$(date +%Y%m%d).json

# 恢复配置
cp ~/xrunrc-backup-20240120.json ~/.xrunrc.json

# 导出配置到项目
cp ~/.xrunrc.json ./xrun-config.json
```

### 技巧 6: 团队共享配置

```bash
# 1. 导出配置到项目
cp ~/.xrunrc.json ./team-xrun-config.json

# 2. 提交到 Git
git add team-xrun-config.json
git commit -m "Add team xrun configuration"

# 3. 团队成员导入配置
cp team-xrun-config.json ~/.xrunrc.json
```

## 常见工作流

### 工作流 1: 每日开发

```bash
# 早上开始工作
xrun list                    # 查看可用项目
xrun run my-project          # 启动开发服务器

# 开发过程中
# [编写代码...]

# 下班前
# Ctrl+C 停止服务器
```

### 工作流 2: 新项目设置

```bash
# 1. 克隆项目
git clone https://github.com/user/project.git
cd project

# 2. 安装依赖
npm install

# 3. 添加到 xrun
xrun add project-name --command "npm run dev"

# 4. 运行
xrun run project-name
```

### 工作流 3: 项目切换

```bash
# 停止当前项目（Ctrl+C）

# 查看可用项目
xrun list

# 切换到另一个项目
xrun run another-project
```

### 工作流 4: 部署流程

```bash
# 1. 运行测试
xrun run test

# 2. 构建生产版本
xrun run build-prod

# 3. 部署
xrun run deploy-prod
```

## 总结

xrun 的核心优势：
- ✅ 简化复杂命令
- ✅ 快速切换项目
- ✅ 统一管理配置
- ✅ 提高开发效率
- ✅ 减少记忆负担

记住这些核心命令：
- `xrun add` - 添加新项目
- `xrun edit` - 修改现有项目
- `xrun list` - 查看所有项目
- `xrun run` - 运行项目
- `xrun del` - 删除项目
