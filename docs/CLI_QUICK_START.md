# CLI Quick Start Guide

## Prerequisites

- Node.js 18+ installed
- Git repository to test with
- OpenAI API key

## Quick Setup (5 minutes)

### 1. Install Dependencies

```bash
# From project root
npm install

# Build core package
cd packages/core
npm install
npm run build

# Build CLI
cd ../../apps/cli
npm install
npm run build
```

### 2. Configure API Key

Create a `.env` file in `apps/cli/`:

```bash
cd apps/cli
echo "OPENAI_API_KEY=sk-your-key-here" > .env
```

Or use the CLI command:

```bash
npm start config --openai-key sk-your-key-here
```

### 3. Test CLI

```bash
# Check status
npm start status

# Navigate to a git repository
cd /path/to/your/git/repo

# Generate content
npm start generate
```

## Usage Examples

### Basic Generation

```bash
# Generate from 5 recent commits (default)
covalynce generate

# Generate from 10 commits with hype tone
covalynce generate --count 10 --tone hype

# Generate JSON output
covalynce generate --format json
```

### Advanced Usage

```bash
# Generate from specific commit
covalynce generate --commit abc1234

# Generate from different repository
covalynce generate --repo /path/to/repo

# Engineer tone with markdown output
covalynce generate --tone engineer --format markdown
```

## Commands Reference

### `covalynce config`

Configure settings:

```bash
covalynce config --openai-key <key>
```

### `covalynce status`

Check configuration:

```bash
covalynce status
```

Output:
```
📊 Covalynce Status

OpenAI API Key: ✓ Configured
Current Directory: /path/to/repo
Git Repository: ✓ Yes
Repository: user/repo-name
```

### `covalynce generate`

Generate marketing content:

```bash
covalynce generate [options]
```

Options:
- `--repo <path>` - Repository path (default: current directory)
- `--count <number>` - Number of commits (default: 5)
- `--tone <tone>` - Tone: professional, hype, engineer, serious
- `--commit <sha>` - Specific commit SHA
- `--format <format>` - Output: text, json, markdown

## Troubleshooting

### "OPENAI_API_KEY not configured"

```bash
# Set API key
covalynce config --openai-key sk-...

# Or create .env file
echo "OPENAI_API_KEY=sk-..." > .env
```

### "Not a git repository"

Make sure you're in a git repository or specify the path:

```bash
covalynce generate --repo /path/to/git/repo
```

### "No meaningful commits found"

The CLI filters out noise commits (typos, formatting, etc.). Try:
- More commits: `--count 20`
- Different repository
- Check git log: `git log --oneline`

### Build Errors

```bash
# Clean and rebuild
rm -rf packages/core/dist apps/cli/dist
npm run core:build
npm run cli:build
```

## Next Steps

1. **Test with your repositories**
2. **Customize tones** - Try different tones for different types of commits
3. **Integrate into workflow** - Add to git hooks or CI/CD
4. **Share feedback** - Report issues or suggest features

## Architecture

The CLI follows the Open Core model:

- **`packages/core`** - Stateless, reusable logic (MIT License)
- **`apps/cli`** - Free CLI tool (MIT License)
- **`apps/web`** - Paid SaaS (Proprietary)

The CLI uses the core package but doesn't require database or authentication.

## Support

For issues or questions:
1. Check `CLI_BUILD_COMPLETE.md` for detailed documentation
2. Review `apps/cli/README.md` for CLI-specific docs
3. Check core package exports in `packages/core/src/index.ts`

---

**Ready to use!** Navigate to a git repo and run `covalynce generate`.

