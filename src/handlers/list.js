const chalk = require('chalk');

/**
 * Handles the list command
 * @param {ConfigManager} configManager - ConfigManager instance
 * @returns {Promise<void>}
 */
async function listCommand(configManager) {
  try {
    const projects = configManager.listProjects();

    if (projects.length === 0) {
      console.log(chalk.yellow('No projects configured'));
      console.log(chalk.gray('Use "xrun add <project> --command <command>" to add a project'));
      return;
    }

    console.log(chalk.bold('\nConfigured projects:\n'));

    projects.forEach((project) => {
      console.log(chalk.cyan(`  ${project.name}`));
      console.log(chalk.gray(`    Command: ${project.command}`));
      
      if (project.description) {
        console.log(chalk.gray(`    Description: ${project.description}`));
      }
      
      console.log(chalk.gray(`    Created: ${new Date(project.createdAt).toLocaleString()}`));
      console.log(chalk.gray(`    Updated: ${new Date(project.updatedAt).toLocaleString()}`));
      console.log('');
    });

    console.log(chalk.gray(`Total: ${projects.length} project(s)`));
  } catch (error) {
    console.error(chalk.red(`Error: ${error.message}`));
    process.exit(1);
  }
}

module.exports = listCommand;
