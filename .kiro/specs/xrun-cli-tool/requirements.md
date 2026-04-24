# Requirements Document: xrun CLI Tool

## Introduction

xrun 是一个 npm 命令行工具，旨在简化本地开发环境中运行多个命令的繁琐操作。开发者可以为不同项目预设命令序列，然后通过简单的命令执行复杂的命令链。该工具提供了完整的项目命令配置管理功能，包括添加、查看、运行和删除项目命令。

核心价值在于将复杂的命令序列（如 `nvm use 10 && npm run dev`）抽象为简单的项目别名，提高开发效率并减少重复输入。

## Glossary

- **CLI**: Command Line Interface，命令行界面
- **xrun**: 本工具的名称，用于执行预配置的项目命令
- **Project**: 项目，指一个具有唯一名称和关联命令的配置条目
- **Command**: 命令，指要在 shell 中执行的命令字符串
- **Config_Manager**: 配置管理器，负责读写配置文件的组件
- **Command_Executor**: 命令执行器，负责在 shell 中执行命令的组件
- **Configuration_File**: 配置文件，存储在 ~/.xrunrc.json 的 JSON 文件
- **Project_Name**: 项目名称，用于标识项目的唯一字符串
- **Shell_Process**: Shell 进程，执行命令的子进程

## Requirements

### Requirement 1: 运行项目命令

**User Story:** 作为开发者，我希望通过简单的命令运行预配置的项目命令序列，以便快速启动开发环境而无需记忆和输入复杂的命令链。

#### Acceptance Criteria

1. WHEN 用户执行 `xrun run <project_name>` 且项目存在 THEN THE xrun SHALL 从配置文件中检索该项目的命令并在 shell 中执行
2. WHEN 用户执行 `xrun run <project_name>` 且项目不存在 THEN THE xrun SHALL 显示错误消息 "Project '<project_name>' not found" 并建议运行 `xrun list` 查看可用项目
3. WHEN 执行项目命令时 THEN THE Command_Executor SHALL 实时将命令的 stdout 和 stderr 输出流式传输到用户终端
4. WHEN 项目命令执行成功（退出码为 0）THEN THE xrun SHALL 以退出码 0 退出
5. WHEN 项目命令执行失败（退出码非 0）THEN THE xrun SHALL 以相同的退出码退出
6. WHEN 用户在命令执行期间按下 Ctrl+C THEN THE xrun SHALL 向子进程发送 SIGINT 信号并优雅地终止

### Requirement 2: 添加和更新项目配置

**User Story:** 作为开发者，我希望能够添加新的项目配置或更新现有项目的命令，以便管理我的开发环境配置。

#### Acceptance Criteria

1. WHEN 用户执行 `xrun add <project_name> --command "<command_string>"` 且项目不存在 THEN THE Config_Manager SHALL 创建新的项目配置条目并保存到配置文件
2. WHEN 用户执行 `xrun add <project_name> --command "<command_string>"` 且项目已存在 THEN THE Config_Manager SHALL 更新现有项目的命令并更新 updatedAt 时间戳
3. WHEN 创建新项目配置时 THEN THE Config_Manager SHALL 记录 createdAt 和 updatedAt 时间戳为当前 ISO 8601 格式时间
4. WHEN 项目配置成功保存后 THEN THE xrun SHALL 显示确认消息 "Project '<project_name>' configured successfully"
5. WHEN 用户提供的命令字符串为空 THEN THE xrun SHALL 显示错误消息 "Command cannot be empty" 并以退出码 1 退出
6. WHEN 用户提供的项目名称包含无效字符 THEN THE xrun SHALL 显示错误消息 "Invalid project name. Use only alphanumeric characters, hyphens, and underscores" 并以退出码 1 退出

### Requirement 3: 列出所有项目配置

**User Story:** 作为开发者，我希望查看所有已配置的项目及其命令，以便了解可用的项目和它们的配置。

#### Acceptance Criteria

1. WHEN 用户执行 `xrun list` THEN THE xrun SHALL 显示所有已配置项目的列表，包括项目名称和命令
2. WHEN 显示项目列表时 THEN THE xrun SHALL 按项目名称的字母顺序排序
3. WHEN 配置文件中没有项目时 THEN THE xrun SHALL 显示消息 "No projects configured"
4. WHEN 显示项目列表时 THEN THE xrun SHALL 为每个项目显示项目名称、命令、描述（如果有）和时间戳信息

### Requirement 4: 删除项目配置

**User Story:** 作为开发者，我希望能够删除不再需要的项目配置，以便保持配置文件的整洁。

#### Acceptance Criteria

1. WHEN 用户执行 `xrun del <project_name>` 且项目存在 THEN THE Config_Manager SHALL 从配置文件中删除该项目配置
2. WHEN 项目配置成功删除后 THEN THE xrun SHALL 显示确认消息 "Project '<project_name>' deleted successfully"
3. WHEN 用户执行 `xrun del <project_name>` 且项目不存在 THEN THE xrun SHALL 显示错误消息 "Project '<project_name>' not found" 并以退出码 1 退出
4. WHEN 删除项目配置时 THEN THE Config_Manager SHALL 保留配置文件中的其他项目配置不变

### Requirement 5: 配置文件管理

**User Story:** 作为开发者，我希望我的项目配置能够持久化存储并在不同终端会话中可用，以便我可以在任何时候访问我的配置。

#### Acceptance Criteria

