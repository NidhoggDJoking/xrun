# xrun 故障排除指南

## 常见问题和解决方案

### 问题 1: nvm 命令不可用

**症状**:
```bash
xrun run my-project
# /bin/sh: nvm: command not found
```

**原因**: 
早期版本的 xrun 使用非交互式 shell，无法加载 nvm。

**解决方案**:
✅ **已在 v1.2.0 修复！** 更新到最新版本即可。

```bash
# 检查版本
xrun --version

# 如果版本 < 1.2.0，请更新
cd /path/to/xrun
git pull
npm install
npm link
```

**工作原理**:
- xrun 现在自动检测你的 shell（bash/zsh）
- 自动加载配置文件（~/.bashrc 或 ~/.zshrc）
- 使用交互式登录 shell 执行命令

---

### 问题 2: 命令在终端可以运行，但 xrun 运行失败

**症状**:
```bash
# 在终端直接运行 - 成功
nvm use 14 && npm run dev

# 使用 xrun 运行 - 失败
xrun run my-project
# Error: ...
```

**可能原因**:

#### 原因 1: 相对路径问题

**检查**:
```bash
# 查看当前目录
pwd

# 查看项目配置
xrun list
```

**解决方案**:
使用绝对路径或确保在正确的目录运行：

```bash
# 方案 1: 使用绝对路径
xrun add my-project --command "cd /full/path/to/project && npm run dev"

# 方案 2: 在项目目录运行
cd /path/to/project
xrun run my-project
```

#### 原因 2: 环境变量未设置

**检查**:
```bash
# 查看环境变量
echo $NODE_ENV
echo $PATH
```

**解决方案**:
在命令中显式设置环境变量：

```bash
xrun add my-project --command "NODE_ENV=development npm run dev"
```

#### 原因 3: 权限问题

**检查**:
```bash
# 检查文件权限
ls -la ~/.xrunrc.json
```

**解决方案**:
```bash
# 修复权限
chmod 600 ~/.xrunrc.json
```

---

### 问题 3: 配置文件损坏

**症状**:
```bash
xrun list
# Error: Configuration file is corrupted: ...
```

**解决方案**:

#### 方案 1: 备份并重建

```bash
# 备份损坏的配置
cp ~/.xrunrc.json ~/.xrunrc.json.backup

# 删除损坏的配置
rm ~/.xrunrc.json

# xrun 会自动创建新的默认配置
xrun list
# No projects configured

# 重新添加项目
xrun add my-project --command "..."
```

#### 方案 2: 手动修复

```bash
# 查看配置文件
cat ~/.xrunrc.json

# 使用编辑器修复 JSON 格式
nano ~/.xrunrc.json

# 验证 JSON 格式
cat ~/.xrunrc.json | python -m json.tool
```

---

### 问题 4: xrun 命令未找到

**症状**:
```bash
xrun --version
# command not found: xrun
```

**解决方案**:

#### 方案 1: 使用 npm link

```bash
cd /path/to/xrun
npm link

# 验证
xrun --version
```

#### 方案 2: 检查 PATH

```bash
# 查看 npm 全局 bin 目录
npm bin -g

# 确保在 PATH 中
echo $PATH

# 如果不在，添加到 ~/.bashrc 或 ~/.zshrc
export PATH="$(npm bin -g):$PATH"

# 重新加载配置
source ~/.bashrc  # 或 source ~/.zshrc
```

#### 方案 3: 使用完整路径

```bash
# 临时使用
node /path/to/xrun/bin/xrun.js --version

# 创建别名
alias xrun="node /path/to/xrun/bin/xrun.js"
```

---

### 问题 5: 项目未找到

**症状**:
```bash
xrun run my-project
# Error: Project 'my-project' not found
```

**解决方案**:

```bash
# 1. 检查项目名称
xrun list

# 2. 检查拼写
# 项目名称区分大小写

# 3. 如果确实不存在，添加它
xrun add my-project --command "..."
```

---

### 问题 6: 端口已被占用

**症状**:
```bash
xrun run my-project
# Error: Port 3000 is already in use
```

**解决方案**:

#### 方案 1: 停止占用端口的进程

```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>
```

#### 方案 2: 使用不同端口

```bash
# 修改项目配置使用不同端口
xrun edit my-project --command "PORT=3001 npm run dev"
```

---

### 问题 7: npm 依赖未安装

**症状**:
```bash
xrun run my-project
# Error: Cannot find module '...'
```

**解决方案**:

```bash
# 在项目目录安装依赖
cd /path/to/project
npm install

# 或者在命令中包含安装步骤
xrun edit my-project --command "npm install && npm run dev"
```

---

### 问题 8: Node 版本不匹配

**症状**:
```bash
xrun run my-project
# Error: The engine "node" is incompatible with this module
```

