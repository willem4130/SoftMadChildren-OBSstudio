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

async function syncAllScenes() {
  try {
    // Connect to OBS
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');

    // Get existing scenes
    const { scenes: existingScenes } = await obs.call('GetSceneList');
    const existingSceneNames = existingScenes.map(s => s.sceneName);

    // Read all song folders
    const songFolders = fs.readdirSync(SONGS_DIR)
      .filter(item => {
        const itemPath = path.join(SONGS_DIR, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .sort();

    console.log(`📁 Found ${songFolders.length} song folders\n`);

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const folder of songFolders) {
      const configPath = path.join(SONGS_DIR, folder, 'config.json');

      if (!fs.existsSync(configPath)) {
        console.log(`⚠️  No config.json in ${folder}, skipping`);
        skipped++;
        continue;
      }

      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

      const sceneExists = existingSceneNames.includes(config.sceneName);

      if (!sceneExists) {
        // Create scene
        await obs.call('CreateScene', { sceneName: config.sceneName });
        console.log(`✨ Created scene: ${config.sceneName}`);
        created++;
      } else {
        console.log(`📋 Scene exists: ${config.sceneName}`);
      }

      // Add sources to scene (if any)
      if (!config.sources || config.sources.length === 0) {
        console.log(`   📝 Empty scene (no sources yet)`);
        continue;
      }

      for (const source of config.sources) {
        try {
          await createOrUpdateSource(config.sceneName, source);
          updated++;
        } catch (error) {
          console.log(`   ⚠️  Error adding source "${source.name}": ${error.message}`);
        }
      }

      console.log('');
    }

    console.log('\n✅ Sync complete!');
    console.log(`   Created: ${created} scenes`);
    console.log(`   Updated: ${updated} sources`);
    console.log(`   Skipped: ${skipped} folders`);

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

async function createOrUpdateSource(sceneName, source) {
  try {
    // Try to get existing input
    try {
      await obs.call('GetInputSettings', { inputName: source.name });
      console.log(`   ⚙️  Source exists: "${source.name}", updating settings`);

      // Update settings
      if (source.settings) {
        await obs.call('SetInputSettings', {
          inputName: source.name,
          inputSettings: source.settings
        });
      }

      // Update audio settings
      if (source.audio) {
        if (source.audio.volume !== undefined) {
          await obs.call('SetInputVolume', {
            inputName: source.name,
            inputVolumeDb: volumeToDb(source.audio.volume)
          });
        }

        if (source.audio.muted !== undefined) {
          await obs.call('SetInputMute', {
            inputName: source.name,
            inputMuted: source.audio.muted
          });
        }

        if (source.audio.monitoring !== undefined) {
          await obs.call('SetInputAudioMonitorType', {
            inputName: source.name,
            monitorType: getMonitorType(source.audio.monitoring)
          });
        }
      }

    } catch (error) {
      // Source doesn't exist, create it
      console.log(`   ✨ Creating source: "${source.name}"`);

      const createParams = {
        sceneName: sceneName,
        inputName: source.name,
        inputKind: source.kind,
        inputSettings: source.settings || {},
        sceneItemEnabled: source.visible !== false
      };

      await obs.call('CreateInput', createParams);

      // Set audio properties after creation
      if (source.audio) {
        if (source.audio.volume !== undefined) {
          await obs.call('SetInputVolume', {
            inputName: source.name,
            inputVolumeDb: volumeToDb(source.audio.volume)
          });
        }

        if (source.audio.muted !== undefined) {
          await obs.call('SetInputMute', {
            inputName: source.name,
            inputMuted: source.audio.muted
          });
        }

        if (source.audio.monitoring !== undefined) {
          await obs.call('SetInputAudioMonitorType', {
            inputName: source.name,
            monitorType: getMonitorType(source.audio.monitoring)
          });
        }
      }
    }

  } catch (error) {
    throw new Error(`Failed to create/update source: ${error.message}`);
  }
}

function volumeToDb(linear) {
  if (linear === 0) return -100; // Muted
  return 20 * Math.log10(linear);
}

function getMonitorType(type) {
  const types = {
    0: 'OBS_MONITORING_TYPE_NONE',
    1: 'OBS_MONITORING_TYPE_MONITOR_ONLY',
    2: 'OBS_MONITORING_TYPE_MONITOR_AND_OUTPUT'
  };
  return types[type] || types[0];
}

// Run the sync
console.log('🔄 Syncing scenes to OBS...\n');
syncAllScenes();
