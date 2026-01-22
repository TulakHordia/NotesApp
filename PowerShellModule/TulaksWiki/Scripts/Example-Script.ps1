<#
.SYNOPSIS
    Example standalone script for TulaksWiki

.DESCRIPTION
    This is an example standalone PowerShell script that demonstrates
    how to organize scripts within the TulaksWiki module structure.

.PARAMETER Name
    An example parameter

.EXAMPLE
    .\Example-Script.ps1 -Name "Tulak"
    Runs the example script with the specified name

.NOTES
    Author: Tulak
    Date: 2026-01-22

    This script is part of TulaksWiki - a personal knowledge base and tools repository.
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory=$false)]
    [string]$Name = "World"
)

Write-Host "Hello from TulaksWiki, $Name!" -ForegroundColor Green
Write-Host "This is an example standalone script." -ForegroundColor Cyan
Write-Host "`nYou can add your own scripts to the Scripts/ directory." -ForegroundColor Yellow
