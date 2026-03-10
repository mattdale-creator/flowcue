const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

class AIExecutor {
  constructor(options = {}) {
    this.provider = options.provider || 'claude';
    this.apiKey = options.apiKey || process.env.ANTHROPIC_API_KEY;
    this.model = options.model || 'claude-3-opus-20240229';
    this.claudeCodePath = options.claudeCodePath || 'claude';
  }

  async executeWithClaude(prompt) {
    try {
      // Use Claude via command line
      const command = `echo "${prompt.replace(/"/g, '\\"')}" | ${this.claudeCodePath}`;
      const { stdout, stderr } = await execAsync(command, {
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
        timeout: 600000 // 10 minutes
      });

      if (stderr) {
        console.error('Claude stderr:', stderr);
      }

      return stdout;
    } catch (error) {
      throw new Error(`Claude execution failed: ${error.message}`);
    }
  }

  async executeWithAPI(prompt) {
    // For API-based execution if needed later
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 4096,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.content[0].text;
  }

  async execute(prompt) {
    if (this.provider === 'claude-cli') {
      return this.executeWithClaude(prompt);
    } else if (this.provider === 'api') {
      return this.executeWithAPI(prompt);
    } else {
      throw new Error(`Unknown provider: ${this.provider}`);
    }
  }
}

module.exports = AIExecutor;