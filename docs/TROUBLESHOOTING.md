# Troubleshooting Guide

## Common Issues and Solutions

### Issue: "OPENAI_API_KEY not configured"

**Solution:**
```bash
# Set API key via CLI
covalynce config --openai-key sk-your-key-here

# Or create .env file
echo "OPENAI_API_KEY=sk-your-key-here" > .env
```

### Issue: "Not a git repository"

**Solution:**
- Make sure you're in a git repository directory
- Or specify repository path: `covalynce generate --repo /path/to/repo`
- Initialize git if needed: `git init`

### Issue: "No meaningful commits found"

**Solution:**
- The CLI filters out noise commits (typos, formatting, etc.)
- Try more commits: `covalynce generate --count 20`
- Check git log: `git log --oneline` to see available commits
- Make sure you have actual code changes, not just whitespace

### Issue: "Module not found" or Build Errors

**Solution:**
```bash
# Clean and reinstall
rm -rf node_modules packages/*/node_modules apps/*/node_modules
rm -rf dist packages/*/dist apps/*/dist

# Reinstall
npm install

# Build core package first
cd packages/core
npm install
npm run build
cd ../..

# Build CLI
cd apps/cli
npm install
npm run build
cd ../..
```

### Issue: "Permission denied" when installing globally

**Solution:**
```bash
# Use sudo (Linux/Mac)
sudo npm install -g @covalynce/cli

# Or use npx instead
npx @covalynce/cli generate
```

### Issue: "API rate limit exceeded"

**Solution:**
- Wait a few minutes and try again
- Check your OpenAI API usage limits
- Use fewer commits: `covalynce generate --count 3`

### Issue: "Invalid API key"

**Solution:**
- Verify your OpenAI API key is correct
- Check if key has expired or been revoked
- Generate a new key from OpenAI dashboard
- Update key: `covalynce config --openai-key sk-new-key`

### Issue: TypeScript compilation errors

**Solution:**
```bash
# Update TypeScript
npm install -D typescript@latest

# Clean and rebuild
rm -rf dist packages/*/dist apps/*/dist
npm run build
```

### Issue: "Command not found: covalynce"

**Solution:**
```bash
# Install globally
npm install -g @covalynce/cli

# Or use npx
npx @covalynce/cli generate

# Or use npm scripts
npm start generate
```

## Getting Help

1. Check this troubleshooting guide
2. Review [Quick Start Guide](CLI_QUICK_START.md)
3. Check [Testing Guide](CLI_TESTING_GUIDE.md)
4. Open an issue on GitHub: https://github.com/Covalynce/CLI/issues
