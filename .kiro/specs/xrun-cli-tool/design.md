# Design Document: xrun CLI Tool

## Overview

xrun 是一个 npm 命令行工具，旨在简化本地开发环境中运行多个命令的繁琐操作。开发者可以为不同项目预设命令序列，然后通过简单的 `xrun run <project>` 命令执行复杂的命令链。该工具提供了完整的 CRUD 操作来管理项目命令配置，包括添加、查看、运行和删除项目命令。

核心价值在于将复杂的命令序列（如 `nvm use 10 && npm run dev`）抽象为简单的项目别名，提高开发效率并减少重复输入。配置数据持久化存储在用户主目录，确保跨项目可用。

## Architecture

```mermaid
graph TD
    A[CLI Entry Point] --> B[Command Parser]
    B --> C{Command Router}
    C -->|run| D[Run Command Handler]
    C -->|add| E[Add Command Handler]
    C -->|list| F[List Command Handler]
    C -->|del| G[Delete Command Handler]
    
    D --> H[Config Manager]
    E --> H
    F --> H
    G --> H
    
    H --> I[File System Storage]
    I --> J[~/.xrunrc.json]
    
    D --> K[Command Executor]
    K --> L[Shell Process]
    
    style A fill:#e1f5ff
    style H fill:#fff4e1
    style I fill:#f0f0f0
```

## Sequence Diagrams

### Run Command Flow

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant ConfigManager
    participant CommandExecutor
    participant Shell
    
    User->>CLI: xrun run oms
    CLI->>ConfigManager: getProjectConfig('oms')
    ConfigManager->>ConfigManager: readConfigFile()
    ConfigManager-->>CLI: {command: "nvm use 10 && npm run dev"}
    CLI->>CommandExecutor: execute(command)
    CommandExecutor->>Shell: spawn shell process
    Shell-->>CommandExecutor: stdout/stderr streams
    CommandExecutor-->>User: display output
```

### Add Command Flow

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant ConfigManager
    participant FileSystem
    
    User->>CLI: xrun add oms --command "nvm use 10 && npm run dev"
    CLI->>ConfigManager: setProjectConfig('oms', command)
    ConfigManager->>ConfigManager: readConfigFile()
    ConfigManager->>ConfigManager: updateConfig(project, command)
    ConfigManager->>FileSystem: writeFile(~/.xrunrc.json)
    FileSystem-->>ConfigManager: success
    ConfigManager-->>CLI: success
    CLI-->>User: "Project 'oms' configured successfully"
```

## Components and Interfaces

### Component 1: CLI Entry Point

**Purpose**: 应用程序入口，负责解析命令行参数并路由到相应的处理器

**Interface**:
```javascript
// bin/xrun.js
function main(argv) {
  // Parse command line arguments
  // Route to appropriate handler
}
```

**Responsibilities**:
- 解析命令行参数（使用 commander 或 yargs）
- 显示帮助信息和版本号
- 路由到对应的命令处理器
- 全局错误处理

### Component 2: Config Manager

**Purpose**: 管理项目配置的读写操作，提供配置数据的 CRUD 接口

**Interface**:
```javascript
class ConfigManager {
  constructor(configPath)
  
  // Read all configurations
  readConfig()
  
  // Get specific project configuration
  getProjectConfig(projectName)
  
  // Set or update project configuration
  setProjectConfig(projectName, command)
  
  // Delete project configuration
  deleteProjectConfig(projectName)
  
  // List all projects
  listProjects()
  
  // Check if project exists
  hasProject(projectName)
}
```

**Responsibilities**:
- 读取和解析配置文件（~/.xrunrc.json）
- 验证配置数据结构
- 原子性写入配置文件
- 处理文件不存在的情况（初始化）
- 提供配置数据的增删改查接口

### Component 3: Command Executor

**Purpose**: 执行 shell 命令并处理输出流

**Interface**:
```javascript
class CommandExecutor {
  // Execute command in shell
  execute(command, options)
  
  // Stream output to console
  streamOutput(childProcess)
  
  // Handle process exit
  handleExit(code, signal)
}
```

