@echo off
REM Helper script to push Shopify theme while preserving customizer settings
echo.
echo ========================================================
echo  Shopify Theme Push Helper
echo  Protects: Settings, Templates, and Block Configurations
echo ========================================================
echo.
echo Step 1: Pulling current settings and templates from Shopify...
shopify theme pull --theme 148350042266 --only config/settings_data.json --only templates/*

echo.
echo Step 2: Pushing theme changes (excluding settings and templates)...
shopify theme push --theme 148350042266 --allow-live --ignore config/settings_data.json --ignore templates/*

echo.
echo ========================================================
echo  Push Complete! Your customizer settings are preserved.
echo ========================================================
echo.
pause
