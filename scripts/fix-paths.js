#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SONGS_DIR = path.join(__dirname, '../songs');

// Fix all config.json files with incorrect path case
function fixAllPaths() {
  const songFolders = fs.readdirSync(SONGS_DIR)
    .filter(item => {
      const itemPath = path.join(SONGS_DIR, item);
      return fs.statSync(itemPath).isDirectory();
    });

  let fixed = 0;

  for (const folder of songFolders) {
    const configPath = path.join(SONGS_DIR, folder, 'config.json');

    if (!fs.existsSync(configPath)) {
      continue;
    }

    const content = fs.readFileSync(configPath, 'utf8');

    // Check if it has the incorrect path
    if (content.includes('/obscli/')) {
      console.log(`🔧 Fixing: ${folder}`);

      // Replace all instances of /obscli/ with /OBScli/
      const fixedContent = content.replace(/\/obscli\//g, '/OBScli/');

      fs.writeFileSync(configPath, fixedContent, 'utf8');
      fixed++;
    }
  }

  console.log(`\n✅ Fixed ${fixed} config files`);
}

console.log('🔍 Scanning for incorrect paths...\n');
fixAllPaths();
