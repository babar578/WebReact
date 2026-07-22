@echo off
setlocal

cd /d "%~dp0"

echo Building WebReact for Windows Server...
call npm run publish
if errorlevel 1 (
    echo Build failed.
    exit /b 1
)

echo.
echo Published to: E:\BXM Project API AND WEB\publish\Web Publish
echo Point your IIS site physical path to that folder.

endlocal