**解决方案**:

```bash
# 使用 nvm 切换到正确版本
xrun edit my-project --command "nvm use 14 && npm run dev"

# 或者检查项目要求的版本
cat /path/to/project/package.json | grep "engines"
```

---

### 问题 9: 命令执行很慢

**可能原因**:

1. **首次运行**: nvm 需要下载 Node.js 版本
2. **npm install**: 依赖安装需要时间
3. **构建过程**: 项目构建需要时间

**这是正常的**，不是 xrun 的问题。

**优化建议**:

```bash
# 分离安装和运行
xrun add install-deps --command "npm install"
xrun add run-dev --command "npm run dev"

# 首次运行
xrun run install-deps  # 只运行一次
xrun run run-dev       # 日常使用
```

---

### 问题 10: 无法停止运行的命令

**症状**:
按 Ctrl+C 无法停止命令

**解决方案**:

```bash
# 方案 1: 多次按 Ctrl+C
# 按 2-3 次 Ctrl+C

# 方案 2: 强制终止
# 打开新终端
ps aux | grep node
kill -9 <PID>

# 方案 3: 关闭终端窗口
```

---

## 调试技巧

### 技巧 1: 查看详细错误

```bash
# 直接运行命令查看完整错误
cd /path/to/project
nvm use 14 && npm run dev

# 对比 xrun 运行的结果
xrun run my-project
```

### 技巧 2: 检查配置

```bash
# 查看配置文件
cat ~/.xrunrc.json | python -m json.tool

# 或使用 jq
cat ~/.xrunrc.json | jq
```

### 技巧 3: 测试简单命令

```bash
# 添加测试项目
xrun add test --command "echo 'Hello World'"

# 运行测试
xrun run test

# 如果成功，说明 xrun 本身工作正常
```

### 技巧 4: 检查 shell 配置

```bash
# 检查 nvm 是否正确安装
which nvm
nvm --version

# 检查 shell 配置文件
cat ~/.zshrc | grep nvm
# 或
cat ~/.bashrc | grep nvm
```

### 技巧 5: 使用绝对路径

```bash
# 使用绝对路径避免路径问题
xrun add my-project --command "cd /absolute/path/to/project && npm run dev"
```

---

## 获取帮助

如果以上方法都无法解决问题：

1. **查看文档**:
   - [README.md](README.md)
   - [EXAMPLES.md](EXAMPLES.md)
   - [COMMAND_COMPARISON.md](COMMAND_COMPARISON.md)

2. **检查版本**:
   ```bash
   xrun --version
   node --version
   npm --version
   ```

3. **提供详细信息**:
   - 操作系统和版本
   - xrun 版本
   - Node.js 版本
   - 完整的错误消息
   - 你尝试运行的命令
   - 配置文件内容（隐藏敏感信息）

4. **创建 Issue**:
   - 在 GitHub 上创建 Issue
   - 包含上述所有信息
   - 提供复现步骤

---

## 预防措施

### 1. 定期备份配置

```bash
# 创建备份脚本
cat > ~/backup-xrun.sh << 'EOF'
#!/bin/bash
cp ~/.xrunrc.json ~/xrun-backups/xrunrc-$(date +%Y%m%d).json
EOF

chmod +x ~/backup-xrun.sh

# 定期运行
~/backup-xrun.sh
```

### 2. 使用版本控制

```bash
# 将配置添加到项目
cp ~/.xrunrc.json ./xrun-config.json
git add xrun-config.json
git commit -m "Add xrun configuration"
```

### 3. 文档化项目命令

```bash
# 在项目 README 中记录
echo "## Development" >> README.md
echo "" >> README.md
echo "使用 xrun 运行项目:" >> README.md
echo "\`\`\`bash" >> README.md
echo "xrun add my-project --command \"nvm use 14 && npm run dev\"" >> README.md
echo "xrun run my-project" >> README.md
echo "\`\`\`" >> README.md
```

### 4. 测试命令

```bash
# 在添加到 xrun 之前，先在终端测试
cd /path/to/project
nvm use 14 && npm run dev

# 确认可以运行后再添加
xrun add my-project --command "nvm use 14 && npm run dev"
```

---

## 常见错误代码

| 错误代码 | 含义 | 解决方案 |
|---------|------|---------|
| 1 | 一般错误 | 查看错误消息 |
| 127 | 命令未找到 | 检查命令是否正确，路径是否正确 |
| 130 | Ctrl+C 中断 | 正常，用户主动中断 |
| ENOENT | 文件或目录不存在 | 检查路径 |
| EACCES | 权限被拒绝 | 检查文件权限 |

---

**记住**: 大多数问题都是配置或环境问题，而不是 xrun 本身的问题。仔细检查错误消息通常能找到解决方案。
