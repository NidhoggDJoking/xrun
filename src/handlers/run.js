const chalk = require('chalk');

/**
 * Handles the run command
 * @param {string} projectName - Name of the project to run
 * @param {ConfigManager} configManager - ConfigManager instance
 * @param {CommandExecutor} executor - CommandExecutor instance
 * @returns {Promise<number>} - Exit code from command execution
 */
async function runCommand(projectName, configManager, executor) {
  try {
    // Get project configuration
    const projectConfig = configManager.getProjectConfig(projectName);

    if (!projectConfig) {
      console.error(chalk.red(`Error: Project '${projectName}' not found`));
      console.log(chalk.yellow('Run "xrun list" to see available projects'));
      process.exit(1);
    }

    // Execute command
    console.log(chalk.blue(`Running project: ${projectName}`));
    console.log(chalk.gray(`Command: ${projectConfig.command}`));
    console.log('');

    const exitCode = await executor.execute(projectConfig.command);
    return exitCode;
  } catch (error) {
    // Error is already displayed by CommandExecutor
    // Just propagate the exit code
    if (error.message.includes('exit code')) {
      const match = error.message.match(/exit code (\d+)/);
      if (match) {
        process.exit(parseInt(match[1], 10));
      }
    }
    throw error;
  }
}

module.exports = runCommand;
