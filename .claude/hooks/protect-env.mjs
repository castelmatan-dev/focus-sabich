#!/usr/bin/env node
// Secrets guard (PreToolUse): Claude never reads, searches, edits or shows .env.local.
// Built by the official hooks guide: https://code.claude.com/docs/en/hooks-guide
// Exit code 2 blocks the tool call, and the reason on stderr goes back to Claude.
import { readFileSync } from "node:fs";

// A secrets file: .env, .env.local, any .env.<name>, and shell globs such as .env*
// .env.example holds only the variable names, so it stays allowed.
const SECRET = /(^|[^\w-])\.env(?![\w-]|\.example(?![\w.-]))/i;
// git commands that only report whether the file is ignored, with nothing chained to them
const GIT_CHECK_ONLY = /^\s*git\s+(check-ignore|status)\b[^;&|<>`$()\n]*$/;

const { tool_name: tool = "", tool_input: input = {} } = JSON.parse(readFileSync(0, "utf8"));

// Shell tools are checked by their command text, file tools by the paths they point at.
const isShell = tool === "Bash" || tool === "PowerShell";
const texts = isShell
  ? [input.command]
  : [input.file_path, input.notebook_path, input.path, input.glob, tool === "Glob" && input.pattern];

const namesSecret = texts.some((text) => typeof text === "string" && SECRET.test(text));

if (namesSecret && !(isShell && GIT_CHECK_ONLY.test(input.command))) {
  console.error(
    `Blocked by the focus-sabich secrets guard: ${tool} may not read, search, edit or show .env.local. ` +
      "Use .env.example for the variable names.",
  );
  process.exit(2);
}
