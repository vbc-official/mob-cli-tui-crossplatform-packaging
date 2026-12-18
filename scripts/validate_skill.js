#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "100",
  "slug": "mob-cli-tui-crossplatform-packaging",
  "title": "Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux",
  "description": "Designs and packages cross-platform CLI and terminal UI (TUI) applications with POSIX-compliant flags, clean exit codes, and Homebrew, WinGet, and npm/cargo distribution.",
  "category": "Mobile, Desktop & Extensions",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Implementation Language",
      "detail": "Go, Rust, Node.js/Bun, or Python."
    },
    {
      "field": "CLI/TUI Interface",
      "detail": "Subcommands, flags, env vars, interactive prompts, or full-screen TUI."
    },
    {
      "field": "Target Platforms",
      "detail": "macOS (arm64/x64), Windows (x64/arm64), and Linux (x64/arm64, glibc/musl)."
    },
    {
      "field": "Distribution Channels",
      "detail": "Homebrew, WinGet/Scoop, npm/crates.io/PyPI, and GitHub Releases."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Design Ergonomic CLI Contract and TTY Handling",
      "actions": [
        "Support --help, --version, --json, and --no-input / CI non-interactive mode across all commands.",
        "Detect TTY via isatty before rendering spinners, colors, or interactive TUI alternate screens."
      ]
    },
    {
      "stepTitle": "Harden Cross-Platform Paths, Signals, and Encoding",
      "actions": [
        "Use OS path-join primitives and XDG Base Directory / AppData conventions for config and state files.",
        "Handle SIGINT/SIGTERM gracefully to restore terminal raw mode and cursor visibility on TUI exit."
      ]
    },
    {
      "stepTitle": "Set Up Cross-Compilation and Binary Matrix",
      "actions": [
        "Build static/portable binaries for darwin-arm64, darwin-amd64, linux-amd64, linux-arm64, and windows-amd64.",
        "Generate SHA-256 checksums.txt and SLSA/attestation or cosign signatures for every release artifact."
      ]
    },
    {
      "stepTitle": "Automate Package Manager Manifests",
      "actions": [
        "Publish release archives and auto-update Homebrew Formula (GoReleaser / cargo-dist) and WinGet/Scoop manifests.",
        "Configure macOS ad-hoc or Developer ID signing and Windows Authenticode if distributing outside package managers."
      ]
    },
    {
      "stepTitle": "Verify Clean-Environment Install and Execution",
      "actions": [
        "Test piped stdin/stdout, exit codes, and missing-TTY behavior in CI across Ubuntu, macOS, and Windows runners.",
        "Verify fresh install via Homebrew, WinGet, or npx/pipx in clean containers/VMs."
      ]
    }
  ],
  "rules": [
    "Exit codes: 0 = success, 1 = runtime failure, 2 = invalid CLI arguments/usage.",
    "Respect NO_COLOR (https://no-color.org/) and TERM=dumb; write diagnostics/spinners to stderr so stdout stays pipeable.",
    "Always restore terminal state (disable raw mode, show cursor, exit alternate screen) in defer/finally/panic hooks."
  ],
  "pitfalls": [
    "Hardcoding forward slashes '/' or assuming $HOME exists on Windows without USERPROFILE/AppData fallbacks.",
    "Blocking indefinitely on an interactive prompt when invoked inside a CI script without a TTY.",
    "Leaving the user's terminal corrupted in raw mode when a TUI crashes or receives Ctrl+C."
  ],
  "checklist": [
    "Cross-platform CLI/TUI with TTY detection, --json mode, NO_COLOR support, and clean exit codes.",
    "Automated multi-OS/arch build pipeline producing binaries and SHA-256 checksums.",
    "Generated Homebrew formula and WinGet/Scoop or language-registry package manifests.",
    "CI integration test matrix passing on Linux, macOS, and Windows."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
