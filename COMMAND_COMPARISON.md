# xrun 命令对比

## 命令概览

| 命令 | 别名 | 用途 | 项目必须存在 |
|------|------|------|-------------|
| `xrun add` | - | 添加新项目或更新现有项目 | ❌ 否 |
| `xrun edit` | `update` | 修改现有项目 | ✅ 是 |
| `xrun list` | - | 列出所有项目 | - |
| `xrun run` | - | 运行项目命令 | ✅ 是 |
| `xrun del` | `delete`, `rm` | 删除项目 | ✅ 是 |

## add vs edit 详细对比

### xrun add

**用途**: 添加新项目或更新现有项目

**行为**:
- 如果项目不存在 → 创建新项目
- 如果项目已存在 → 更新项目命令

**示例**:
```bash
# 添加新项目
xrun add my-app --command "npm run dev"
# ✓ Project 'my-app' configured successfully

# 再次运行（更新）
xrun add my-app --command "npm start"
# ✓ Project 'my-app' configured successfully
```

**优点**:
- ✅ 一个命令处理创建和更新
- ✅ 简单直接

**缺点**:
- ⚠️ 拼写错误可能创建新项目而不是更新
- ⚠️ 不显示旧命令

**适用场景**:
- 首次添加项目
- 不确定项目是否存在
- 快速操作

---

### xrun edit

**用途**: 修改现有项目配置

**行为**:
- 如果项目不存在 → 报错并提示
- 如果项目已存在 → 更新项目命令

**示例**:
```bash
# 编辑现有项目
xrun edit my-app --command "npm start"
# Old command: npm run dev
# ✓ Project 'my-app' updated successfully
# New command: npm start

# 编辑不存在的项目
xrun edit nonexistent --command "npm start"
# Error: Project 'nonexistent' not found
# Run "xrun list" to see available projects
# Use "xrun add" to create a new project
```

**优点**:
- ✅ 显示旧命令和新命令对比
- ✅ 防止拼写错误创建新项目
- ✅ 更明确的意图
- ✅ 更安全

**缺点**:
- ⚠️ 项目必须存在

**适用场景**:
- 修改现有项目
- 需要查看旧命令
- 避免意外创建新项目

---

## 使用建议

### 推荐工作流

```bash
# 1. 首次添加项目 - 使用 add
xrun add my-project --command "npm run dev"

# 2. 查看所有项目
xrun list

# 3. 修改项目 - 使用 edit（推荐）
xrun edit my-project --command "npm start"

# 4. 运行项目
xrun run my-project

# 5. 删除项目
xrun del my-project
```

### 何时使用 add

✅ **使用 add 的场景**:
- 添加新项目
- 不确定项目是否存在
- 快速批量导入配置
- 脚本自动化（容错性更好）

```bash
# 批量添加（不关心是否存在）
xrun add project1 --command "..."
xrun add project2 --command "..."
xrun add project3 --command "..."
```

### 何时使用 edit

✅ **使用 edit 的场景**:
- 修改已知存在的项目
- 需要查看旧命令
- 避免拼写错误
- 交互式操作

```bash
# 安全地修改项目
xrun edit my-project --command "..."
# 如果拼写错误，会立即提示而不是创建新项目
```

---

## 实际案例对比

### 案例 1: 拼写错误

**使用 add**:
```bash
# 想要更新 my-project，但拼写错误
xrun add my-projet --command "npm start"
# ✓ Project 'my-projet' configured successfully
# ❌ 创建了一个新项目（拼写错误）

xrun list
# my-project (旧的，未更新)
# my-projet (新的，拼写错误)
```

**使用 edit**:
```bash
# 想要更新 my-project，但拼写错误
xrun edit my-projet --command "npm start"
# ❌ Error: Project 'my-projet' not found
# ✅ 立即发现错误，没有创建新项目

# 正确拼写
xrun edit my-project --command "npm start"
# ✓ 成功更新
```

### 案例 2: 查看变更

**使用 add**:
```bash
xrun add my-project --command "npm start"
# ✓ Project 'my-project' configured successfully
# ❌ 不知道旧命令是什么
```

**使用 edit**:
```bash
xrun edit my-project --command "npm start"
# Old command: npm run dev
# ✓ Project 'my-project' updated successfully
# New command: npm start
# ✅ 清楚地看到变更
```

### 案例 3: 批量操作

**使用 add（推荐）**:
```bash
# 从配置文件批量导入
cat projects.txt | while read name cmd; do
  xrun add "$name" --command "$cmd"
done
# ✅ 容错性好，不会因为项目已存在而失败
```

**使用 edit（不推荐）**:
```bash
# 从配置文件批量导入
cat projects.txt | while read name cmd; do
  xrun edit "$name" --command "$cmd"
done
# ❌ 如果项目不存在会失败
```

---

## 命令别名

### edit 的别名

```bash
# 以下命令完全等价
xrun edit my-project --command "npm start"
xrun update my-project --command "npm start"
```

**选择建议**:
- `edit` - 更通用，类似文本编辑器
- `update` - 更明确，强调更新操作

### del 的别名

```bash
# 以下命令完全等价
xrun del my-project
xrun delete my-project
xrun rm my-project
```

**选择建议**:
- `del` - 最短，快速输入
- `delete` - 最明确
- `rm` - Unix 风格，熟悉的用户喜欢

---

## 快速参考

### 创建项目
```bash
xrun add <project> --command "<command>"
```

### 修改项目（推荐）
```bash
xrun edit <project> --command "<new-command>"
```

### 修改项目（备选）
```bash
xrun add <project> --command "<new-command>"
```

### 查看项目
```bash
xrun list
```

### 运行项目
```bash
xrun run <project>
```

### 删除项目
```bash
xrun del <project>
```

---

## 总结

| 操作 | 推荐命令 | 原因 |
|------|---------|------|
| 添加新项目 | `xrun add` | 专门用于创建 |
| 修改现有项目 | `xrun edit` | 更安全，显示变更 |
| 不确定是否存在 | `xrun add` | 容错性好 |
| 批量操作 | `xrun add` | 不会因项目存在而失败 |
| 交互式修改 | `xrun edit` | 防止拼写错误 |

**最佳实践**: 
- 首次添加用 `add`
- 后续修改用 `edit`
- 脚本自动化用 `add`
