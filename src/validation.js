/**
 * Validates a project name
 * @param {string} name - The project name to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function validateProjectName(name) {
  if (!name || typeof name !== 'string') {
    return false;
  }
  
  // Only allow alphanumeric characters, hyphens, and underscores
  const validPattern = /^[a-zA-Z0-9_-]+$/;
  return validPattern.test(name);
}

/**
 * Validates a command string
 * @param {string} command - The command to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function validateCommand(command) {
  if (!command || typeof command !== 'string') {
    return false;
  }
  
  // Command must be a non-empty string
  return command.trim().length > 0;
}

/**
 * Validates the configuration schema
 * @param {object} config - The configuration object to validate
 * @returns {boolean} - True if valid, false otherwise
 * @throws {Error} - If schema is invalid
 */
function validateConfigSchema(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('Configuration must be an object');
  }
  
  if (!config.version || typeof config.version !== 'string') {
    throw new Error('Configuration must have a valid version field');
  }
  
  if (!config.projects || typeof config.projects !== 'object') {
    throw new Error('Configuration must have a projects object');
  }
  
  // Validate each project configuration
  for (const [projectName, projectConfig] of Object.entries(config.projects)) {
    if (!projectConfig || typeof projectConfig !== 'object') {
      throw new Error(`Project "${projectName}" configuration must be an object`);
    }
    
    if (!projectConfig.command || typeof projectConfig.command !== 'string') {
      throw new Error(`Project "${projectName}" must have a non-empty command field`);
    }
    
    if (projectConfig.description !== undefined && typeof projectConfig.description !== 'string') {
      throw new Error(`Project "${projectName}" description must be a string`);
    }
    
    if (!projectConfig.createdAt || typeof projectConfig.createdAt !== 'string') {
      throw new Error(`Project "${projectName}" must have a createdAt timestamp`);
    }
    
    if (!projectConfig.updatedAt || typeof projectConfig.updatedAt !== 'string') {
      throw new Error(`Project "${projectName}" must have an updatedAt timestamp`);
    }
  }
  
  return true;
}

module.exports = {
  validateProjectName,
  validateCommand,
  validateConfigSchema,
};