1. THE Configuration_File SHALL 存储在用户主目录的 ~/.xrunrc.json 路径
2. WHEN 配置文件不存在时 THEN THE Config_Manager SHALL 创建默认的空配置文件结构
3. WHEN 写入配置文件时 THEN THE Config_Manager SHALL 使用原子写入操作（临时文件 + 重命名）以防止文件损坏
4. WHEN 读取配置文件时 THEN THE Config_Manager SHALL 验证 JSON 格式和配置结构的有效性
5. WHEN 配置文件包含无效 JSON 或错误的结构时 THEN THE Config_Manager SHALL 抛出 ConfigError 并显示描述性错误消息
6. THE Configuration_File SHALL 使用 JSON 格式存储，包含 version 字段和 projects 对象

### Requirement 6: 项目名称验证

**User Story:** 作为开发者，我希望系统能够验证项目名称的有效性，以便避免使用可能导致问题的特殊字符。

#### Acceptance Criteria

1. THE xrun SHALL 仅接受包含字母数字字符、连字符和下划线的项目名称
2. WHEN 项目名称包含斜杠、反斜杠、点号或其他特殊字符时 THEN THE xrun SHALL 拒绝该名称并显示错误消息
3. WHEN 项目名称为空字符串时 THEN THE xrun SHALL 拒绝该名称并显示错误消息
4. THE xrun SHALL 确保项目名称的唯一性，每个项目名称在配置中最多出现一次

### Requirement 7: 命令行界面

**User Story:** 作为开发者，我希望有清晰的命令行界面和帮助信息，以便我能够轻松学习和使用工具。

#### Acceptance Criteria

1. WHEN 用户执行 `xrun --help` 或 `xrun -h` THEN THE xrun SHALL 显示所有可用命令和选项的帮助信息
2. WHEN 用户执行 `xrun --version` 或 `xrun -v` THEN THE xrun SHALL 显示工具的版本号
3. WHEN 用户执行无效的命令或缺少必需参数时 THEN THE xrun SHALL 显示错误消息和使用提示
4. THE xrun SHALL 使用彩色输出增强用户体验（成功消息为绿色，错误消息为红色）

### Requirement 8: 错误处理

**User Story:** 作为开发者，我希望在出现错误时能够获得清晰的错误消息和恢复建议，以便我能够快速解决问题。

#### Acceptance Criteria

1. WHEN 发生文件系统权限错误时 THEN THE xrun SHALL 显示错误消息 "Permission denied: <path>" 并建议检查文件权限
2. WHEN 命令执行失败时 THEN THE xrun SHALL 显示命令输出和包含退出码的错误消息
3. WHEN 配置文件损坏时 THEN THE xrun SHALL 显示错误消息 "Configuration file is corrupted" 并提供详细信息
4. WHEN 发生任何错误时 THEN THE xrun SHALL 以非零退出码退出
5. WHEN 子进程无法启动时 THEN THE xrun SHALL 显示错误消息 "Failed to execute command: <error_details>"

### Requirement 9: 配置数据结构

**User Story:** 作为系统，我需要定义清晰的配置数据结构，以便确保数据的一致性和可维护性。

#### Acceptance Criteria

1. THE Configuration_File SHALL 包含 version 字段，值为有效的语义化版本号字符串
2. THE Configuration_File SHALL 包含 projects 对象，其中键为项目名称，值为项目配置对象
3. WHEN 项目配置对象存在时 THEN 它 SHALL 包含必填的 command 字段（非空字符串）
4. WHEN 项目配置对象存在时 THEN 它 SHALL 包含 createdAt 字段（ISO 8601 日期时间字符串）
5. WHEN 项目配置对象存在时 THEN 它 SHALL 包含 updatedAt 字段（ISO 8601 日期时间字符串）
6. WHERE 项目配置对象包含可选的 description 字段 THEN 该字段 SHALL 为字符串类型

### Requirement 10: 安全性

**User Story:** 作为开发者，我希望我的配置文件是安全的，以便其他用户无法读取或修改我的配置。

#### Acceptance Criteria

1. WHEN 创建配置文件时 THEN THE Config_Manager SHALL 设置文件权限为 0600（仅所有者可读写）
2. WHEN 读取或写入配置文件时 THEN THE Config_Manager SHALL 验证文件权限
3. WHEN 配置文件权限过于宽松时 THEN THE xrun SHALL 向用户显示警告消息
4. THE xrun SHALL 在用户的 shell 上下文中执行命令（相同的权限级别）

### Requirement 11: 性能

**User Story:** 作为开发者，我希望工具能够快速响应，以便不会影响我的开发工作流程。

#### Acceptance Criteria

1. WHEN 用户调用 xrun 命令时 THEN THE xrun SHALL 在 100 毫秒内开始执行命令
2. WHEN 读取或写入配置文件时 THEN THE Config_Manager SHALL 在 50 毫秒内完成操作（对于典型大小的配置文件）
3. THE xrun SHALL 最小化依赖项以减少启动时间
4. THE xrun SHALL 对非关键模块使用延迟加载

### Requirement 12: 兼容性

**User Story:** 作为开发者，我希望工具能够在我的 Node.js 环境中运行，以便我可以在我的开发机器上使用它。

#### Acceptance Criteria

1. THE xrun SHALL 支持 Node.js 14.0.0 及以上版本
2. THE xrun SHALL 在 Linux、macOS 和 Windows 操作系统上运行
3. THE xrun SHALL 使用跨平台的文件路径处理
4. THE xrun SHALL 使用用户的默认 shell 执行命令
