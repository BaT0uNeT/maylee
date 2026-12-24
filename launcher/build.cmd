@echo off
rem Compile Maylee.exe avec le compilateur C# fourni par Windows
cd /d "%~dp0"
set FX=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319
"%FX%\csc.exe" /nologo /codepage:65001 /target:winexe /out:Maylee.exe /win32icon:maylee.ico /resource:Launcher.xaml ^
  /lib:"%FX%\WPF" /r:PresentationFramework.dll /r:PresentationCore.dll /r:WindowsBase.dll /r:System.Xaml.dll /r:System.Web.Extensions.dll *.cs
if errorlevel 1 (pause & exit /b 1)
echo Maylee.exe est pret.
