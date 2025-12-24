#!/usr/bin/env node

/**
 * Covalynce CLI - Free command-line tool
 * MIT License
 */

import { Command } from "commander";
import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";
import chalk from "chalk";
import { generateMarketingCopy, BrandVoiceSettings } from "@covalynce/core";
import { getRecentCommits, isGitRepository, getRepositoryName } from "@covalynce/core";

// Load environment variables
dotenv.config();

const program = new Command();

program
  .name("covalynce")
  .description("Generate marketing content from git commits")
  .version("1.0.0");

// Config command
program
  .command("config")
  .description("Configure API keys and settings")
  .option("-k, --openai-key <key>", "Set OpenAI API key")
  .action(async (options) => {
    const envPath = path.join(process.cwd(), ".env");
    let envContent = "";

    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, "utf-8");
    }

    if (options.openaiKey) {
      // Update or add OPENAI_API_KEY
      if (envContent.includes("OPENAI_API_KEY=")) {
        envContent = envContent.replace(/OPENAI_API_KEY=.*/g, `OPENAI_API_KEY=${options.openaiKey}`);
      } else {
        envContent += `\nOPENAI_API_KEY=${options.openaiKey}\n`;
      }

      fs.writeFileSync(envPath, envContent);
      console.log(chalk.green("✓ OpenAI API key saved to .env"));
    } else {
      console.log(chalk.yellow("No configuration options provided"));
      console.log("Usage: covalynce config --openai-key <key>");
    }
  });

// Status command
program
  .command("status")
  .description("Check configuration status")
  .action(() => {
    const apiKey = process.env.OPENAI_API_KEY;
    const cwd = process.cwd();
    const isGit = isGitRepository(cwd);

    console.log(chalk.bold("\n📊 Covalynce Status\n"));
    console.log(`OpenAI API Key: ${apiKey ? chalk.green("✓ Configured") : chalk.red("✗ Not configured")}`);
    console.log(`Current Directory: ${cwd}`);
    console.log(`Git Repository: ${isGit ? chalk.green("✓ Yes") : chalk.red("✗ No")}`);

    if (isGit) {
      const repoName = getRepositoryName(cwd);
      console.log(`Repository: ${chalk.cyan(repoName)}`);
    }

    console.log();
  });

// Generate command
program
  .command("generate")
  .description("Generate marketing content from git commits")
  .option("-r, --repo <path>", "Repository path (default: current directory)", process.cwd())
  .option("-c, --count <number>", "Number of commits to process", "5")
  .option("-t, --tone <tone>", "Content tone (professional|hype|engineer|serious)", "professional")
  .option("--commit <sha>", "Generate from specific commit SHA")
  .option("-f, --format <format>", "Output format (text|json|markdown)", "text")
  .action(async (options) => {
    const repoPath = options.repo || process.cwd();

    // Check if OpenAI key is configured
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error(chalk.red("✗ Error: OPENAI_API_KEY not configured"));
      console.log(chalk.yellow("Run: covalynce config --openai-key <key>"));
      process.exit(1);
    }

    // Check if it's a git repository
    if (!isGitRepository(repoPath)) {
      console.error(chalk.red(`✗ Error: ${repoPath} is not a git repository`));
      process.exit(1);
    }

    try {
      const repoName = getRepositoryName(repoPath);
      const count = parseInt(options.count, 10);

      if (options.commit) {
        // Generate from specific commit
        const commits = getRecentCommits(repoPath, 100);
        const commit = commits.find((c) => c.sha.startsWith(options.commit));

        if (!commit) {
          console.error(chalk.red(`✗ Commit ${options.commit} not found`));
          process.exit(1);
        }

        const content = await generateMarketingCopy({
          apiKey,
          repoName,
          commitMsg: commit.message,
          fileChanges: commit.files,
          tone: options.tone,
        });

        outputContent(content, options.format, commit);
      } else {
        // Generate from recent commits
        console.log(chalk.blue(`\n📝 Generating content from ${count} recent commits...\n`));

        const commits = getRecentCommits(repoPath, count);

        if (commits.length === 0) {
          console.log(chalk.yellow("No meaningful commits found"));
          return;
        }

        const results = [];

        for (const commit of commits) {
          try {
            const content = await generateMarketingCopy({
              apiKey,
              repoName,
              commitMsg: commit.message,
              fileChanges: commit.files,
              tone: options.tone,
            });

            results.push({
              commit: commit.sha.substring(0, 7),
              message: commit.message,
              content,
              date: commit.date,
            });

            outputContent(content, options.format, commit);
          } catch (error: any) {
            console.error(chalk.red(`✗ Error processing commit ${commit.sha.substring(0, 7)}: ${error.message}`));
          }
        }

        if (options.format === "json") {
          console.log(JSON.stringify(results, null, 2));
        }
      }
    } catch (error: any) {
      console.error(chalk.red(`✗ Error: ${error.message}`));
      process.exit(1);
    }
  });

function outputContent(content: string, format: string, commit: any) {
  switch (format) {
    case "json":
      console.log(JSON.stringify({ content, commit: commit.sha, message: commit.message }, null, 2));
      break;
    case "markdown":
      console.log(`\n## ${commit.message}\n\n${content}\n`);
      break;
    default:
      console.log(chalk.bold(`\n📌 ${commit.message.substring(0, 60)}${commit.message.length > 60 ? "..." : ""}`));
      console.log(chalk.cyan(`Commit: ${commit.sha.substring(0, 7)}`));
      console.log(chalk.gray(`Date: ${commit.date}`));
      console.log(chalk.white(`\n${content}\n`));
      console.log(chalk.gray("─".repeat(60)));
  }
}

// Parse arguments
program.parse();

