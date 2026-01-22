function Get-WikiInfo {
    <#
    .SYNOPSIS
        Gets information about the TulaksWiki module

    .DESCRIPTION
        Displays basic information about the TulaksWiki PowerShell module including
        version, author, and available functions.

    .EXAMPLE
        Get-WikiInfo
        Displays information about the TulaksWiki module

    .NOTES
        Author: Tulak
        Date: 2026-01-22
        Version: 1.0.0
    #>
    [CmdletBinding()]
    param()

    $Module = Get-Module TulaksWiki

    if ($null -eq $Module) {
        Write-Warning "TulaksWiki module is not loaded. Please import it first with: Import-Module TulaksWiki"
        return
    }

    $Info = [PSCustomObject]@{
        Name        = $Module.Name
        Version     = $Module.Version
        Author      = $Module.Author
        Description = $Module.Description
        Path        = $Module.ModuleBase
        Functions   = ($Module.ExportedFunctions.Keys | Sort-Object)
    }

    Write-Host "`nTulaksWiki PowerShell Module" -ForegroundColor Cyan
    Write-Host "=============================" -ForegroundColor Cyan
    Write-Host "Version:     " -NoNewline; Write-Host $Info.Version -ForegroundColor Green
    Write-Host "Author:      " -NoNewline; Write-Host $Info.Author -ForegroundColor Green
    Write-Host "Path:        " -NoNewline; Write-Host $Info.Path -ForegroundColor Green
    Write-Host "`nDescription: " -NoNewline; Write-Host $Info.Description -ForegroundColor Yellow

    if ($Info.Functions.Count -gt 0) {
        Write-Host "`nAvailable Functions:" -ForegroundColor Cyan
        foreach ($Function in $Info.Functions) {
            Write-Host "  - $Function" -ForegroundColor White
        }
    } else {
        Write-Host "`nNo public functions defined yet." -ForegroundColor Yellow
    }

    Write-Host ""
}
