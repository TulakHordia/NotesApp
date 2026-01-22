# TulaksWiki PowerShell Module

A collection of PowerShell utilities, tools, and scripts for personal use within Tulaks Wiki.

## Installation

### Option 1: Install from Local Path

```powershell
# Import the module
Import-Module "C:\Path\To\TulaksWiki\PowerShellModule\TulaksWiki"

# Or add to your PowerShell profile for automatic loading
Add-Content $PROFILE "`nImport-Module 'C:\Path\To\TulaksWiki\PowerShellModule\TulaksWiki'"
```

### Option 2: Install to PowerShell Modules Directory

```powershell
# Copy the module to your user modules directory
$ModulePath = "$env:USERPROFILE\Documents\PowerShell\Modules\TulaksWiki"
Copy-Item -Path ".\PowerShellModule\TulaksWiki" -Destination $ModulePath -Recurse

# Import the module
Import-Module TulaksWiki
```

## Structure

```
TulaksWiki/
├── TulaksWiki.psd1      # Module manifest
├── TulaksWiki.psm1      # Module loader
├── Public/              # Public functions (exported)
├── Private/             # Private helper functions (not exported)
├── Scripts/             # Standalone scripts
└── Docs/                # Documentation for functions
```

## Usage

### Available Functions

List all available functions:

```powershell
Get-Command -Module TulaksWiki
```

Get help for a specific function:

```powershell
Get-Help <FunctionName> -Full
```

## Adding New Functions

1. Create a new `.ps1` file in the `Public/` directory for exported functions
2. Create a new `.ps1` file in the `Private/` directory for helper functions
3. Functions in `Public/` will be automatically exported when the module loads
4. Document your functions using PowerShell comment-based help

### Example Function Template

```powershell
function Get-Example {
    <#
    .SYNOPSIS
        Brief description

    .DESCRIPTION
        Detailed description

    .PARAMETER Name
        Parameter description

    .EXAMPLE
        Get-Example -Name "test"
        Description of example

    .NOTES
        Author: Tulak
        Date: 2026-01-22
    #>
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)]
        [string]$Name
    )

    # Function logic here
}
```

## Scripts Directory

The `Scripts/` directory contains standalone PowerShell scripts that don't need to be part of the module but are useful utilities.

## Contributing

This is a personal module for Tulaks Wiki. Add new functions and scripts as needed to support your workflow.

## Version History

- **1.0.0** (2026-01-22): Initial module creation
