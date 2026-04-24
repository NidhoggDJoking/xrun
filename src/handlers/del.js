const chalk = require('chalk');

/**
 * Handles the delete command
 * @param {string} projectName - Name of the project to delete
 * @param {ConfigManager} configManager - ConfigManager instance
 * @returns {Promise<void>}
 */
async function deleteCommand(projectName, configManager) {
  try {
    // Delete project configuration
    configManager.deleteProjectConfig(projectName);

    console.log(chalk.green(`✓ Project '${projectName}' deleted successfully`));
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    
    if (error.message.includes('not found')) {
      console.log(chalk.yellow('Run "xrun list" to see available projects'));
    }
    
    process.exit(1);
  }
}

module.exports = deleteCommand;
