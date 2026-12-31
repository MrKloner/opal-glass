$ErrorActionPreference='Stop'
$fx="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
$winmd=Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\UnionMetadata\10.*\Windows.winmd" | Sort-Object FullName -Descending | Select-Object -First 1
if(!$winmd){throw 'Windows SDK required'}
& "$fx\csc.exe" /nologo /target:exe /optimize+ "/out:$PSScriptRoot\OpalMedia.exe" "/r:$($winmd.FullName)" "/r:$fx\System.Runtime.dll" "/r:$fx\System.Runtime.WindowsRuntime.dll" "/r:$fx\System.Runtime.InteropServices.WindowsRuntime.dll" /r:System.Drawing.dll /r:System.Web.Extensions.dll "$PSScriptRoot\OpalMedia.cs"
if($LASTEXITCODE){throw 'Media helper build failed'}
