# xrun 项目结构

## 目录结构

```
xrun/
├── bin/                    # 可执行文件
│   └── xrun.js            # CLI 入口点
├── src/                    # 源代码
│   ├── handlers/          # 命令处理器
│   │   ├── add.js        # 添加命令处理器
│   │   ├── del.js        # 删除命令处理器
│   │   ├── list.js       # 列表命令处理器
│   │   └── run.js        # 运行命令处理器
│   ├── models/           # 数据模型
│   │   └── ProjectConfig.js  # 项目配置模型
│   ├── CommandExecutor.js    # 命令执行器
│   ├── ConfigManager.js      # 配置管理器
│   ├── errors.js            # 自定义错误类
│   └── validation.js        # 验证工具
├── test/                   # 测试文件（待添加）
├── .eslintrc.js           # ESLint 配置
├── .gitignore             # Git 忽略文件
├── .npmignore             # npm 发布忽略文件
├── .prettierrc            # Prettier 配置
├── CHANGELOG.md           # 变更日志
├── jest.config.js         # Jest 测试配置
├── package.json           # npm 包配置
├── QUICKSTART.md          # 快速开始指南
└── README.md              # 项目文档
```

## 核心模块说明

### bin/xrun.js
- **作用**: CLI 应用程序的入口点
- **功能**:
  - 使用 Commander.js 解析命令行参数
  - 定义所有 CLI 命令（run, add, list, del）
  - 初始化 ConfigManager 和 CommandExecutor
  - 全局错误处理
  - 路由到相应的命令处理器

### src/ConfigManager.js
- **作用**: 管理项目配置的读写操作
- **功能**:
  - 读取配置文件（~/.xrunrc.json）
  - 获取特定项目配置
  - 添加/更新项目配置
  - 删除项目配置
  - 列出所有项目
  - 原子性写入（临时文件 + 重命名）
  - 配置文件权限管理（0600）

### src/CommandExecutor.js
- **作用**: 执行 shell 命令
- **功能**:
  - 使用 child_process.spawn 执行命令
  - 实时流式输出（stdio: 'inherit'）
  - 退出码处理
  - SIGINT（Ctrl+C）优雅处理
  - 进程清理

### src/validation.js
- **作用**: 输入验证工具
- **功能**:
  - 验证项目名称（仅允许字母数字、连字符、下划线）
  - 验证命令字符串（非空）
  - 验证配置文件结构

### src/models/ProjectConfig.js
- **作用**: 项目配置数据模型
- **功能**:
  - 封装项目配置数据
  - 自动生成时间戳（createdAt, updatedAt）
  - 配置验证
  - 命令更新
  - JSON 序列化/反序列化

### src/errors.js
- **作用**: 自定义错误类
- **包含**:
  - ConfigError: 配置相关错误
  - ValidationError: 验证错误
  - CommandExecutionError: 命令执行错误

### src/handlers/
命令处理器目录，每个文件对应一个 CLI 命令：

#### run.js
- 获取项目配置
- 执行项目命令
- 处理项目未找到错误
- 传播退出码

#### add.js
- 验证输入
- 添加或更新项目配置
- 显示成功消息

#### list.js
- 获取所有项目
- 格式化输出（带颜色）
- 显示项目详情（命令、描述、时间戳）
- 处理空列表情况

#### del.js
- 删除项目配置
- 显示成功消息
- 处理项目未找到错误

## 配置文件

### ~/.xrunrc.json
用户配置文件，存储所有项目配置：

```json
{
  "version": "1.0.0",
  "projects": {
    "project-name": {
      "command": "command to execute",
      "description": "optional description",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

## 依赖关系

### 运行时依赖
- **commander** (^11.0.0): 命令行参数解析
- **chalk** (^4.1.2): 终端彩色输出

### 开发依赖
- **jest** (^29.0.0): 测试框架
- **fast-check** (^3.0.0): 基于属性的测试
- **eslint** (^8.0.0): 代码检查
- **prettier** (^3.0.0): 代码格式化

### Node.js 内置模块
- **fs**: 文件系统操作
- **path**: 路径处理
- **os**: 操作系统工具（获取主目录）
- **child_process**: 子进程管理（命令执行）

## 数据流

```
用户输入 (CLI)
    ↓
bin/xrun.js (解析命令)
    ↓
命令处理器 (handlers/)
    ↓
ConfigManager ←→ ~/.xrunrc.json
    ↓
CommandExecutor → Shell 进程
    ↓
输出到终端
```

## 错误处理流程

```
错误发生
    ↓
自定义错误类 (errors.js)
    ↓
命令处理器捕获
    ↓
格式化错误消息（chalk）
    ↓
显示给用户
    ↓
退出（非零退出码）
```

## 安全特性

1. **配置文件权限**: 自动设置为 0600（仅所有者可读写）
2. **原子性写入**: 使用临时文件 + 重命名防止文件损坏
3. **输入验证**: 严格验证项目名称和命令
4. **错误隔离**: 命令在用户 shell 上下文中执行，无额外权限

## 性能考虑

1. **启动时间**: < 100ms（最小化依赖）
2. **配置读写**: O(1) 单项目操作，O(n) 列表操作
3. **命令执行**: 直接 spawn，无额外开销
4. **内存占用**: 最小化（流式输出，不缓冲）

## 扩展性

### 添加新命令
1. 在 `src/handlers/` 创建新处理器
2. 在 `bin/xrun.js` 注册命令
3. 更新文档

### 添加新功能
1. 在相应模块添加方法
2. 更新测试
3. 更新文档

### 添加新验证规则
1. 在 `src/validation.js` 添加验证函数
2. 在相应处理器中调用
3. 添加测试用例
