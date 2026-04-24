const { spawn } = require('child_process');
const os = require('os');
const path = require('path');

/**
 * CommandExecutor handles executing shell commands
 */
class CommandExecutor {
  /**
   * Gets the user's shell
   * @returns {string} - Path to the user's shell
   * @private
   */
  _getUserShell() {
    // Try to get shell from environment
    const shell = process.env.SHELL || '/bin/bash';
    return shell;
  }

  /**
   * Gets the shell initialization file
   * @returns {string|null} - Path to shell init file or null
   * @private
   */
  _getShellInitFile() {
    const shell = this._getUserShell();
    const home = os.homedir();
    
    // Determine init file based on shell
    if (shell.includes('zsh')) {
      return path.join(home, '.zshrc');
    } else if (shell.includes('bash')) {
      // Try .bashrc first, then .bash_profile
      const bashrc = path.join(home, '.bashrc');
      const bashProfile = path.join(home, '.bash_profile');
      const fs = require('fs');
      if (fs.existsSync(bashrc)) {
        return bashrc;
      } else if (fs.existsSync(bashProfile)) {
        return bashProfile;
      }
    }
    
    return null;
  }

  /**
   * Wraps command to source shell init file first
   * @param {string} command - The original command
   * @returns {string} - Wrapped command
   * @private
   */
  _wrapCommand(command) {
    const initFile = this._getShellInitFile();
    
    if (initFile) {
      // Source the init file before running the command
      return `source ${initFile} && ${command}`;
    }
    
    return command;
  }

  /**
   * Executes a shell command
   * @param {string} command - The command to execute
   * @param {object} options - Optional spawn options
   * @returns {Promise<number>} - Promise that resolves with exit code
   */
  execute(command, options = {}) {
    return new Promise((resolve, reject) => {
      const shell = this._getUserShell();
      const wrappedCommand = this._wrapCommand(command);
      
      // Spawn shell process with inherited stdio for real-time output
      // Use interactive login shell to load nvm and other tools
      const childProcess = spawn(shell, ['-l', '-c', wrappedCommand], {
        stdio: 'inherit',
        cwd: process.cwd(),
        env: process.env,
        ...options,
      });

      // Handle process exit
      childProcess.on('exit', (code, signal) => {
        if (signal) {
          reject(new Error(`Process killed with signal ${signal}`));
        } else if (code === 0) {
          resolve(code);
        } else {
          reject(new Error(`Command failed with exit code ${code}`));
        }
      });

      // Handle process errors
      childProcess.on('error', (error) => {
        reject(new Error(`Failed to execute command: ${error.message}`));
      });

      // Handle SIGINT (Ctrl+C) gracefully
      const handleSigint = () => {
        childProcess.kill('SIGINT');
      };

      process.on('SIGINT', handleSigint);

      // Clean up SIGINT handler when process exits
      childProcess.on('exit', () => {
        process.removeListener('SIGINT', handleSigint);
      });
    });
  }
}

module.exports = CommandExecutor;
