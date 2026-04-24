# Implementation Plan: xrun CLI Tool

## Overview

This implementation plan breaks down the xrun CLI tool into discrete coding tasks. The tool is a Node.js command-line application that manages project command configurations and executes them. Implementation follows a bottom-up approach: core utilities first, then configuration management, command execution, and finally CLI integration.

## Tasks

- [x] 1. Set up project structure and dependencies
  - Initialize npm package with proper metadata (name, version, bin entry)
  - Install runtime dependencies: commander, chalk
  - Install dev dependencies: jest, fast-check, eslint, prettier
  - Create directory structure: `bin/`, `src/`, `test/`
  - Configure Jest for testing
  - Configure ESLint and Prettier for code quality
  - Set up `.gitignore` and `.npmignore`
  - _Requirements: 12.1, 12.2_

- [ ] 2. Implement core validation utilities
  - [x] 2.1 Create validation module (`src/validation.js`)
    - Implement `validateProjectName(name)` function
    - Implement `validateCommand(command)` function
    - Implement `validateConfigSchema(config)` function
    - _Requirements: 2.6, 6.1, 6.2, 6.3, 6.4_
  
  - [ ]* 2.2 Write property test for project name validation
    - **Property 7: Project Name Validation**
    - **Validates: Requirements 2.6, 6.1, 6.2**
    - Generate random strings with valid/invalid characters
    - Verify validation is deterministic and correct
  
  - [ ]* 2.3 Write unit tests for validation module
    - Test valid project names (alphanumeric, hyphens, underscores)
    - Test invalid project names (special characters, empty strings)
    - Test command validation (empty, null, valid strings)
    - Test configuration schema validation
    - _Requirements: 2.5, 2.6, 6.1, 6.2, 6.3_

- [ ] 3. Implement ProjectConfig data model
  - [x] 3.1 Create ProjectConfig class (`src/models/ProjectConfig.js`)
    - Implement constructor with command and optional description
    - Implement `validate()` method
    - Implement `updateCommand(newCommand)` method
    - Auto-generate createdAt and updatedAt timestamps
    - _Requirements: 2.3, 9.3, 9.4, 9.5, 9.6_
  
  - [ ]* 3.2 Write property test for timestamp integrity
    - **Property 5: Timestamp Integrity**
    - **Validates: Requirements 2.3, 9.4, 9.5**
    - Verify createdAt remains unchanged on updates
    - Verify updatedAt changes on updates
  
  - [ ]* 3.3 Write unit tests for ProjectConfig model
    - Test constructor with valid inputs
    - Test validation with invalid inputs
    - Test updateCommand updates timestamp
    - Test timestamp format (ISO 8601)
    - _Requirements: 2.3, 9.3, 9.4, 9.5, 9.6_

- [ ] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement ConfigManager
  - [x] 5.1 Create ConfigManager class (`src/ConfigManager.js`)
    - Implement constructor with configPath parameter
    - Implement `readConfig()` method with file existence check
    - Implement `getProjectConfig(projectName)` method
    - Implement `setProjectConfig(projectName, command)` method with atomic writes
    - Implement `deleteProjectConfig(projectName)` method
    - Implement `listProjects()` method with alphabetical sorting
    - Implement `hasProject(projectName)` method
    - Handle default configuration initialization
    - Set file permissions to 0600 on creation
    - _Requirements: 1.1, 2.1, 2.2, 3.1, 3.2, 4.1, 4.4, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 10.1_
  
  - [ ]* 5.2 Write property test for configuration CRUD round-trip
    - **Property 1: Configuration CRUD Round-trip**
    - **Validates: Requirements 1.1, 2.1, 2.2, 3.1, 4.1**
    - Generate random valid project names and commands
    - Verify setProjectConfig → getProjectConfig returns same command
    - Verify project appears in listProjects
  
  - [ ]* 5.3 Write property test for list sorting and completeness
    - **Property 8: List Sorting and Completeness**
    - **Validates: Requirements 3.1, 3.2, 3.4**
    - Generate random project configurations
    - Verify listProjects returns correct count and sorted order
  
  - [ ]* 5.4 Write property test for delete isolation
    - **Property 10: Delete Isolation**
    - **Validates: Requirement 4.4**
    - Create multiple projects, delete one
    - Verify other projects remain unchanged
  
  - [ ]* 5.5 Write unit tests for ConfigManager
    - Test readConfig with non-existent file (returns default)
    - Test readConfig with valid config file
    - Test readConfig with corrupted JSON (throws ConfigError)
    - Test setProjectConfig creates new project
    - Test setProjectConfig updates existing project
    - Test deleteProjectConfig removes project
    - Test deleteProjectConfig with non-existent project
    - Test listProjects with empty, single, multiple projects
    - Test atomic write operations (temp file + rename)
    - Test file permissions on creation
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 3.1, 3.2, 3.3, 4.1, 4.3, 4.4, 5.2, 5.3, 5.4, 5.5, 10.1_

