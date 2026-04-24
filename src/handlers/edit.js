const chalk = require('chalk');

/**
 * Handles the edit command
 * @param {string} projectName - Name of the project to edit
 * @param {string} command - New command to execute
 * @param {ConfigManager} configManager - ConfigManager instance
 * @returns {Promise<void>}
 */
async function editCommand(projectName, command, configManager) {
  try {
    // Check if project exists
    const existingConfig = configManager.getProjectConfig(projectName);
    
    if (!existingConfig) {
      console.error(chalk.red(`Error: Project '${projectName}' not found`));
      console.log(chalk.yellow('Run "xrun list" to see available projects'));
      console.log(chalk.gray('Use "xrun add" to create a new project'));
      process.exit(1);
    }

    // Show old command
    console.log(chalk.gray(`Old command: ${existingConfig.command}`));
    
    // Update project configuration
    configManager.setProjectConfig(projectName, command);

    console.log(chalk.green(`✓ Project '${projectName}' updated successfully`));
    console.log(chalk.gray(`New command: ${command}`));
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = editCommand;
