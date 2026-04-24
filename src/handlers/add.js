const chalk = require('chalk');

/**
 * Handles the add command
 * @param {string} projectName - Name of the project
 * @param {string} command - Command to execute
 * @param {ConfigManager} configManager - ConfigManager instance
 * @returns {Promise<void>}
 */
async function addCommand(projectName, command, configManager) {
  try {
    // Validate and add/update project configuration
    configManager.setProjectConfig(projectName, command);

    console.log(chalk.green(`✓ Project '${projectName}' configured successfully`));
    console.log(chalk.gray(`  Command: ${command}`));
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = addCommand;
