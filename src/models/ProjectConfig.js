/**
 * ProjectConfig class represents a project configuration
 */
class ProjectConfig {
  /**
   * Creates a new ProjectConfig instance
   * @param {string} command - The command to execute
   * @param {string} description - Optional description of the project
   */
  constructor(command, description = '') {
    this.command = command;
    this.description = description;
    this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Validates the project configuration
   * @returns {boolean} - True if valid
   * @throws {Error} - If validation fails
   */
  validate() {
    if (!this.command || typeof this.command !== 'string') {
      throw new Error('Command must be a non-empty string');
    }
    
    if (this.command.trim().length === 0) {
      throw new Error('Command cannot be empty');
    }
    
    return true;
  }

  /**
   * Updates the command and refreshes the updatedAt timestamp
   * @param {string} newCommand - The new command to set
   */
  updateCommand(newCommand) {
    if (!newCommand || typeof newCommand !== 'string') {
      throw new Error('Command must be a non-empty string');
    }
    
    this.command = newCommand;
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Converts the ProjectConfig to a plain object
   * @returns {object} - Plain object representation
   */
  toJSON() {
    return {
      command: this.command,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Creates a ProjectConfig from a plain object
   * @param {object} obj - Plain object with project config data
   * @returns {ProjectConfig} - New ProjectConfig instance
   */
  static fromJSON(obj) {
    const config = new ProjectConfig(obj.command, obj.description || '');
    config.createdAt = obj.createdAt;
    config.updatedAt = obj.updatedAt;
    return config;
  }
}

module.exports = ProjectConfig;
