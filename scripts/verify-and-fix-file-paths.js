#!/usr/bin/env node
import OBSWebSocket from 'obs-websocket-js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const obs = new OBSWebSocket();
const SONGS_DIR = path.join(__dirname, '../songs');

async function verifyAndFixFilePaths() {
  try {
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');

    const songFolders = fs.readdirSync(SONGS_DIR)
      .filter(item => {
        const itemPath = path.join(SONGS_DIR, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .sort();

    let checked = 0;
    let fixed = 0;
    let errors = 0;

    for (const folder of songFolders) {
      const configPath = path.join(SONGS_DIR, folder, 'config.json');

      if (!fs.existsSync(configPath)) {
        continue;
      }

      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

      if (!config.sources || config.sources.length === 0) {
        continue;
      }

      console.log(`\n📋 ${config.sceneName}`);

      for (const source of config.sources) {
        try {
          checked++;

          // Get current settings from OBS
          const { inputSettings } = await obs.call('GetInputSettings', {
            inputName: source.name
          });

          const expectedFile = source.settings?.file || '';
          const currentFile = inputSettings.local_file || inputSettings.file || '';

          console.log(`   Source: "${source.name}"`);
          console.log(`   Expected: ${expectedFile}`);
          console.log(`   Current:  ${currentFile}`);

          if (currentFile !== expectedFile && expectedFile) {
            console.log(`   ⚠️  MISMATCH - Fixing...`);

            // Force update with complete settings
            await obs.call('SetInputSettings', {
              inputName: source.name,
              inputSettings: {
                local_file: expectedFile,
                ...source.settings
              },
              overlay: false  // Replace all settings
            });

            fixed++;
            console.log(`   ✅ Fixed!`);
          } else if (!currentFile && !expectedFile) {
            console.log(`   ℹ️  No file path (non-media source)`);
          } else {
            console.log(`   ✅ OK`);
          }

        } catch (error) {
          errors++;
          console.log(`   ❌ Error: ${error.message}`);
        }
      }
    }

    console.log(`\n\n📊 Summary:`);
    console.log(`   Checked: ${checked} sources`);
    console.log(`   Fixed: ${fixed} sources`);
    console.log(`   Errors: ${errors} sources`);

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🔍 Verifying and fixing file paths in OBS...\n');
verifyAndFixFilePaths();
