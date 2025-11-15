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

async function reorderScenes() {
  try {
    // Connect to OBS
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');

    // Get folder order from directory (this is our desired order)
    const songFolders = fs.readdirSync(SONGS_DIR)
      .filter(item => {
        const itemPath = path.join(SONGS_DIR, item);
        return fs.statSync(itemPath).isDirectory();
      })
      .sort();

    // Read scene names from config files
    const desiredOrder = [];
    for (const folder of songFolders) {
      const configPath = path.join(SONGS_DIR, folder, 'config.json');
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        desiredOrder.push(config.sceneName);
      }
    }

    console.log('📋 Desired scene order from directory:\n');
    desiredOrder.forEach((name, idx) => {
      console.log(`   ${idx + 1}. ${name}`);
    });

    console.log('\n🔄 Reordering scenes in OBS...\n');

    // Get current scene list
    const { scenes: currentScenes } = await obs.call('GetSceneList');

    console.log('📊 Current OBS scene order:\n');
    currentScenes.forEach((scene, idx) => {
      console.log(`   ${idx + 1}. ${scene.sceneName}`);
    });

    // Reorder each scene to match desired order
    // OBS uses 0-based indexing, and scenes are ordered bottom-to-top
    // So we need to reverse the logic
    let reordered = 0;

    for (let i = 0; i < desiredOrder.length; i++) {
      const sceneName = desiredOrder[i];
      const desiredIndex = i;

      try {
        // Set scene to specific index position
        await obs.call('SetSceneIndex', {
          sceneName: sceneName,
          sceneIndex: desiredIndex
        });
        reordered++;
      } catch (error) {
        console.log(`   ⚠️  Could not reorder "${sceneName}": ${error.message}`);
      }
    }

    console.log(`\n✅ Reordered ${reordered} scenes in OBS`);

    // Verify new order
    const { scenes: newScenes } = await obs.call('GetSceneList');

    console.log('\n📊 New OBS scene order:\n');
    newScenes.forEach((scene, idx) => {
      console.log(`   ${idx + 1}. ${scene.sceneName}`);
    });

    await obs.disconnect();
    console.log('\n✅ Done!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🔄 Reordering OBS scenes to match directory order...\n');
reorderScenes();