- [ ] 6. Implement CommandExecutor
  - [x] 6.1 Create CommandExecutor class (`src/CommandExecutor.js`)
    - Implement `execute(command, options)` method using child_process.spawn
    - Implement output streaming to console (stdio: 'inherit')
    - Implement exit code handling
    - Implement error handling for command execution failures
    - Implement SIGINT (Ctrl+C) handling
    - Ensure proper process cleanup
    - _Requirements: 1.3, 1.4, 1.5, 1.6, 8.2, 8.5, 12.4_
  
  - [ ]* 6.2 Write property test for exit code propagation
    - **Property 2: Exit Code Propagation**
    - **Validates: Requirements 1.4, 1.5**
    - Test commands with various exit codes (0, 1, 42, etc.)
    - Verify execute resolves/rejects with same exit code
  
  - [ ]* 6.3 Write unit tests for CommandExecutor
    - Test successful command execution (exit code 0)
    - Test command execution with non-zero exit code
    - Test command execution with invalid command
    - Test SIGINT handling
    - Test process cleanup on exit
    - Mock child_process.spawn for controlled testing
    - _Requirements: 1.3, 1.4, 1.5, 1.6, 8.2, 8.5_

- [ ] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement command handlers
  - [x] 8.1 Create run command handler (`src/handlers/run.js`)
    - Implement `runCommand(projectName, configManager, executor)` function
    - Retrieve project configuration using ConfigManager
    - Handle project not found error with helpful message
    - Execute command using CommandExecutor
    - Propagate exit code from command execution
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_
  
  - [x] 8.2 Create add command handler (`src/handlers/add.js`)
    - Implement `addCommand(projectName, command, configManager)` function
    - Validate project name and command
    - Add or update project configuration
    - Display success confirmation message
    - Handle validation errors
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_
  
  - [x] 8.3 Create list command handler (`src/handlers/list.js`)
    - Implement `listCommand(configManager)` function
    - Retrieve all projects using ConfigManager
    - Format and display project list with colors (using chalk)
    - Handle empty project list case
    - Display project name, command, description, timestamps
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [x] 8.4 Create delete command handler (`src/handlers/del.js`)
    - Implement `deleteCommand(projectName, configManager)` function
    - Delete project configuration
    - Display success confirmation message
    - Handle project not found error
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  
  - [ ]* 8.5 Write unit tests for command handlers
    - Test run handler with existing project
    - Test run handler with non-existent project (error message)
    - Test add handler creates new project
    - Test add handler updates existing project
    - Test add handler with invalid inputs
    - Test list handler with various configurations
    - Test list handler with empty configuration
    - Test delete handler with existing project
    - Test delete handler with non-existent project
    - Mock ConfigManager and CommandExecutor
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3_

