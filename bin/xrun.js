#!/usr/bin/env node

const { Command } = require('commander');
const path = require('path');
const os = require('os');
const chalk = require('chalk');

const ConfigManager = require('../src/ConfigManager');
const CommandExecutor = require('../src/CommandExecutor');
const runCommand = require('../src/handlers/run');
const addCommand = require('../src/handlers/add');
const editCommand = require('../src/handlers/edit');
const listCommand = require('../src/handlers/list');
const deleteCommand = require('../src/handlers/del');

// Read package.json for version
const packageJson = require('../package.json');

// Initialize CLI
const program = new Command();

program
  .name('xrun')
  .description('A CLI tool to simplify running multiple commands for local projects')
  .version(packageJson.version, '-v, --version', 'Display version number');

// Initialize ConfigManager and CommandExecutor
const configPath = path.join(os.homedir(), '.xrunrc.json');
const configManager = new ConfigManager(configPath);
const executor = new CommandExecutor();

// Run command
program
  .command('run <project>')
  .description('Run a configured project command')
  .action(async (project) => {
    try {
      await runCommand(project, configManager, executor);
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Add command
program
  .command('add <project>')
  .description('Add or update a project configuration')
  .requiredOption('-c, --command <command>', 'Command to execute')
  .action(async (project, options) => {
    try {
      await addCommand(project, options.command, configManager);
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Edit command
program
  .command('edit <project>')
  .alias('update')
  .description('Edit an existing project configuration')
  .requiredOption('-c, --command <command>', 'New command to execute')
  .action(async (project, options) => {
    try {
      await editCommand(project, options.command, configManager);
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// List command
program
  .command('list')
  .description('List all configured projects')
  .action(async () => {
    try {
      await listCommand(configManager);
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Delete command
program
  .command('del <project>')
  .alias('delete')
  .alias('rm')
  .description('Delete a project configuration')
  .action(async (project) => {
    try {
      await deleteCommand(project, configManager);
    } catch (error) {
      console.error(chalk.red(`Error: ${error.message}`));
      process.exit(1);
    }
  });

// Global error handling
process.on('unhandledRejection', (error) => {
  console.error(chalk.red('Unhandled error:'), error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error(chalk.red('Uncaught exception:'), error);
  process.exit(1);
});

// Parse command line arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