**Responsibilities**:
- 使用 child_process 执行 shell 命令
- 实时流式输出 stdout 和 stderr
- 处理命令执行错误
- 支持命令中断（Ctrl+C）
- 返回退出码

### Component 4: Command Handlers

**Purpose**: 实现各个子命令的业务逻辑

**Interface**:
```javascript
// handlers/run.js
async function runCommand(projectName, options) {
  // Get config and execute command
}

// handlers/add.js
async function addCommand(projectName, command, options) {
  // Add or update project configuration
}

// handlers/list.js
async function listCommand(options) {
  // Display all configured projects
}

// handlers/del.js
async function deleteCommand(projectName, options) {
  // Delete project configuration
}
```

**Responsibilities**:
- 实现具体的命令逻辑
- 调用 ConfigManager 和 CommandExecutor
- 格式化输出信息
- 处理命令特定的错误

## Data Models

### Configuration File Structure

```javascript
// ~/.xrunrc.json
{
  "version": "1.0.0",
  "projects": {
    "oms": {
      "command": "nvm use 10 && npm run dev",
      "description": "OMS project development server",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "admin": {
      "command": "nvm use 14 && npm run serve",
      "description": "Admin panel",
      "createdAt": "2024-01-16T09:00:00.000Z",
      "updatedAt": "2024-01-16T09:00:00.000Z"
    }
  }
}
```

**Validation Rules**:
- `version`: 必须是有效的语义化版本号
- `projects`: 对象，键为项目名称（字符串），值为项目配置对象
- `projects[name].command`: 必填，非空字符串
- `projects[name].description`: 可选，字符串
- `projects[name].createdAt`: ISO 8601 日期时间字符串
- `projects[name].updatedAt`: ISO 8601 日期时间字符串

### Project Configuration Model

```javascript
class ProjectConfig {
  constructor(command, description = '') {
    this.command = command
    this.description = description
    this.createdAt = new Date().toISOString()
    this.updatedAt = new Date().toISOString()
  }
  
  // Validate configuration
  validate() {
    if (!this.command || typeof this.command !== 'string') {
      throw new Error('Command must be a non-empty string')
    }
    return true
  }
  
  // Update command
  updateCommand(newCommand) {
    this.command = newCommand
    this.updatedAt = new Date().toISOString()
  }
}
```

## Main Algorithm/Workflow

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant ConfigManager
    participant CommandExecutor
    
    User->>CLI: xrun <command> [args]
    CLI->>CLI: parseArguments()
    
    alt command is "run"
        CLI->>ConfigManager: getProjectConfig(projectName)
        ConfigManager-->>CLI: projectConfig
        CLI->>CommandExecutor: execute(projectConfig.command)
        CommandExecutor-->>User: command output
    else command is "add"
        CLI->>ConfigManager: setProjectConfig(projectName, command)
        ConfigManager-->>CLI: success
        CLI-->>User: confirmation message
    else command is "list"
        CLI->>ConfigManager: listProjects()
        ConfigManager-->>CLI: projects array
        CLI-->>User: formatted list
    else command is "del"
        CLI->>ConfigManager: deleteProjectConfig(projectName)
        ConfigManager-->>CLI: success
        CLI-->>User: confirmation message
    end
