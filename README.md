# Flowcue - Cue it up with just the letter Q

Queue your AI tasks and let them process sequentially while you keep thinking! 😊

## The Problem
When working with AI assistants, you often have a chain of thoughts that build on each other. But waiting for each task to complete interrupts your flow. Flowcue lets you dump all your ideas at once and processes them in order. Just press 'q' to cue up your next thought! 😊

## Installation

```bash
cd flowcue
npm install
npm link  # Makes 'flowcue' and 'q' available globally
```

## Usage

Start the CLI:
```bash
flowcue
# or just
q
# or
node cli.js
```

Then just type your tasks/prompts naturally:
```
flowcue> Help me refactor the authentication module
flowcue> Now add OAuth support
flowcue> Create tests for the new OAuth flow
flowcue> Update the documentation
```

Each task queues automatically and processes when the previous one completes! 😊

## Commands

- `:status` - See queue status (pending/processing/completed/failed)
- `:clear-completed` - Remove completed tasks from history
- `:clear-all` - Clear entire queue
- `:exit` - Quit the program

## Features

- **Auto-queuing**: Tasks automatically queue while others process
- **Retry logic**: Failed tasks retry up to 3 times
- **Timeout protection**: Tasks that hang get retried after 5 minutes
- **Persistent queue**: Tasks survive crashes (saved to `.task-queue.json`)
- **Live status updates**: See progress as tasks complete

## Configuration

Edit these in `taskQueue.js`:
- `maxRetries`: Number of retry attempts (default: 3)
- `hangTimeout`: Milliseconds before task times out (default: 300000 / 5 min)
- `retryDelay`: Milliseconds between retries (default: 5000 / 5 sec)

## Requirements

- Node.js 14+
- Claude CLI (`claude` command) installed and configured
- Or set `ANTHROPIC_API_KEY` for API mode

## Example Session

```
flowcue> analyze the performance bottlenecks in my app
✓ Task added: analyze the performance bottlenecks in my app...
Queue Status: Pending: 1 Processing: 0 Completed: 0 Failed: 0

⚡ Processing: analyze the performance bottlenecks in my app...

flowcue> then implement the top 3 optimizations you find
✓ Task added: then implement the top 3 optimizations you find...
Queue Status: Pending: 1 Processing: 1 Completed: 0 Failed: 0

flowcue> and benchmark before/after to show improvements
✓ Task added: and benchmark before/after to show improvements...
Queue Status: Pending: 2 Processing: 1 Completed: 0 Failed: 0

✅ Completed: analyze the performance bottlenecks in my app...
Result: I've identified several bottlenecks: 1) N+1 queries in the user dashboard...

⚡ Processing: then implement the top 3 optimizations you find...
```

Your entire thought chain executes in order while you're free to keep adding ideas! 😊