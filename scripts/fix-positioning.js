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

// Canvas size for 16:9
const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;

async function fixAllPositioning() {
  try {
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');
    console.log('🎯 Fixing positioning for all sources (16:9, centered)...\n');

    // Get all scenes
    const { scenes } = await obs.call('GetSceneList');

    let fixed = 0;
    let errors = 0;

    for (const scene of scenes) {
      const sceneName = scene.sceneName;

      try {
        // Get scene items
        const { sceneItems } = await obs.call('GetSceneItemList', {
          sceneName: sceneName
        });

        console.log(`📋 ${sceneName} (${sceneItems.length} items)`);

        for (const item of sceneItems) {
          try {
            // Get current transform
            const { sceneItemTransform } = await obs.call('GetSceneItemTransform', {
              sceneName: sceneName,
              sceneItemId: item.sceneItemId
            });

            // Set new transform with perfect centering for 16:9
            await obs.call('SetSceneItemTransform', {
              sceneName: sceneName,
              sceneItemId: item.sceneItemId,
              sceneItemTransform: {
                alignment: 0, // Center alignment
                boundsAlignment: 0,
                boundsType: 'OBS_BOUNDS_SCALE_INNER', // Scale to fit, maintain aspect ratio
                boundsWidth: CANVAS_WIDTH,
                boundsHeight: CANVAS_HEIGHT,
                positionX: CANVAS_WIDTH / 2,
                positionY: CANVAS_HEIGHT / 2,
                scaleX: 1.0,
                scaleY: 1.0,
                cropLeft: 0,
                cropRight: 0,
                cropTop: 0,
                cropBottom: 0,
                rotation: 0
              }
            });

            console.log(`   ✅ Fixed: ${item.sourceName || item.inputName || 'Unknown'}`);
            fixed++;

          } catch (error) {
            console.log(`   ⚠️  Error fixing item: ${error.message}`);
            errors++;
          }
        }

      } catch (error) {
        console.log(`   ⚠️  Error processing scene: ${error.message}`);
        errors++;
      }

      console.log('');
    }

    console.log(`\n✅ Positioning fix complete!`);
    console.log(`   Fixed: ${fixed} sources`);
    console.log(`   Errors: ${errors}`);

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🎯 Fixing all source positioning for 16:9 display...\n');
fixAllPositioning();
