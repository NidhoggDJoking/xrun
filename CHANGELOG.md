# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2024-01-20

### Fixed

- **nvm 命令支持** - 修复了在其他项目终端运行时 nvm 命令不可用的问题
  - 自动检测用户的 shell（bash 或 zsh）
  - 自动加载 shell 配置文件（~/.bashrc 或 ~/.zshrc）
  - 使用交互式登录 shell 执行命令
  - 现在 `nvm use 14 && npm run dev` 等命令可以正常工作

### Technical Details

- CommandExecutor 现在使用 `shell -l -c` 模式执行命令
- 自动 source shell 初始化文件
- 保持当前工作目录和环境变量

## [1.1.0] - 2024-01-20

### Added

- **New `xrun edit` command** - Dedicated command for editing existing project configurations
  - Alias: `update`
  - Checks if project exists before updating
  - Shows old and new command for comparison
  - More explicit than using `xrun add` for updates
- **EXAMPLES.md** - Comprehensive examples document with real-world scenarios

### Changed

- Updated documentation to reflect the new `edit` command
- Clarified the difference between `add` and `edit` commands

## [1.0.0] - 2024-01-20

### Added

- Initial release of xrun CLI tool
- **Core Features:**
  - `xrun run <project>` - Run configured project commands
  - `xrun add <project> --command <command>` - Add or update project configurations
  - `xrun edit <project> --command <command>` - Edit existing project configurations (with aliases: `update`)
  - `xrun list` - List all configured projects
  - `xrun del <project>` - Delete project configurations
  
- **Configuration Management:**
  - Persistent configuration storage in `~/.xrunrc.json`
  - Atomic file writes to prevent corruption
  - Automatic configuration file initialization
  - File permissions set to 0600 for security
  
- **Command Execution:**
  - Real-time command output streaming
  - Exit code propagation from executed commands
  - Graceful SIGINT (Ctrl+C) handling
  - Support for complex command chains (&&, ||, etc.)
  
- **User Experience:**
  - Colorful terminal output using chalk
  - Helpful error messages with recovery suggestions
  - Project name validation (alphanumeric, hyphens, underscores)
  - Command validation
  
- **Developer Tools:**
  - Comprehensive test suite with Jest
  - ESLint configuration for code quality
  - Prettier configuration for code formatting
  - npm scripts for testing, linting, and formatting

### Technical Details

- Minimum Node.js version: 14.0.0
- Cross-platform support: Linux, macOS, Windows
- Dependencies: commander, chalk
- Dev dependencies: jest, fast-check, eslint, prettier

### Documentation

- Complete README with usage examples
- Configuration file format documentation
- Troubleshooting guide
- Contributing guidelines
