# Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux (Đóng gói Công cụ CLI và TUI Đa nền tảng cho macOS, Windows và Linux)

> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-cli-tui-crossplatform-packaging` | **License:** MIT

- **EN:** Designs and packages cross-platform CLI and terminal UI (TUI) applications with POSIX-compliant flags, clean exit codes, and Homebrew, WinGet, and npm/cargo distribution.
- **VI:** **Đóng gói Công cụ CLI và TUI Đa nền tảng cho macOS, Windows và Linux** - Thiết kế và đóng gói ứng dụng CLI và terminal UI (TUI) đa nền tảng với cờ chuẩn POSIX, mã thoát rõ ràng và phân phối qua Homebrew, WinGet và npm/cargo.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux** (**Đóng gói Công cụ CLI và TUI Đa nền tảng cho macOS, Windows và Linux**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Building a developer CLI or interactive TUI in Go (Cobra/Bubble Tea), Rust (Clap/Ratatui), or Node/TypeScript.
- Making CLI tools behave consistently across macOS, Windows PowerShell/CMD, and Linux.
- Automating cross-compilation, checksums, Homebrew taps, and WinGet/Scoop manifests.

**Sample Prompts (EN / VI):**
- *"Use `mob-cli-tui-crossplatform-packaging` to execute Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux for my current project."*
- *"Áp dụng skill `mob-cli-tui-crossplatform-packaging` (Đóng gói Công cụ CLI và TUI Đa nền tảng cho macOS, Windows và Linux) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Separate human-readable stdout/stderr formatting from machine-readable --json output and respect NO_COLOR / TTY detection.
- Use standard exit codes (0 success, 1 general error, 2 usage/validation error) and never hang on prompts when stdin is non-TTY.
- Store config and cache in OS-standard XDG/AppData directories rather than polluting the user's home root.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Implementation Language** | Go, Rust, Node.js/Bun, or Python. |
| **CLI/TUI Interface** | Subcommands, flags, env vars, interactive prompts, or full-screen TUI. |
| **Target Platforms** | macOS (arm64/x64), Windows (x64/arm64), and Linux (x64/arm64, glibc/musl). |
| **Distribution Channels** | Homebrew, WinGet/Scoop, npm/crates.io/PyPI, and GitHub Releases. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Implementation Language": "<Go, Rust, Node.js/Bun, or Python.>",
  "CLI/TUI Interface": "<Subcommands, flags, env vars, interactive prompt>",
  "Target Platforms": "<macOS (arm64/x64), Windows (x64/arm64), and Linu>",
  "Distribution Channels": "<Homebrew, WinGet/Scoop, npm/crates.io/PyPI, and >"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Design Ergonomic CLI Contract and TTY Handling
  - Support --help, --version, --json, and --no-input / CI non-interactive mode across all commands.
  - Detect TTY via isatty before rendering spinners, colors, or interactive TUI alternate screens.

### Step 2: Harden Cross-Platform Paths, Signals, and Encoding
  - Use OS path-join primitives and XDG Base Directory / AppData conventions for config and state files.
  - Handle SIGINT/SIGTERM gracefully to restore terminal raw mode and cursor visibility on TUI exit.

### Step 3: Set Up Cross-Compilation and Binary Matrix
  - Build static/portable binaries for darwin-arm64, darwin-amd64, linux-amd64, linux-arm64, and windows-amd64.
  - Generate SHA-256 checksums.txt and SLSA/attestation or cosign signatures for every release artifact.

### Step 4: Automate Package Manager Manifests
  - Publish release archives and auto-update Homebrew Formula (GoReleaser / cargo-dist) and WinGet/Scoop manifests.
  - Configure macOS ad-hoc or Developer ID signing and Windows Authenticode if distributing outside package managers.

### Step 5: Verify Clean-Environment Install and Execution
  - Test piped stdin/stdout, exit codes, and missing-TTY behavior in CI across Ubuntu, macOS, and Windows runners.
  - Verify fresh install via Homebrew, WinGet, or npx/pipx in clean containers/VMs.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Exit codes: 0 = success, 1 = runtime failure, 2 = invalid CLI arguments/usage.
- Respect NO_COLOR (https://no-color.org/) and TERM=dumb; write diagnostics/spinners to stderr so stdout stays pipeable.
- Always restore terminal state (disable raw mode, show cursor, exit alternate screen) in defer/finally/panic hooks.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Hardcoding forward slashes '/' or assuming $HOME exists on Windows without USERPROFILE/AppData fallbacks.
- [!] Blocking indefinitely on an interactive prompt when invoked inside a CI script without a TTY.
- [!] Leaving the user's terminal corrupted in raw mode when a TUI crashes or receives Ctrl+C.

### Verification Checklist
- [ ] Cross-platform CLI/TUI with TTY detection, --json mode, NO_COLOR support, and clean exit codes.
- [ ] Automated multi-OS/arch build pipeline producing binaries and SHA-256 checksums.
- [ ] Generated Homebrew formula and WinGet/Scoop or language-registry package manifests.
- [ ] CI integration test matrix passing on Linux, macOS, and Windows.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/mob-cli-tui-crossplatform-packaging.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\mob-cli-tui-crossplatform-packaging` (Windows) or `~/.gemini/config/plugins/mob-cli-tui-crossplatform-packaging` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/mob-cli-tui-crossplatform-packaging/` into `.agents/skills/mob-cli-tui-crossplatform-packaging` or `.claude/skills/mob-cli-tui-crossplatform-packaging`.

### Repository Layout / Cấu trúc tệp
```text
mob-cli-tui-crossplatform-packaging/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/mob-cli-tui-crossplatform-packaging/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
