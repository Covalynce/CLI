# Covalynce CLI

Free, open-source command-line tool for generating marketing content from git commits.

## 🚀 Installation

```bash
npm install -g @covalynce/cli
```

Or install locally:

```bash
npm install
npm run build
```

## ⚡ Quick Start

### 1. Configure API Key

```bash
covalynce config --openai-key sk-your-openai-key-here
```

Or create a `.env` file:

```bash
echo "OPENAI_API_KEY=sk-your-key" > .env
```

### 2. Generate Content

Navigate to a git repository and run:

```bash
covalynce generate
```

## 📖 Usage

### Generate from Recent Commits

```bash
# Default: 5 commits, professional tone
covalynce generate

# Custom count and tone
covalynce generate --count 10 --tone hype

# JSON output
covalynce generate --format json
```

### Generate from Specific Commit

```bash
covalynce generate --commit abc1234
```

### Options

- `--repo <path>` - Repository path (default: current directory)
- `--count <number>` - Number of commits to process (default: 5)
- `--tone <tone>` - Content tone: `professional`, `hype`, `engineer`, `serious` (default: professional)
- `--commit <sha>` - Generate from specific commit SHA
- `--format <format>` - Output format: `text`, `json`, `markdown` (default: text)

## 📋 Commands

### `covalynce config`

Configure API keys and settings.

```bash
covalynce config --openai-key <key>
```

### `covalynce status`

Check configuration status.

```bash
covalynce status
```

### `covalynce generate`

Generate marketing content from git commits.

```bash
covalynce generate [options]
```

## 🏗️ Architecture

This CLI follows the **Open Core** model:

- **`packages/core`** - Core logic (MIT License)
  - Stateless functions
  - Security checks
  - Content generation
  - Git operations

- **`apps/cli`** - CLI application (MIT License)
  - Commander-based interface
  - Environment configuration
  - Uses core package

## 🔒 Security

- ✅ No hardcoded secrets
- ✅ API keys read from environment variables only
- ✅ Secret detection built-in
- ✅ Input sanitization
- ✅ Prompt injection prevention

## 📚 Documentation

- [Quick Start Guide](CLI_QUICK_START.md)
- [Build Documentation](CLI_BUILD_COMPLETE.md)
- [Implementation Summary](CLI_IMPLEMENTATION_SUMMARY.md)

## 🤝 Contributing

Contributions welcome! This is an open-source project under MIT License.

## 📄 License

MIT License - See [LICENSE](LICENSE) file

## 🔗 Links

- [Core Package](packages/core/)
- [CLI Application](apps/cli/)

---

**Made with ❤️ by Covalynce**

