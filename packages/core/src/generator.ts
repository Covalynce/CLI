/**
 * Content generation logic - stateless LLM calls
 */

import OpenAI from "openai";
import {
  detectSecretsBeforeLLM,
  sanitizeInput,
  wrapUserCodeForPromptInjection,
  createSafeSystemPrompt,
  enforceTokenLimit,
  sanitizeForPII,
  detectHotfixOrCritical,
  isBinaryFile,
} from "./security";

export interface BrandVoiceSettings {
  tone?: "professional" | "hype" | "engineer" | "serious";
  casualness?: number; // 0-100
  technicality?: number; // 0-100
  negativeConstraints?: string[];
}

export interface GenerateOptions {
  apiKey: string;
  repoName: string;
  commitMsg: string;
  fileChanges?: string[];
  tone?: "professional" | "hype" | "engineer" | "serious";
  brandVoice?: BrandVoiceSettings;
}

/**
 * Generate marketing copy from commit message
 */
export async function generateMarketingCopy(options: GenerateOptions): Promise<string> {
  const {
    apiKey,
    repoName,
    commitMsg,
    fileChanges = [],
    tone = "professional",
    brandVoice,
  } = options;

  if (!apiKey) {
    throw new Error("OpenAI API key is required");
  }

  const client = new OpenAI({ apiKey });

  // Use brand voice tone if available
  let effectiveTone = brandVoice?.tone || tone;

  // P0: Check for secrets BEFORE processing
  const secretCheck = detectSecretsBeforeLLM(commitMsg);
  if (secretCheck.hasSecret) {
    throw new Error(`SecurityError: Potential secret detected (${secretCheck.secretType}). Content generation aborted.`);
  }

  // P0: Sanitize for PII and secrets
  let sanitizedMsg = sanitizeInput(commitMsg);
  sanitizedMsg = sanitizeForPII(sanitizedMsg);

  // P2: Detect hotfix/critical commits
  const criticalCheck = detectHotfixOrCritical(commitMsg);
  if (criticalCheck.isCritical) {
    effectiveTone = "serious";
  }

  // Check negative constraints
  if (brandVoice?.negativeConstraints && brandVoice.negativeConstraints.length > 0) {
    const commitLower = sanitizedMsg.toLowerCase();
    for (const constraint of brandVoice.negativeConstraints) {
      if (constraint.toLowerCase() && commitLower.includes(constraint.toLowerCase())) {
        throw new Error(`Content skipped: Commit mentions '${constraint}' which is in your negative constraints list.`);
      }
    }
  }

  // P0: Wrap user content to prevent prompt injection
  const safeCommitMsg = wrapUserCodeForPromptInjection(sanitizedMsg);

  // P2: Enforce token limit
  const limitedMsg = enforceTokenLimit(safeCommitMsg, 8000);

  // Build enhanced prompt with file context
  const textFiles = fileChanges.filter((f) => !isBinaryFile(f)).slice(0, 10);
  const filesStr = textFiles.length > 0 ? textFiles.join(", ") : "";

  // Build tone instruction
  let toneInstruction: string;
  if (brandVoice) {
    const casualness = brandVoice.casualness || 50;
    const technicality = brandVoice.technicality || 50;
    const formality = casualness < 33 ? "formal" : casualness > 67 ? "casual" : "balanced";
    const techLevel = technicality > 67 ? "technical" : technicality < 33 ? "marketing-focused" : "balanced";

    const toneInstructions: Record<string, string> = {
      professional: `Write a ${formality}, ${techLevel} LinkedIn post. Use professional language.`,
      hype: `Write an engaging, ${formality} post with emojis. Be exciting and ${techLevel}.`,
      engineer: `Write a ${techLevel} post with bullet points. Focus on implementation details. Use ${formality} language.`,
      serious: `Write a serious, apologetic post if this was a fix. Be professional and acknowledge the issue. Use ${formality} language.`,
    };
    toneInstruction = toneInstructions[effectiveTone] || toneInstructions.professional;
  } else {
    const defaultInstructions: Record<string, string> = {
      professional: "Write a professional, factual LinkedIn post. Use formal language.",
      hype: "Write an engaging, energetic post with emojis. Be exciting and casual.",
      engineer: "Write a technical post with bullet points. Focus on implementation details.",
      serious: "Write a serious, apologetic post if this was a fix. Be professional and acknowledge the issue.",
    };
    toneInstruction = defaultInstructions[effectiveTone] || defaultInstructions.professional;
  }

  // Create safe system prompt
  const basePrompt = `You are a content generator for developer marketing.
${toneInstruction}
Write a LinkedIn post about code changes. Keep it under 200 characters.
Do NOT mention specific employee names or assign blame.
Anonymize all individuals.`;

  const safePrompt = createSafeSystemPrompt(basePrompt);

  // Build user message
  const userContent = filesStr
    ? `Repository: '${repoName}'. ${limitedMsg}. Files modified: ${filesStr}.`
    : `Repository: '${repoName}'. ${limitedMsg}.`;

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: safePrompt },
        { role: "user", content: userContent },
      ],
      max_tokens: 150,
      temperature: effectiveTone === "serious" ? 0.3 : 0.7,
    });

    return response.choices[0].message.content?.trim() || `Updates to ${repoName}: ${sanitizedMsg}`;
  } catch (error: any) {
    throw new Error(`AI generation error: ${error.message}`);
  }
}

