# Flowcue Skill

## Description
Flowcue - Cue it up with just the letter Q. A task queuing system that lets users stream their thoughts without waiting for AI responses. Tasks queue automatically and process sequentially while users continue adding ideas.

## Capabilities
- Queue multiple AI tasks without waiting for completion
- Automatic retry logic for failed tasks
- Timeout protection for hanging tasks
- Persistent queue that survives crashes
- Real-time status updates
- Quick access with just 'q' command

## Usage

### Starting Flowcue
```bash
flowcue
# or simply
q
```

### Commands
- Type any task/prompt to queue it
- `:status` - View queue status
- `:clear-completed` - Remove completed tasks
- `:clear-all` - Clear entire queue
- `:exit` - Exit Flowcue

## How It Works
1. User types tasks/prompts naturally
2. Each task queues automatically
3. Tasks process sequentially via Claude CLI
4. User sees progress without managing execution
5. Failed tasks retry automatically (3 attempts)
6. Tasks that hang timeout after 5 minutes

## Installation
```bash
npm install -g flowcue
```

## Requirements
- Node.js 14+
- Claude CLI configured
- Or ANTHROPIC_API_KEY environment variable

## Configuration
Edit in `taskQueue.js`:
- `maxRetries`: Retry attempts (default: 3)
- `hangTimeout`: Timeout in ms (default: 300000)
- `retryDelay`: Delay between retries in ms (default: 5000)

## Example Session
```
flowcue> analyze performance bottlenecks in my app
✓ Task added
flowcue> implement the top 3 optimizations
✓ Task added
flowcue> benchmark before/after improvements
✓ Task added

[Tasks process sequentially while user continues]
```

## Benefits
- Preserves cognitive flow
- No context switching
- Natural thought streaming
- Automatic task management
- Zero friction with 'q' command

## Author
Created to solve the interrupted flow problem when working with AI assistants.