# Shopify Theme Workflow Guide

## ⚠️ CRITICAL: Preserving Customizer Settings & Blocks

When pushing theme changes from your local development environment to Shopify, your customizer settings (colors, layouts, block configurations, templates, etc.) can be overwritten. This guide shows you how to prevent that **permanently**.

## The Problem

When you run `shopify theme push`, it uploads ALL files including:
- `config/settings_data.json` - Theme customizer settings
- `templates/*.json` - Page templates with block configurations

If your local versions are outdated, they will **completely overwrite**:
- ❌ Your color schemes and typography settings
- ❌ Block arrangements (Dynamic Price, Bundle Offers, etc.)
- ❌ Layout settings (Equal columns, etc.)
- ❌ All customizer configurations

## The Solution

We've set up a **bulletproof workflow** that:
1. ✅ Pulls latest settings & templates from Shopify FIRST
2. ✅ Pushes your code changes while IGNORING settings & templates
3. ✅ **Guarantees your customizer work is NEVER overwritten**

## How to Use

### ⭐ Use the Helper Script (MANDATORY)

**NEVER manually run `shopify theme push` again!**

Instead, run this command from your project root:

```bash
push-theme.bat
```

This script automatically:
- ✅ Pulls latest settings and templates from Shopify
- ✅ Pushes your code changes (blocks, assets, sections, snippets)
- ✅ Preserves ALL customizer settings and block configurations
- ✅ Protects template files (product.json, etc.)

### What Gets Protected

The workflow protects these critical files:

| File | What It Contains |
|------|------------------|
| `config/settings_data.json` | Theme colors, fonts, global settings |
| `templates/*.json` | Block arrangements, layout settings, equal columns |

### What Gets Updated

The workflow ONLY updates:
- ✅ `assets/*` - JavaScript, CSS, images
- ✅ `blocks/*` - Block definitions (schema)
- ✅ `sections/*` - Section files
- ✅ `snippets/*` - Reusable code snippets
- ✅ `locales/*` - Translations

## 📋 Step-by-Step Workflow

### When Making Code Changes:

1. **Edit your files** in VS Code (JavaScript, Liquid, CSS)

2. **Run the helper script**:
   ```bash
   push-theme.bat
   ```

3. **Done!** Your code is live, settings are safe ✅

### When Making Customizer Changes:

1. **Go to Shopify Admin** → Themes → Customize
2. **Make your changes** (add blocks, change colors, etc.)
3. **Click "Save"** in the customizer
4. **BEFORE pushing any code**, your changes are automatically safe!

## ⚠️ CRITICAL RULES

### ✅ DO:
- ✅ Always use `push-theme.bat`
- ✅ Make customizer changes in Shopify Admin
- ✅ Edit code files in VS Code

### ❌ DON'T:
- ❌ **NEVER** run `shopify theme push` manually
- ❌ **NEVER** edit `settings_data.json` or `templates/*.json` locally
- ❌ **NEVER** use `--force` or remove `.shopifyignore`

## Files Protected by `.shopifyignore`

```
config/settings_data.json
templates/*
```

These files are **permanently excluded** from pushes to prevent overwrites.

## Troubleshooting

### Settings Still Getting Overwritten?

If this happens, it means you ran `shopify theme push` manually. Fix it:

1. **Pull settings immediately**:
   ```bash
   shopify theme pull --theme 148350042266 --only config/settings_data.json --only templates/*
   ```

2. **Re-configure in customizer** (add blocks, set equal columns, etc.)

3. **Save** in customizer

4. **From now on, ONLY use `push-theme.bat`**

### Need to Sync Local Files with Shopify?

If you need your local settings/templates to match what's on Shopify:

```bash
shopify theme pull --theme 148350042266 --only config/settings_data.json --only templates/*
```

### Blocks Disappeared After Push?

This means templates were overwritten. Fix it:

1. Run the pull command above
2. Go to customizer and re-add your blocks
3. Save
4. Use `push-theme.bat` going forward

---

## 🎯 Quick Reference

| Task | Command |
|------|---------|
| Push code changes | `push-theme.bat` |
| Update customizer | Use Shopify Admin |
| Sync local with Shopify | `shopify theme pull --theme 148350042266 --only config/* --only templates/*` |

**Remember: Settings live in Shopify, code lives locally. Use `push-theme.bat` to keep them separate!**

---

For more help, see the [Shopify CLI documentation](https://shopify.dev/themes/tools/cli)