```

## Key Functions with Formal Specifications

### Function 1: ConfigManager.readConfig()

```javascript
readConfig() {
  // Returns the entire configuration object from file
}
```

**Preconditions:**
- ConfigManager instance is initialized with valid configPath
- File system is accessible

**Postconditions:**
- Returns valid configuration object matching schema
- If config file doesn't exist, returns default empty configuration
- If config file is corrupted, throws ConfigError with descriptive message
- No side effects on file system

**Loop Invariants:** N/A

### Function 2: ConfigManager.setProjectConfig()

```javascript
setProjectConfig(projectName, command) {
  // Adds or updates project configuration
}
```

**Preconditions:**
- `projectName` is non-empty string
- `command` is non-empty string
- ConfigManager is properly initialized

**Postconditions:**
- Configuration file is updated with new/modified project entry
- If project exists, updates command and updatedAt timestamp
- If project doesn't exist, creates new entry with createdAt and updatedAt
- File write is atomic (uses temp file + rename)
- Returns true on success, throws on failure

**Loop Invariants:** N/A

### Function 3: CommandExecutor.execute()

```javascript
execute(command, options = {}) {
  // Executes shell command and streams output
}
```

**Preconditions:**
- `command` is non-empty string
- `options` is valid options object (optional)
- Shell environment is available

**Postconditions:**
- Returns Promise that resolves with exit code
- Streams stdout/stderr to console in real-time
- Resolves with 0 on successful command execution
- Rejects with error object containing exit code on failure
- Child process is properly cleaned up on exit or error
- Handles SIGINT (Ctrl+C) gracefully

**Loop Invariants:** N/A

### Function 4: validateProjectName()

```javascript
validateProjectName(name) {
  // Validates project name format
}
```

**Preconditions:**
- `name` parameter is provided (may be any type)

**Postconditions:**
- Returns true if name is valid (non-empty string, alphanumeric + hyphens/underscores)
- Returns false otherwise
- No side effects

**Loop Invariants:** N/A

## Algorithmic Pseudocode

### Main CLI Entry Algorithm

```javascript
// bin/xrun.js
async function main(argv) {
  // INPUT: argv - command line arguments array
  // OUTPUT: exit code (0 for success, non-zero for error)
  
  try {
    // Step 1: Parse command line arguments
    const program = createCommandParser()
    program.parse(argv)
    
    // Step 2: Initialize config manager
    const configPath = path.join(os.homedir(), '.xrunrc.json')
    const configManager = new ConfigManager(configPath)
    
    // Step 3: Route to appropriate handler
    const command = program.args[0]
    
    switch (command) {
      case 'run':
        await handleRun(program.args[1], configManager)
        break
      case 'add':
        await handleAdd(program.args[1], program.opts(), configManager)
        break
      case 'list':
        await handleList(configManager)
        break
      case 'del':
        await handleDelete(program.args[1], configManager)
        break
      default:
        program.outputHelp()
        process.exit(1)
    }
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error.message)
    process.exit(1)
  }
}

// Preconditions:
// - argv is valid array of command line arguments
// - Node.js environment is properly set up

// Postconditions:
// - Appropriate command handler is executed
// - Process exits with correct exit code
// - Errors are caught and displayed to user
```

### Config Manager Read Algorithm

```javascript
readConfig() {
  // INPUT: none (uses this.configPath)
  // OUTPUT: configuration object
  
  try {
    // Step 1: Check if config file exists
    if (!fs.existsSync(this.configPath)) {
      // Return default empty configuration
      return {
        version: '1.0.0',
        projects: {}
      }
    }
    
    // Step 2: Read file content
    const content = fs.readFileSync(this.configPath, 'utf8')
    
    // Step 3: Parse JSON
    const config = JSON.parse(content)
    
    // Step 4: Validate schema
    if (!config.version || !config.projects) {
      throw new Error('Invalid configuration file structure')
    }
    
    // Step 5: Return validated config
    return config
    
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new ConfigError('Configuration file is corrupted: ' + error.message)
    }
    throw error
  }
}

// Preconditions:
// - this.configPath is valid file path string
// - File system is accessible

// Postconditions:
// - Returns valid configuration object
// - If file doesn't exist, returns default configuration
// - If file is corrupted, throws ConfigError
// - No modifications to file system
```

### Config Manager Write Algorithm

```javascript
setProjectConfig(projectName, command) {
  // INPUT: projectName (string), command (string)
  // OUTPUT: boolean (success)
  
  // Step 1: Validate inputs
  if (!validateProjectName(projectName)) {
    throw new Error('Invalid project name')
  }
  
  if (!command || typeof command !== 'string') {
    throw new Error('Command must be a non-empty string')
  }
  
  // Step 2: Read current configuration
  const config = this.readConfig()
  
  // Step 3: Update or create project entry
  const now = new Date().toISOString()
  
  if (config.projects[projectName]) {
    // Update existing project
    config.projects[projectName].command = command
    config.projects[projectName].updatedAt = now
  } else {
    // Create new project
    config.projects[projectName] = {
      command: command,
      description: '',
      createdAt: now,
      updatedAt: now
    }
  }
  
  // Step 4: Write atomically (temp file + rename)
  const tempPath = this.configPath + '.tmp'
  fs.writeFileSync(tempPath, JSON.stringify(config, null, 2), 'utf8')
  fs.renameSync(tempPath, this.configPath)
  
  return true
}

