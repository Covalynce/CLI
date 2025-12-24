# Covalynce CLI

Free command-line tool for generating marketing content from git commits.

## Installation

```bash
npm install -g @covalynce/cli
```

Or use locally:

```bash
npm install
npm run build
npm start
```

## Configuration

Set your OpenAI API key:

```bash
covalynce config --openai-key sk-...
```

Or create a `.env` file:

```bash
OPENAI_API_KEY=sk-...
```

## Usage

### Generate content from recent commits

```bash
covalynce generate
```

### Generate from specific commit

```bash
covalynce generate --commit abc1234
```

### Options

- `--repo <path>` - Repository path (default: current directory)
- `--count <number>` - Number of commits to process (default: 5)
- `--tone <tone>` - Content tone: professional, hype, engineer, serious (default: professional)
- `--format <format>` - Output format: text, json, markdown (default: text)

### Examples

```bash
# Generate from 10 recent commits with hype tone
covalynce generate --count 10 --tone hype

# Generate JSON output
covalynce generate --format json

# Generate from different repository
covalynce generate --repo /path/to/repo
```

## Commands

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

## License

MIT

