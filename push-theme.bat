@echo off
REM Helper script to push Shopify theme while preserving customizer settings
echo.
echo ========================================================
echo  Shopify Theme Push Helper
echo  Protects: Settings, Templates, and Block Configurations
echo ========================================================
echo.

REM Set store name
set SHOPIFY_STORE=store-test-plus.myshopify.com
set SHOPIFY_THEME=148350042266

echo Step 1: Pulling current settings and templates from Shopify...
shopify theme pull --theme %SHOPIFY_THEME% --store %SHOPIFY_STORE% --only config/settings_data.json --only templates/* 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Note: Pull step skipped (this is okay if settings are already synced)
)

echo.
echo Step 2: Pushing theme changes (excluding settings and templates)...
shopify theme push --theme %SHOPIFY_THEME% --store %SHOPIFY_STORE% --allow-live --ignore config/settings_data.json --ignore templates/*
if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================================
    echo  Push Complete! Your customizer settings are preserved.
    echo ========================================================
) else (
    echo.
    echo ========================================================
    echo  ERROR: Push failed. 
    echo  If you see permission errors, try:
    echo  1. Close all terminals and restart
    echo  2. Run this script as Administrator
    echo  3. Or manually delete: %APPDATA%\shopify-cli-theme-conf-nodejs\Config
    echo ========================================================
)

echo.
pause