// Preconditions:
// - projectName is non-empty string
// - command is non-empty string
// - File system is writable

// Postconditions:
// - Configuration file contains updated project entry
// - Existing projects are preserved
// - File write is atomic
// - Returns true on success, throws on failure

// Loop Invariants: N/A
```

### Command Execution Algorithm

```javascript
async execute(command, options = {}) {
  // INPUT: command (string), options (object)
  // OUTPUT: Promise<number> (exit code)
  
  return new Promise((resolve, reject) => {
    // Step 1: Spawn shell process
    const childProcess = spawn(command, {
      shell: true,
      stdio: 'inherit',
      ...options
    })
    
    // Step 2: Handle process exit
    childProcess.on('exit', (code, signal) => {
      if (signal) {
        reject(new Error(`Process killed with signal ${signal}`))
      } else if (code === 0) {
        resolve(code)
      } else {
        reject(new Error(`Command failed with exit code ${code}`))
      }
    })
    
    // Step 3: Handle process errors
    childProcess.on('error', (error) => {
      reject(new Error(`Failed to execute command: ${error.message}`))
    })
    
    // Step 4: Handle SIGINT (Ctrl+C)
    process.on('SIGINT', () => {
      childProcess.kill('SIGINT')
    })
  })
}

// Preconditions:
// - command is non-empty string
// - Shell environment is available
// - options is valid spawn options object

// Postconditions:
// - Returns Promise resolving to exit code
// - stdout/stderr are streamed to console
// - Child process is cleaned up on exit
// - SIGINT is handled gracefully
// - Rejects on command failure or error
```

### List Projects Algorithm

```javascript
listProjects() {
  // INPUT: none
  // OUTPUT: array of project objects
  
  // Step 1: Read configuration
  const config = this.readConfig()
  
  // Step 2: Transform projects object to array
  const projects = []
  
  for (const [name, projectConfig] of Object.entries(config.projects)) {
    projects.push({
      name: name,
      command: projectConfig.command,
      description: projectConfig.description || '',
      createdAt: projectConfig.createdAt,
      updatedAt: projectConfig.updatedAt
    })
  }
  
  // Step 3: Sort by name
  projects.sort((a, b) => a.name.localeCompare(b.name))
  
  return projects
}

// Preconditions:
// - ConfigManager is properly initialized
// - Configuration file is readable

// Postconditions:
// - Returns array of project objects
// - Array is sorted alphabetically by project name
// - Each object contains name, command, description, timestamps
// - Returns empty array if no projects configured

// Loop Invariants:
// - All processed projects have valid name and command properties
// - Projects array maintains sorted order during iteration
```

## Example Usage

```javascript
// Example 1: Run a project
// User executes: xrun run oms
// System executes: nvm use 10 && npm run dev

const configManager = new ConfigManager('~/.xrunrc.json')
const projectConfig = configManager.getProjectConfig('oms')

if (projectConfig) {
  const executor = new CommandExecutor()
  await executor.execute(projectConfig.command)
} else {
  console.error('Project "oms" not found')
}

// Example 2: Add a new project
// User executes: xrun add admin --command "nvm use 14 && npm run serve"

const configManager = new ConfigManager('~/.xrunrc.json')
configManager.setProjectConfig('admin', 'nvm use 14 && npm run serve')
console.log('Project "admin" configured successfully')

// Example 3: List all projects
// User executes: xrun list

const configManager = new ConfigManager('~/.xrunrc.json')
const projects = configManager.listProjects()

console.log('Configured projects:')
projects.forEach(project => {
  console.log(`  ${project.name}: ${project.command}`)
})

// Example 4: Delete a project
// User executes: xrun del oms

const configManager = new ConfigManager('~/.xrunrc.json')
configManager.deleteProjectConfig('oms')
console.log('Project "oms" deleted successfully')

