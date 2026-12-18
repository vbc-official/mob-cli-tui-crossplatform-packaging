---
name: mob-cli-tui-crossplatform-packaging
description: >-
  Use when: Building a developer CLI or interactive TUI in Go (Cobra/Bubble Tea), Rust (Clap/Ratatui), or Node/TypeScript. Designs and packages cross-platform CLI and terminal UI (TUI) applications with POSIX-compliant flags, clean exit codes, and Homebrew, WinGet, and npm/cargo distribution. Produces: Cross-platform CLI/TUI with TTY detection, --json mode, NO_COLOR support, and clean exit codes. | Kích hoạt khi cần: Đóng gói Công cụ CLI và TUI Đa nền tảng cho macOS, Windows và Linux - Thiết kế và đóng gói ứng dụng CLI và terminal UI (TUI) đa nền tảng với cờ chuẩn POSIX, mã thoát rõ ràng và phân phối qua Homebrew, WinGet và npm/cargo..
---

# Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux (Đóng gói Công cụ CLI và TUI Đa nền tảng cho macOS, Windows và Linux)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-cli-tui-crossplatform-packaging`
> **VI Summary:** Thiết kế và đóng gói ứng dụng CLI và terminal UI (TUI) đa nền tảng với cờ chuẩn POSIX, mã thoát rõ ràng và phân phối qua Homebrew, WinGet và npm/cargo.

## 1. When to Use / Khi nào kích hoạt
- Building a developer CLI or interactive TUI in Go (Cobra/Bubble Tea), Rust (Clap/Ratatui), or Node/TypeScript.
- Making CLI tools behave consistently across macOS, Windows PowerShell/CMD, and Linux.
- Automating cross-compilation, checksums, Homebrew taps, and WinGet/Scoop manifests.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Separate human-readable stdout/stderr formatting from machine-readable --json output and respect NO_COLOR / TTY detection.
- Use standard exit codes (0 success, 1 general error, 2 usage/validation error) and never hang on prompts when stdin is non-TTY.
- Store config and cache in OS-standard XDG/AppData directories rather than polluting the user's home root.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Implementation Language** | Go, Rust, Node.js/Bun, or Python. |
| **CLI/TUI Interface** | Subcommands, flags, env vars, interactive prompts, or full-screen TUI. |
| **Target Platforms** | macOS (arm64/x64), Windows (x64/arm64), and Linux (x64/arm64, glibc/musl). |
| **Distribution Channels** | Homebrew, WinGet/Scoop, npm/crates.io/PyPI, and GitHub Releases. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Exit codes: 0 = success, 1 = runtime failure, 2 = invalid CLI arguments/usage.
- Respect NO_COLOR (https://no-color.org/) and TERM=dumb; write diagnostics/spinners to stderr so stdout stays pipeable.
- Always restore terminal state (disable raw mode, show cursor, exit alternate screen) in defer/finally/panic hooks.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Hardcoding forward slashes '/' or assuming $HOME exists on Windows without USERPROFILE/AppData fallbacks.
- [!] Blocking indefinitely on an interactive prompt when invoked inside a CI script without a TTY.
- [!] Leaving the user's terminal corrupted in raw mode when a TUI crashes or receives Ctrl+C.

### Verification Checklist
- [ ] Cross-platform CLI/TUI with TTY detection, --json mode, NO_COLOR support, and clean exit codes.
- [ ] Automated multi-OS/arch build pipeline producing binaries and SHA-256 checksums.
- [ ] Generated Homebrew formula and WinGet/Scoop or language-registry package manifests.
- [ ] CI integration test matrix passing on Linux, macOS, and Windows.
