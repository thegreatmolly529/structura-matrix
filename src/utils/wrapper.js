#!/usr/bin/env node

/**
 * Wrapper script to load .env file before running electron-builder
 */

const path = require('path');
const { execSync, spawn } = require('child_process');

// Store SKIP_NOTARIZE before loading .env (which might override it)
try {
  const cwd = path.join(__dirname, '..');
  for (const command of [
    'node build/normalize-extra-resources.js',
    'node build/validate-extra-resources.js',
  ]) {
    execSync(command, {
      cwd,
      stdio: 'inherit',
    });
  }
} catch {
  process.exit(1);
}

// Load environment variables from .env file
const skipNotarize = process.env.SKIP_NOTARIZE;

// Normalize then validate extraResources before building. Mac build scripts
// go through this wrapper directly, so hoisted workspace deps must be linked
// into packages/electron/node_modules here before validation runs.
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Restore SKIP_NOTARIZE if it was set before dotenv
if (skipNotarize) {
  process.env.SKIP_NOTARIZE = skipNotarize;
}

// Get command line arguments (everything after the script name)
const args = process.argv.slice(2);

// Run electron-builder with the loaded environment
const electronBuilder = spawn('npx', ['electron-builder', ...args], {
  stdio: 'inherit',
  env: process.env,
  shell: false
});

electronBuilder.on('close', (code) => {
  process.exit(code);
});
