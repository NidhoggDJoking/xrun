const fs = require('fs');
const path = require('path');
const ProjectConfig = require('./models/ProjectConfig');
const { validateProjectName, validateCommand, validateConfigSchema } = require('./validation');

/**
 * Custom error for configuration-related issues
 */
class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
  }
}

/**
 * ConfigManager handles reading and writing project configurations
 */
class ConfigManager {
  /**
   * Creates a new ConfigManager instance
   * @param {string} configPath - Path to the configuration file
   */
  constructor(configPath) {
    this.configPath = configPath;
  }

  /**
   * Reads the configuration file
   * @returns {object} - Configuration object
   * @throws {ConfigError} - If configuration is corrupted
   */
  readConfig() {
    try {
      // Check if config file exists
      if (!fs.existsSync(this.configPath)) {
        // Return default empty configuration
        return {
          version: '1.0.0',
          projects: {},
        };
      }

      // Read file content
      const content = fs.readFileSync(this.configPath, 'utf8');

      // Parse JSON
      const config = JSON.parse(content);

      // Validate schema
      validateConfigSchema(config);

      return config;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new ConfigError(`Configuration file is corrupted: ${error.message}`);
      }
      if (error.name === 'ConfigError') {
        throw error;
      }
      throw new ConfigError(`Failed to read configuration: ${error.message}`);
    }
  }

  /**
   * Gets a specific project configuration
   * @param {string} projectName - Name of the project
   * @returns {object|null} - Project configuration or null if not found
   */
  getProjectConfig(projectName) {
    const config = this.readConfig();
    return config.projects[projectName] || null;
  }

  /**
   * Sets or updates a project configuration
   * @param {string} projectName - Name of the project
   * @param {string} command - Command to execute
   * @returns {boolean} - True on success
   * @throws {Error} - If validation fails or write fails
   */
  setProjectConfig(projectName, command) {
    // Validate inputs
    if (!validateProjectName(projectName)) {
      throw new Error('Invalid project name. Use only alphanumeric characters, hyphens, and underscores');
    }

    if (!validateCommand(command)) {
      throw new Error('Command cannot be empty');
    }

    // Read current configuration
    const config = this.readConfig();

    // Update or create project entry
    const now = new Date().toISOString();

    if (config.projects[projectName]) {
      // Update existing project
      config.projects[projectName].command = command;
      config.projects[projectName].updatedAt = now;
    } else {
      // Create new project
      config.projects[projectName] = {
        command: command,
        description: '',
        createdAt: now,
        updatedAt: now,
      };
    }

    // Write atomically (temp file + rename)
    this._writeConfigAtomic(config);

    return true;
  }

  /**
   * Deletes a project configuration
   * @param {string} projectName - Name of the project to delete
   * @returns {boolean} - True on success
   * @throws {Error} - If project not found
   */
  deleteProjectConfig(projectName) {
    // Read current configuration
    const config = this.readConfig();

    // Check if project exists
    if (!config.projects[projectName]) {
      throw new Error(`Project '${projectName}' not found`);
    }

    // Delete project
    delete config.projects[projectName];

    // Write atomically
    this._writeConfigAtomic(config);

    return true;
  }

  /**
   * Lists all projects
   * @returns {Array} - Array of project objects with name, command, description, timestamps
   */
  listProjects() {
    const config = this.readConfig();
    const projects = [];

    for (const [name, projectConfig] of Object.entries(config.projects)) {
      projects.push({
        name: name,
        command: projectConfig.command,
        description: projectConfig.description || '',
        createdAt: projectConfig.createdAt,
        updatedAt: projectConfig.updatedAt,
      });
    }

    // Sort alphabetically by name
    projects.sort((a, b) => a.name.localeCompare(b.name));

    return projects;
  }

  /**
   * Checks if a project exists
   * @param {string} projectName - Name of the project
   * @returns {boolean} - True if project exists
   */
  hasProject(projectName) {
    const config = this.readConfig();
    return projectName in config.projects;
  }

  /**
   * Writes configuration atomically using temp file + rename
   * @param {object} config - Configuration object to write
   * @private
   */
  _writeConfigAtomic(config) {
    const tempPath = this.configPath + '.tmp';

    try {
      // Ensure directory exists
      const dir = path.dirname(this.configPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Write to temp file
      fs.writeFileSync(tempPath, JSON.stringify(config, null, 2), 'utf8');

      // Set file permissions to 0600 (read/write for owner only)
      try {
        fs.chmodSync(tempPath, 0o600);
      } catch (chmodError) {
        // Ignore chmod errors on Windows
        if (process.platform !== 'win32') {
          console.warn('Warning: Could not set file permissions to 0600');
        }
      }

      // Atomic rename
      fs.renameSync(tempPath, this.configPath);
    } catch (error) {
      // Clean up temp file if it exists
      if (fs.existsSync(tempPath)) {
        try {
          fs.unlinkSync(tempPath);
        } catch (unlinkError) {
          // Ignore cleanup errors
        }
      }
      throw new Error(`Failed to write configuration: ${error.message}`);
    }
  }
}

module.exports = ConfigManager;
module.exports.ConfigError = ConfigError;
