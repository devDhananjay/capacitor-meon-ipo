# Publishing Guide - Capacitor Meon IPO

This guide will help you publish the `capacitor-meon-ipo` package to npm.

## Prerequisites

1. **Node.js and npm installed**
   ```bash
   node --version  # Should be v18 or higher
   npm --version
   ```

2. **npm account**
   - Create an account at [npmjs.com](https://www.npmjs.com/signup)
   - Verify your email address

3. **Login to npm**
   ```bash
   npm login
   ```

## Pre-Publishing Checklist

- [ ] All code is tested and working
- [ ] Version number is updated in package.json
- [ ] README.md is complete
- [ ] CHANGELOG.md is updated
- [ ] No sensitive information in code

## Publishing Steps

### Step 1: Build the Package

```bash
cd ~/Desktop/capacitor-meon-ipo
npm install
npm run build
```

### Step 2: Test the Build

```bash
ls -la dist/
```

Should see:
- dist/esm/ - ESM modules
- dist/plugin.js - Browser bundle
- dist/plugin.cjs.js - CommonJS bundle

### Step 3: Check Package Contents

```bash
npm pack --dry-run
```

### Step 4: Publish to npm

```bash
npm publish
```

### Step 5: Verify Publication

```bash
npm info capacitor-meon-ipo
```

## Version Numbering

- MAJOR (1.0.0 → 2.0.0): Breaking changes
- MINOR (1.0.0 → 1.1.0): New features
- PATCH (1.0.0 → 1.0.1): Bug fixes

```bash
npm version patch  # Bug fixes
npm version minor  # New features
npm version major  # Breaking changes
npm publish
```

## Using Scoped Package

If name is taken, use scoped package:

1. Update package.json:
```json
{
  "name": "@meon/capacitor-ipo"
}
```

2. Publish:
```bash
npm publish --access public
```

## Quick Reference

```bash
npm login          # Login
npm run build      # Build package
npm pack --dry-run # Check contents
npm publish        # Publish
npm info [package] # Verify
```

For detailed instructions, see the complete guide.