// Example 5: Error handling - project not found
// User executes: xrun run nonexistent

const configManager = new ConfigManager('~/.xrunrc.json')
const projectConfig = configManager.getProjectConfig('nonexistent')

if (!projectConfig) {
  console.error('Error: Project "nonexistent" not found')
  console.log('Run "xrun list" to see available projects')
  process.exit(1)
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Configuration CRUD Round-trip

*For any* valid project name and command string, after adding a project configuration with `setProjectConfig(name, command)`, calling `getProjectConfig(name)` SHALL return a configuration containing the same command, and the project SHALL appear in `listProjects()`, until the configuration is modified or deleted.

**Validates: Requirements 1.1, 2.1, 2.2, 3.1, 4.1**

### Property 2: Exit Code Propagation

*For any* shell command with exit code n, executing that command through `CommandExecutor.execute()` SHALL resolve or reject with the same exit code n.

**Validates: Requirements 1.4, 1.5**

### Property 3: Output Streaming

*For any* command that produces stdout or stderr output, the `CommandExecutor` SHALL stream all output to the user terminal in real-time without buffering.

**Validates: Requirement 1.3**

### Property 4: Project Not Found Error Handling

*For any* project name that does not exist in the configuration, attempting to run or delete that project SHALL display an error message containing "Project '<name>' not found" and exit with code 1.

**Validates: Requirements 1.2, 4.3**

### Property 5: Timestamp Integrity

*For any* project configuration, when created it SHALL have `createdAt` and `updatedAt` fields with valid ISO 8601 timestamps, and when updated the `updatedAt` field SHALL be modified while `createdAt` remains unchanged.

**Validates: Requirements 2.3, 9.4, 9.5**

### Property 6: Add Operation Success Confirmation

*For any* successful add operation with project name p, the output SHALL contain the confirmation message "Project '<p>' configured successfully".

**Validates: Requirement 2.4**

### Property 7: Project Name Validation

*For any* string containing characters other than alphanumeric, hyphens, or underscores, attempting to use it as a project name SHALL be rejected with an error message "Invalid project name. Use only alphanumeric characters, hyphens, and underscores".

**Validates: Requirements 2.6, 6.1, 6.2**

### Property 8: List Sorting and Completeness

*For any* configuration state with n projects, calling `listProjects()` SHALL return exactly n projects sorted alphabetically by name, and each project entry SHALL contain name, command, description, and timestamp fields.

**Validates: Requirements 3.1, 3.2, 3.4**

### Property 9: Delete Operation Success Confirmation

*For any* successful delete operation with project name p, the output SHALL contain the confirmation message "Project '<p>' deleted successfully".

**Validates: Requirement 4.2**

### Property 10: Delete Isolation

*For any* configuration with multiple projects, deleting one project SHALL not modify any other project configurations.

**Validates: Requirement 4.4**

### Property 11: Configuration File Initialization

*For any* state where the configuration file does not exist, the first read or write operation SHALL create a default configuration with valid structure containing `version` and empty `projects` object.

**Validates: Requirement 5.2**

### Property 12: Atomic Configuration Updates

*For any* concurrent write operations, the configuration file SHALL never be left in a corrupted state, even if the process is interrupted during write.

**Validates: Requirement 5.3**

### Property 13: Configuration Schema Validation

*For any* configuration file read operation, if the file contains invalid JSON or incorrect structure, the `Config_Manager` SHALL throw a ConfigError with a descriptive message.

**Validates: Requirements 5.4, 5.5**

### Property 14: Configuration Structure Validity

*For any* saved configuration file, it SHALL contain a `version` field with a valid semantic version string and a `projects` object where each project has a non-empty `command` field.

**Validates: Requirements 5.6, 9.1, 9.2, 9.3**

### Property 15: Project Name Uniqueness

*For any* project name p, the configuration SHALL contain at most one entry for p, and adding a project with an existing name SHALL update the existing entry rather than create a duplicate.

**Validates: Requirement 6.4**

### Property 16: Invalid Command Line Error Handling

*For any* invalid command line input (missing required arguments or unknown commands), the CLI SHALL display an error message and usage help, then exit with code 1.

**Validates: Requirement 7.3**

### Property 17: Command Execution Failure Error Reporting

*For any* command that fails to execute or exits with a non-zero code, the error output SHALL include the exit code and command output.

**Validates: Requirement 8.2**

### Property 18: Corrupted Configuration Error Handling

*For any* configuration file that is corrupted (invalid JSON or wrong schema), attempting to read it SHALL display an error message containing "Configuration file is corrupted" with details.

**Validates: Requirement 8.3**

### Property 19: Error Exit Codes

*For any* error condition (project not found, invalid input, file system error, command failure), the CLI SHALL exit with a non-zero exit code.

**Validates: Requirement 8.4**

### Property 20: Optional Description Field Type

*For any* project configuration that includes a `description` field, the field SHALL be of type string.

**Validates: Requirement 9.6**

### Property 21: Cross-platform Path Handling

*For any* file path operation, the system SHALL use Node.js `path` module functions to ensure cross-platform compatibility.

**Validates: Requirement 12.3**

## Error Handling

### Error Scenario 1: Project Not Found

**Condition**: User attempts to run or delete a project that doesn't exist in configuration
**Response**: Display error message "Project '<name>' not found" and suggest running `xrun list`
**Recovery**: Exit with code 1, no state changes

### Error Scenario 2: Invalid Command Syntax

**Condition**: User provides invalid command line arguments (e.g., missing required arguments)
**Response**: Display usage help and specific error message
**Recovery**: Exit with code 1, no state changes

### Error Scenario 3: Configuration File Corrupted

**Condition**: ~/.xrunrc.json exists but contains invalid JSON or wrong schema
**Response**: Display error "Configuration file is corrupted" with details
**Recovery**: Offer to backup corrupted file and create new default configuration

### Error Scenario 4: Command Execution Failure

**Condition**: Shell command exits with non-zero code or fails to execute
**Response**: Display command output and error message with exit code
**Recovery**: Exit with same code as failed command, no configuration changes

### Error Scenario 5: File System Permission Error

**Condition**: Cannot read or write configuration file due to permissions
**Response**: Display error "Permission denied: <path>" with suggestion to check file permissions
**Recovery**: Exit with code 1, no state changes

### Error Scenario 6: Invalid Project Name

**Condition**: User provides project name with invalid characters
**Response**: Display error "Invalid project name. Use only alphanumeric characters, hyphens, and underscores"
**Recovery**: Exit with code 1, no state changes

### Error Scenario 7: Empty Command

**Condition**: User attempts to add project with empty command string
**Response**: Display error "Command cannot be empty"
**Recovery**: Exit with code 1, no configuration changes

## Testing Strategy

### Unit Testing Approach

**Test Framework**: Jest

**Key Test Suites**:

1. **ConfigManager Tests**
   - Test reading non-existent config (should return default)
   - Test reading valid config file
   - Test reading corrupted config file (should throw)
   - Test setting new project configuration
   - Test updating existing project configuration
   - Test deleting project configuration
   - Test listing projects (empty, single, multiple)
   - Test atomic write operations

2. **CommandExecutor Tests**
   - Test successful command execution
   - Test command execution with non-zero exit code
   - Test command execution with invalid command
   - Test output streaming
   - Test SIGINT handling
   - Test process cleanup

3. **Command Handlers Tests**
   - Test run command with existing project
   - Test run command with non-existent project
   - Test add command with new project
   - Test add command updating existing project
   - Test list command with various configurations
   - Test delete command with existing project
   - Test delete command with non-existent project

4. **Validation Tests**
   - Test project name validation (valid/invalid cases)
   - Test command validation (empty, null, valid)
   - Test configuration schema validation

**Coverage Goals**: Minimum 85% code coverage, 100% for critical paths (config read/write, command execution)

### Property-Based Testing Approach

**Property Test Library**: fast-check

**Properties to Test**:

1. **Configuration Roundtrip Property**
   - ∀ valid project name p, command c: After `setProjectConfig(p, c)`, `getProjectConfig(p).command === c`
   - Generate random valid project names and commands
   - Verify data persists correctly

2. **Idempotent Delete Property**
   - ∀ project name p: `deleteProjectConfig(p)` followed by `deleteProjectConfig(p)` should not throw error
   - Verify delete operations are idempotent

3. **List Consistency Property**
   - ∀ configuration state: `listProjects()` returns array with length equal to number of projects in config
   - Verify list operation accurately reflects configuration state

4. **Project Name Validation Property**
   - ∀ string s: `validateProjectName(s)` returns consistent result for same input
   - Generate random strings and verify validation is deterministic

5. **Command Execution Exit Code Property**
   - ∀ command c with known exit code n: `execute(c)` resolves/rejects with code n
   - Test with commands like `exit 0`, `exit 1`, `exit 42`

### Integration Testing Approach

**Test Scenarios**:

1. **End-to-End Workflow Test**
   - Add project → List projects → Run project → Delete project
   - Verify entire workflow works correctly

2. **Concurrent Operations Test**
   - Multiple processes attempting to modify configuration simultaneously
   - Verify atomic writes prevent corruption

3. **Real Command Execution Test**
   - Execute actual shell commands (e.g., `echo "test"`, `ls`)
   - Verify output is captured and displayed correctly

4. **Configuration Migration Test**
   - Test handling of different configuration file versions
   - Verify backward compatibility

## Performance Considerations

### Configuration File Size
- Expected size: < 100 KB for typical usage (hundreds of projects)
- Read/write operations: O(1) for single project, O(n) for list
- Mitigation: JSON parsing is fast for small files; no optimization needed initially

### Command Execution Overhead
- Spawning shell process: ~10-50ms overhead
- Acceptable for CLI tool usage pattern
- No optimization needed; shell execution is inherently I/O bound

### Startup Time
- Target: < 100ms from invocation to command execution
- Minimize dependencies to reduce require() time
- Use lazy loading for non-critical modules

## Security Considerations

### Command Injection Prevention
- **Threat**: Malicious commands stored in configuration could execute arbitrary code
- **Mitigation**: 
  - Commands are executed in user's shell context (same privilege level)
  - No additional escaping needed; user controls configuration
  - Display warning when adding commands with suspicious patterns (e.g., `rm -rf /`)

### Configuration File Permissions
- **Threat**: Other users could read or modify configuration file
- **Mitigation**:
  - Set file permissions to 0600 (read/write for owner only)
  - Verify permissions on each read/write operation
  - Warn user if permissions are too permissive

### Path Traversal
- **Threat**: Malicious project names could attempt path traversal (e.g., `../../etc/passwd`)
- **Mitigation**:
  - Validate project names to allow only alphanumeric, hyphens, underscores
  - Reject names containing `/`, `\`, `.`, or other special characters

### Dependency Security
- **Threat**: Vulnerable dependencies could introduce security issues
- **Mitigation**:
  - Minimize dependencies (use only well-maintained packages)
  - Regular dependency audits using `npm audit`
  - Pin dependency versions in package-lock.json

## Dependencies

### Runtime Dependencies

1. **commander** (^11.0.0)
   - Purpose: Command-line argument parsing
   - Justification: Industry standard, well-maintained, simple API

2. **chalk** (^5.0.0)
   - Purpose: Terminal output coloring
   - Justification: Enhance user experience with colored output

### Development Dependencies

1. **jest** (^29.0.0)
   - Purpose: Unit and integration testing
   - Justification: Comprehensive testing framework with good Node.js support

2. **fast-check** (^3.0.0)
   - Purpose: Property-based testing
   - Justification: Powerful property testing for JavaScript

3. **eslint** (^8.0.0)
   - Purpose: Code linting
   - Justification: Maintain code quality and consistency

4. **prettier** (^3.0.0)
   - Purpose: Code formatting
   - Justification: Consistent code style

### Node.js Built-in Modules

- **fs**: File system operations
- **path**: Path manipulation
- **os**: Operating system utilities (homedir)
- **child_process**: Command execution

### Minimum Node.js Version

- **Required**: Node.js >= 14.0.0
- **Recommended**: Node.js >= 16.0.0 (LTS)
- **Justification**: Modern JavaScript features, stable APIs
