#!/usr/bin/env node

const readline = require('readline');
const TaskQueue = require('./taskQueue');
const AIExecutor = require('./aiExecutor');
const chalk = require('chalk');

class JGOWTACli {
  constructor() {
    this.executor = new AIExecutor({ provider: 'claude-cli' });
    this.queue = new TaskQueue();
    this.setupQueue();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: chalk.cyan('flowcue> ')
    });
  }

  setupQueue() {
    // Override executeTask to use AI
    this.queue.executeTask = async (task) => {
      return await this.executor.execute(task.content);
    };

    // Event listeners
    this.queue.on('task-added', (task) => {
      console.log(chalk.green(`\n✓ Task added: ${task.content.substring(0, 50)}...`));
      this.showStatus();
    });

    this.queue.on('task-started', (task) => {
      console.log(chalk.yellow(`\n⚡ Processing: ${task.content.substring(0, 50)}...`));
    });

    this.queue.on('task-completed', (task) => {
      console.log(chalk.green(`\n✅ Completed: ${task.content.substring(0, 50)}...`));
      if (task.result) {
        console.log(chalk.gray('Result:'), task.result.substring(0, 200) + '...');
      }
      this.showStatus();
    });

    this.queue.on('task-retry', (task) => {
      console.log(chalk.orange(`\n🔄 Retrying (${task.retries}/${this.queue.maxRetries}): ${task.content.substring(0, 50)}...`));
    });

    this.queue.on('task-failed', (task) => {
      console.log(chalk.red(`\n❌ Failed after ${task.retries} retries: ${task.content.substring(0, 50)}...`));
      console.log(chalk.red('Error:'), task.error);
      this.showStatus();
    });

    this.queue.on('queue-complete', () => {
      console.log(chalk.green('\n🎉 All tasks completed!'));
    });
  }

  async start() {
    console.log(chalk.cyan.bold('Flowcue - Cue it up with just the letter Q'));
    console.log(chalk.gray('Type your tasks/ideas and they\'ll queue up automatically.'));
    console.log(chalk.gray('Commands: :status, :clear-completed, :clear-all, :exit\n'));

    await this.queue.loadQueue();
    this.showStatus();

    // Start processing any pending tasks
    this.queue.processNext();

    this.rl.prompt();

    this.rl.on('line', async (line) => {
      const input = line.trim();

      if (input.startsWith(':')) {
        await this.handleCommand(input);
      } else if (input) {
        await this.queue.addTask(input);
      }

      this.rl.prompt();
    });

    this.rl.on('close', () => {
      console.log(chalk.cyan('\nGoodbye!'));
      process.exit(0);
    });
  }

  async handleCommand(cmd) {
    switch(cmd) {
      case ':status':
        this.showStatus();
        break;
      case ':clear-completed':
        await this.queue.clearCompleted();
        console.log(chalk.yellow('Cleared completed tasks'));
        this.showStatus();
        break;
      case ':clear-all':
        await this.queue.clearAll();
        console.log(chalk.yellow('Cleared all tasks'));
        break;
      case ':exit':
        this.rl.close();
        break;
      default:
        console.log(chalk.red(`Unknown command: ${cmd}`));
    }
  }

  showStatus() {
    const status = this.queue.getStatus();
    console.log(chalk.cyan('\nQueue Status:'),
      chalk.yellow(`Pending: ${status.pending}`),
      chalk.blue(`Processing: ${status.processing}`),
      chalk.green(`Completed: ${status.completed}`),
      chalk.red(`Failed: ${status.failed}`)
    );
  }
}

// Handle uncaught errors
process.on('uncaughtException', (err) => {
  console.error(chalk.red('Uncaught error:'), err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error(chalk.red('Unhandled rejection:'), err);
  process.exit(1);
});

// Start the CLI
const cli = new JGOWTACli();
cli.start();