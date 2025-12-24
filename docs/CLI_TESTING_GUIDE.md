# CLI Testing Guide

## Current Status

The CLI (`apps/cli`) is **not yet implemented**. According to the architecture plan, it should be a free, single-player Node.js console application that uses the core package.

## Planned CLI Features

Based on the Open Core architecture:

### Core Functionality
- **Git Integration**: Parse git diffs and commits locally
- **Content Generation**: Generate marketing content from commits using `packages/core`
- **Local Configuration**: Read `.env` files for API keys
- **Telemetry**: Send usage data to PostHog (optional)

### Planned Commands

```bash
# Generate content from recent commits
covalynce generate [--repo <path>] [--count <n>]

# Configure API keys
covalynce config --openai-key <key>

# Check status
covalynce status

# Generate content from specific commit
covalynce generate --commit <hash>

# Set output format
covalynce generate --format json|markdown|plain
```

## Implementation Plan

### Phase 1: Setup
1. Create `apps/cli` directory structure
2. Set up Node.js project with TypeScript
3. Install dependencies:
   - `commander` or `inquirer` for CLI UI
   - `@covalynce/core` (to be created)
   - `dotenv` for environment variables
   - `simple-git` for git operations

### Phase 2: Core Integration
1. Extract core logic from `backend/app/main.py` → `packages/core`
2. Create TypeScript/JavaScript version of:
   - Git diff parsing
   - LLM prompt generation
   - Content generation logic
   - Safety checks (secret scanning, PII filtering)

### Phase 3: CLI Implementation
1. Implement basic commands
2. Add local git repository detection
3. Add configuration management
4. Add error handling and user feedback

### Phase 4: Testing
1. Unit tests for core functions
2. Integration tests for CLI commands
3. End-to-end tests with sample repositories

## Testing Strategy (Once Implemented)

### Manual Testing

```bash
# 1. Install CLI globally
npm install -g @covalynce/cli

# 2. Configure API key
covalynce config --openai-key sk-...

# 3. Navigate to a git repository
cd /path/to/your/repo

# 4. Generate content from recent commits
covalynce generate --count 5

# 5. Test with specific commit
covalynce generate --commit abc123

# 6. Test error handling
covalynce generate --repo /invalid/path
```

### Automated Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

## Current Workaround

Until CLI is implemented, you can test the core functionality using:

1. **Backend API directly**:
   ```bash
   curl -X POST http://localhost:8000/sync/github \
     -H "x-user-id: test_user" \
     -H "Content-Type: application/json"
   ```

2. **Frontend Dashboard**: Use the web interface to test content generation

3. **Python Scripts**: Create test scripts that import from `backend/app/main.py`

## Next Steps

1. **Extract Core Logic**: Move content generation logic to `packages/core`
2. **Create CLI Structure**: Set up `apps/cli` with proper tooling
3. **Implement Basic Commands**: Start with `generate` command
4. **Add Testing**: Create test suite for CLI
5. **Documentation**: Create user-facing CLI documentation

## Dependencies Needed

```json
{
  "dependencies": {
    "commander": "^11.0.0",
    "inquirer": "^9.2.0",
    "dotenv": "^16.3.0",
    "simple-git": "^3.19.0",
    "@covalynce/core": "workspace:*"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "jest": "^29.0.0"
  }
}
```

## Questions to Answer

- [ ] Should CLI support multiple output formats?
- [ ] Should CLI cache generated content locally?
- [ ] Should CLI support batch processing?
- [ ] Should CLI integrate with git hooks?
- [ ] Should CLI support custom prompts?

## Estimated Timeline

- **Phase 1**: 1-2 days (Setup)
- **Phase 2**: 3-5 days (Core extraction)
- **Phase 3**: 5-7 days (CLI implementation)
- **Phase 4**: 2-3 days (Testing)

**Total**: ~2-3 weeks for full implementation

