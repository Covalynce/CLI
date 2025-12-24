# @covalynce/core

Core logic package for Covalynce - stateless content generation and security checks.

## License

MIT (Open Source)

## Installation

```bash
npm install @covalynce/core
```

## Usage

### Content Generation

```typescript
import { generateMarketingCopy } from "@covalynce/core";

const content = await generateMarketingCopy({
  apiKey: "sk-...",
  repoName: "user/repo",
  commitMsg: "Add new feature",
  fileChanges: ["src/feature.ts"],
  tone: "professional",
});
```

### Security Checks

```typescript
import { detectSecretsBeforeLLM, sanitizeInput } from "@covalynce/core";

// Detect secrets
const result = detectSecretsBeforeLLM(commitMessage);
if (result.hasSecret) {
  console.error(`Secret detected: ${result.secretType}`);
}

// Sanitize input
const safe = sanitizeInput(userInput);
```

### Git Operations

```typescript
import { getRecentCommits, isGitRepository } from "@covalynce/core";

if (isGitRepository("/path/to/repo")) {
  const commits = getRecentCommits("/path/to/repo", 5);
  commits.forEach(commit => {
    console.log(commit.message);
  });
}
```

## API Reference

See `src/index.ts` for all exports.

## Architecture

This package is:
- ✅ Stateless
- ✅ Environment agnostic
- ✅ No database dependencies
- ✅ No browser APIs
- ✅ Pure TypeScript

## Development

```bash
npm install
npm run build
npm test
```

