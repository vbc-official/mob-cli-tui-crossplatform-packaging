<#
.SYNOPSIS
PowerShell runner for standalone skill repository mob-cli-tui-crossplatform-packaging.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal', 'Playbook')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/mob-cli-tui-crossplatform-packaging'
)

$ErrorActionPreference = 'Stop'
$SkillId = '100'
$SkillSlug = 'mob-cli-tui-crossplatform-packaging'
$RepoUrl = 'https://github.com/vbc-official/mob-cli-tui-crossplatform-packaging.git'

$RequiredInputs = @(
    @{ Field = 'Implementation Language'; Detail = 'Go, Rust, Node.js/Bun, or Python.' },
    @{ Field = 'CLI/TUI Interface'; Detail = 'Subcommands, flags, env vars, interactive prompts, or full-screen TUI.' },
    @{ Field = 'Target Platforms'; Detail = 'macOS (arm64/x64), Windows (x64/arm64), and Linux (x64/arm64, glibc/musl).' },
    @{ Field = 'Distribution Channels'; Detail = 'Homebrew, WinGet/Scoop, npm/crates.io/PyPI, and GitHub Releases.' }
)
$Checklist = @(
    'Cross-platform CLI/TUI with TTY detection, --json mode, NO_COLOR support, and clean exit codes.',
    'Automated multi-OS/arch build pipeline producing binaries and SHA-256 checksums.',
    'Generated Homebrew formula and WinGet/Scoop or language-registry package manifests.',
    'CI integration test matrix passing on Linux, macOS, and Windows.'
)

$WorkflowSteps = @(
    @{ Step = 'Design Ergonomic CLI Contract and TTY Handling'; Actions = @('Support --help, --version, --json, and --no-input / CI non-interactive mode across all commands.', 'Detect TTY via isatty before rendering spinners, colors, or interactive TUI alternate screens.') },
    @{ Step = 'Harden Cross-Platform Paths, Signals, and Encoding'; Actions = @('Use OS path-join primitives and XDG Base Directory / AppData conventions for config and state files.', 'Handle SIGINT/SIGTERM gracefully to restore terminal raw mode and cursor visibility on TUI exit.') },
    @{ Step = 'Set Up Cross-Compilation and Binary Matrix'; Actions = @('Build static/portable binaries for darwin-arm64, darwin-amd64, linux-amd64, linux-arm64, and windows-amd64.', 'Generate SHA-256 checksums.txt and SLSA/attestation or cosign signatures for every release artifact.') },
    @{ Step = 'Automate Package Manager Manifests'; Actions = @('Publish release archives and auto-update Homebrew Formula (GoReleaser / cargo-dist) and WinGet/Scoop manifests.', 'Configure macOS ad-hoc or Developer ID signing and Windows Authenticode if distributing outside package managers.') },
    @{ Step = 'Verify Clean-Environment Install and Execution'; Actions = @('Test piped stdin/stdout, exit codes, and missing-TTY behavior in CI across Ubuntu, macOS, and Windows runners.', 'Verify fresh install via Homebrew, WinGet, or npx/pipx in clean containers/VMs.') }
)
$Rules = @(
    'Exit codes: 0 = success, 1 = runtime failure, 2 = invalid CLI arguments/usage.',
    'Respect NO_COLOR (https://no-color.org/) and TERM=dumb; write diagnostics/spinners to stderr so stdout stays pipeable.',
    'Always restore terminal state (disable raw mode, show cursor, exit alternate screen) in defer/finally/panic hooks.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Packaging Cross-Platform CLI and TUI Tools for macOS, Windows, and Linux'
            Category = 'Mobile, Desktop & Extensions'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Playbook' {
        Write-Output "Playbook for $SkillSlug ($SkillId)"
        for ($i = 0; $i -lt $WorkflowSteps.Count; $i++) {
            Write-Output ("{0}. {1}" -f ($i + 1), $WorkflowSteps[$i].Step)
            foreach ($act in $WorkflowSteps[$i].Actions) { Write-Output "   - $act" }
        }
        Write-Output "Rules:"
        foreach ($r in $Rules) { Write-Output "  * $r" }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
