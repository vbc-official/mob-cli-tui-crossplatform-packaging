#!/usr/bin/env python3
"""Python runner and input validator for mob-cli-tui-crossplatform-packaging."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
