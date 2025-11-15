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

async function forceUpdateAllFilePaths() {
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

    let updated = 0;

    for (const folder of songFolders) {
      const configPath = path.join(SONGS_DIR, folder, 'config.json');

      if (!fs.existsSync(configPath)) {
        continue;
      }

      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

      if (!config.sources || config.sources.length === 0) {
        continue;
      }

      console.log(`\n🔄 ${config.sceneName}`);

      for (const source of config.sources) {
        try {
          // Only process media sources with file paths
          if (!source.settings || !source.settings.file) {
            console.log(`   ⏭️  Skipping "${source.name}" (no file path)`);
            continue;
          }

          const filePath = source.settings.file;

          // Set BOTH file and local_file properties
          const updatedSettings = {
            ...source.settings,
            file: filePath,
            local_file: filePath
          };

          await obs.call('SetInputSettings', {
            inputName: source.name,
            inputSettings: updatedSettings,
            overlay: false
          });

          console.log(`   ✅ Updated "${source.name}"`);
          console.log(`      Path: ${filePath}`);
          updated++;

        } catch (error) {
          console.log(`   ❌ Error with "${source.name}": ${error.message}`);
        }
      }
    }

    console.log(`\n\n✅ Complete! Updated ${updated} sources with dual file properties`);
    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🔧 Force updating all file paths with dual properties...\n');
forceUpdateAllFilePaths();
