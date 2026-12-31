@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if /i "%~1"=="stop" (
  if exist OpalBackdrop.exe "%~dp0OpalBackdrop.exe" stop
  exit /b
)
"%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /out:OpalBackdrop.exe Backdrop.cs
if errorlevel 1 (
  echo Check for .NET Framework 4.x or stop the running helper first.
  pause
  exit /b 1
)
start "" "%~dp0OpalBackdrop.exe"