- [ ] 9. Implement CLI entry point
  - [x] 9.1 Create CLI entry point (`bin/xrun.js`)
    - Add shebang line (#!/usr/bin/env node)
    - Set up commander for command-line parsing
    - Define commands: run, add, list, del
    - Define global options: --help, --version
    - Implement command routing to handlers
    - Initialize ConfigManager with ~/.xrunrc.json path
    - Initialize CommandExecutor
    - Implement global error handling
    - Display colored output for success/error messages
    - _Requirements: 5.1, 7.1, 7.2, 7.3, 7.4, 8.4, 12.3_
  
  - [x] 9.2 Create custom error classes (`src/errors.js`)
    - Implement ConfigError class
    - Implement ValidationError class
    - Implement CommandExecutionError class
    - _Requirements: 5.5, 8.1, 8.2, 8.3, 8.5_
  
  - [ ]* 9.3 Write integration tests for CLI
    - Test full workflow: add → list → run → delete
    - Test help command displays usage information
    - Test version command displays version
    - Test invalid command displays error and help
    - Test missing required arguments displays error
    - Use temporary config file for testing
    - _Requirements: 7.1, 7.2, 7.3_

- [ ] 10. Implement error handling and user feedback
  - [x] 10.1 Enhance error messages across all handlers
    - Implement project not found error with suggestion to run `xrun list`
    - Implement invalid project name error with format requirements
    - Implement empty command error
    - Implement configuration corrupted error with details
    - Implement permission denied error with suggestions
    - Implement command execution failure error with exit code
    - _Requirements: 1.2, 2.5, 2.6, 8.1, 8.2, 8.3, 8.5_
  
  - [ ]* 10.2 Write unit tests for error scenarios
    - Test all error messages contain expected text
    - Test error exit codes are non-zero
    - Test error recovery suggestions are displayed
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 11. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Add property-based tests for remaining properties
  - [ ]* 12.1 Write property test for add operation success confirmation
    - **Property 6: Add Operation Success Confirmation**
    - **Validates: Requirement 2.4**
    - Generate random project names
    - Verify success message contains project name
  
  - [ ]* 12.2 Write property test for delete operation success confirmation
    - **Property 9: Delete Operation Success Confirmation**
    - **Validates: Requirement 4.2**
    - Generate random project names
    - Verify success message contains project name
  
  - [ ]* 12.3 Write property test for configuration file initialization
    - **Property 11: Configuration File Initialization**
    - **Validates: Requirement 5.2**
    - Test with non-existent config file
    - Verify default structure is created
  
  - [ ]* 12.4 Write property test for configuration schema validation
    - **Property 13: Configuration Schema Validation**
    - **Validates: Requirements 5.4, 5.5**
    - Generate invalid JSON and wrong schemas
    - Verify ConfigError is thrown with descriptive message
  
  - [ ]* 12.5 Write property test for configuration structure validity
    - **Property 14: Configuration Structure Validity**
    - **Validates: Requirements 5.6, 9.1, 9.2, 9.3**
    - Verify saved configs have version and projects fields
    - Verify each project has non-empty command field
  
  - [ ]* 12.6 Write property test for project name uniqueness
    - **Property 15: Project Name Uniqueness**
    - **Validates: Requirement 6.4**
    - Add same project name twice
    - Verify only one entry exists (update, not duplicate)

- [ ] 13. Create package.json scripts and documentation
  - [x] 13.1 Add npm scripts to package.json
    - Add `test` script for running Jest tests
    - Add `test:watch` script for watch mode
    - Add `test:coverage` script for coverage report
    - Add `lint` script for ESLint
    - Add `format` script for Prettier
    - Add `prepublishOnly` script to run tests before publishing
    - _Requirements: 11.3_
  
  - [x] 13.2 Create README.md with usage documentation
    - Document installation instructions
    - Document all commands with examples
    - Document configuration file format
    - Add troubleshooting section
    - Add contributing guidelines
    - _Requirements: 7.1, 7.2_
  
  - [x] 13.3 Create CHANGELOG.md
    - Document initial release (v1.0.0)
    - List all implemented features
    - _Requirements: 7.2_

- [ ] 14. Final integration and testing
  - [ ] 14.1 Test cross-platform compatibility
    - Test on Linux (if available)
    - Test on macOS (if available)
    - Test on Windows (if available)
    - Verify path handling works across platforms
    - _Requirements: 12.2, 12.3_
  
  - [x] 14.2 Test with real-world commands
    - Test with nvm commands
    - Test with npm commands
    - Test with complex command chains (&&, ||)
    - Test with commands that produce large output
    - Test with long-running commands
    - Test Ctrl+C interruption
    - _Requirements: 1.3, 1.4, 1.5, 1.6_
  
  - [ ]* 14.3 Run full test suite and generate coverage report
    - Run all unit tests
    - Run all property-based tests
    - Run all integration tests
    - Verify coverage meets 85% minimum
    - _Requirements: All_

- [ ] 15. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at key milestones
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation uses JavaScript/Node.js as specified in the design document
- Configuration file location: `~/.xrunrc.json`
- Minimum Node.js version: 14.0.0
- All file operations use atomic writes to prevent corruption
- Commands execute in user's default shell with inherited stdio for real-time output
