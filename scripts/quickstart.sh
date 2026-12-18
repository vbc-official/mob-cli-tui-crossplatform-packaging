#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="100"
SKILL_SLUG="mob-cli-tui-crossplatform-packaging"
REPO_URL="https://github.com/vbc-official/mob-cli-tui-crossplatform-packaging.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Implementation Language" "Go, Rust, Node.js/Bun, or Python."
  printf '  - %s: %s\n' "CLI/TUI Interface" "Subcommands, flags, env vars, interactive prompts, or full-screen TUI."
  printf '  - %s: %s\n' "Target Platforms" "macOS (arm64/x64), Windows (x64/arm64), and Linux (x64/arm64, glibc/musl)."
  printf '  - %s: %s\n' "Distribution Channels" "Homebrew, WinGet/Scoop, npm/crates.io/PyPI, and GitHub Releases."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Cross-platform CLI/TUI with TTY detection, --json mode, NO_COLOR support, and clean exit codes."
  printf '%s\n' "2. [ ] Automated multi-OS/arch build pipeline producing binaries and SHA-256 checksums."
  printf '%s\n' "3. [ ] Generated Homebrew formula and WinGet/Scoop or language-registry package manifests."
  printf '%s\n' "4. [ ] CI integration test matrix passing on Linux, macOS, and Windows."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
