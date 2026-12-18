import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
