const EventEmitter = require('events');
const fs = require('fs').promises;
const path = require('path');

class TaskQueue extends EventEmitter {
  constructor(options = {}) {
    super();
    this.tasks = [];
    this.currentTask = null;
    this.isProcessing = false;
    this.queueFile = options.queueFile || path.join(__dirname, '.task-queue.json');
    this.maxRetries = options.maxRetries || 3;
    this.hangTimeout = options.hangTimeout || 300000; // 5 minutes default
    this.retryDelay = options.retryDelay || 5000;
  }

  async loadQueue() {
    try {
      const data = await fs.readFile(this.queueFile, 'utf8');
      this.tasks = JSON.parse(data);
    } catch (err) {
      this.tasks = [];
    }
  }

  async saveQueue() {
    await fs.writeFile(this.queueFile, JSON.stringify(this.tasks, null, 2));
  }

  async addTask(task) {
    const taskEntry = {
      id: Date.now() + Math.random(),
      content: task,
      status: 'pending',
      retries: 0,
      createdAt: new Date().toISOString(),
      completedAt: null,
      error: null
    };

    this.tasks.push(taskEntry);
    await this.saveQueue();
    this.emit('task-added', taskEntry);

    if (!this.isProcessing) {
      this.processNext();
    }

    return taskEntry;
  }

  async processNext() {
    if (this.isProcessing || this.tasks.length === 0) {
      return;
    }

    const pendingTasks = this.tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length === 0) {
      this.emit('queue-complete');
      return;
    }

    this.isProcessing = true;
    this.currentTask = pendingTasks[0];
    this.currentTask.status = 'processing';
    await this.saveQueue();

    this.emit('task-started', this.currentTask);

    try {
      const timeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Task timed out')), this.hangTimeout);
      });

      const execution = this.executeTask(this.currentTask);
      const result = await Promise.race([execution, timeout]);

      this.currentTask.status = 'completed';
      this.currentTask.completedAt = new Date().toISOString();
      this.currentTask.result = result;
      await this.saveQueue();

      this.emit('task-completed', this.currentTask);
    } catch (error) {
      await this.handleTaskError(error);
    }

    this.isProcessing = false;
    this.currentTask = null;

    setTimeout(() => this.processNext(), 1000);
  }

  async handleTaskError(error) {
    this.currentTask.retries++;
    this.currentTask.error = error.message;

    if (this.currentTask.retries < this.maxRetries) {
      this.currentTask.status = 'pending';
      this.emit('task-retry', this.currentTask);
      await this.saveQueue();

      await new Promise(resolve => setTimeout(resolve, this.retryDelay));
    } else {
      this.currentTask.status = 'failed';
      this.emit('task-failed', this.currentTask);
      await this.saveQueue();
    }
  }

  async executeTask(task) {
    // This will be overridden by the AI integration
    throw new Error('executeTask must be implemented');
  }

  getStatus() {
    return {
      pending: this.tasks.filter(t => t.status === 'pending').length,
      processing: this.tasks.filter(t => t.status === 'processing').length,
      completed: this.tasks.filter(t => t.status === 'completed').length,
      failed: this.tasks.filter(t => t.status === 'failed').length,
      currentTask: this.currentTask
    };
  }

  clearCompleted() {
    this.tasks = this.tasks.filter(t => t.status !== 'completed');
    return this.saveQueue();
  }

  clearAll() {
    this.tasks = [];
    return this.saveQueue();
  }
}

module.exports = TaskQueue;