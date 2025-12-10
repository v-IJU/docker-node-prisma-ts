import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Helper to run shell commands with output
const run = (command: string) => {
  console.log(`\n🔹 Running: ${command}`);
  // stdio: 'inherit' lets you see the logs in real-time
  execSync(command, { stdio: 'inherit', shell: true });
};

// Paths
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const clientDir = path.join(rootDir, 'client');

// 1. Clean old builds
console.log('🧹 Cleaning old build artifacts...');
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}

// 2. Build Client (Frontend)
console.log('🏗️  Building Client (Vite)...');
// Ensure client dependencies are installed first (in case we run this locally outside Docker)
if (!fs.existsSync(path.join(clientDir, 'node_modules'))) {
  run('npm install --prefix client');
}
run('npm run build --prefix client');

// 3. Build Server (Backend)
console.log('🏗️  Building Server (TypeScript)...');
// Compiles src/ -> dist/
run('npx tsc');

console.log('✅ Build Complete! Ready for Production.');
