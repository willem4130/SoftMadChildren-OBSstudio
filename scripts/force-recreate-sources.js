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

async function forceRecreateAllSources() {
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

    let recreated = 0;

    for (const folder of songFolders) {
      const configPath = path.join(SONGS_DIR, folder, 'config.json');

      if (!fs.existsSync(configPath)) {
        continue;
      }

      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

      if (!config.sources || config.sources.length === 0) {
        continue;
      }

      console.log(`\n🔄 Processing: ${config.sceneName}`);

      for (const source of config.sources) {
        try {
          // Try to delete existing source first
          try {
            await obs.call('RemoveInput', { inputName: source.name });
            console.log(`   🗑️  Deleted old source: "${source.name}"`);
          } catch (error) {
            // Source doesn't exist, that's fine
          }

          // Wait a moment for OBS to process the deletion
          await new Promise(resolve => setTimeout(resolve, 100));

          // Create fresh source
          console.log(`   ✨ Creating source: "${source.name}"`);
          console.log(`      File: ${source.settings?.file || 'N/A'}`);

          const createParams = {
            sceneName: config.sceneName,
            inputName: source.name,
            inputKind: source.kind,
            inputSettings: source.settings || {},
            sceneItemEnabled: source.visible !== false
          };

          await obs.call('CreateInput', createParams);

          // Set audio properties
          if (source.audio) {
            if (source.audio.volume !== undefined) {
              const volumeDb = source.audio.volume === 0 ? -100 : 20 * Math.log10(source.audio.volume);
              await obs.call('SetInputVolume', {
                inputName: source.name,
                inputVolumeDb: volumeDb
              });
            }

            if (source.audio.muted !== undefined) {
              await obs.call('SetInputMute', {
                inputName: source.name,
                inputMuted: source.audio.muted
              });
            }

            if (source.audio.monitoring !== undefined) {
              const monitorTypes = {
                0: 'OBS_MONITORING_TYPE_NONE',
                1: 'OBS_MONITORING_TYPE_MONITOR_ONLY',
                2: 'OBS_MONITORING_TYPE_MONITOR_AND_OUTPUT'
              };
              await obs.call('SetInputAudioMonitorType', {
                inputName: source.name,
                monitorType: monitorTypes[source.audio.monitoring]
              });
            }
          }

          console.log(`   ✅ Created successfully`);
          recreated++;

        } catch (error) {
          console.log(`   ❌ Error: ${error.message}`);
        }
      }
    }

    console.log(`\n\n✅ Force recreation complete!`);
    console.log(`   Recreated: ${recreated} sources`);

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🔄 Force recreating all sources in OBS...\n');
forceRecreateAllSources();
