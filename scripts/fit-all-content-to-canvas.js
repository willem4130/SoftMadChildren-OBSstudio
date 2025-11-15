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

async function fitAllContentToCanvas() {
  try {
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');

    // Get canvas size
    const videoSettings = await obs.call('GetVideoSettings');
    const canvasWidth = videoSettings.baseWidth;
    const canvasHeight = videoSettings.baseHeight;
    console.log(`📐 Canvas size: ${canvasWidth}x${canvasHeight}\n`);

    // Get all scenes
    const { scenes } = await obs.call('GetSceneList');

    let fixed = 0;
    let skipped = 0;

    for (const scene of scenes) {
      const sceneName = scene.sceneName;

      // Skip if not a song scene
      if (!sceneName || sceneName.includes('Scene')) {
        continue;
      }

      try {
        const sceneItems = await obs.call('GetSceneItemList', { sceneName });

        if (sceneItems.sceneItems.length === 0) {
          continue;
        }

        console.log(`\n🎬 ${sceneName}`);

        for (const item of sceneItems.sceneItems) {
          try {
            // Get current transform
            const { sceneItemTransform } = await obs.call('GetSceneItemTransform', {
              sceneName,
              sceneItemId: item.sceneItemId
            });

            const width = sceneItemTransform.sourceWidth || sceneItemTransform.width;
            const height = sceneItemTransform.sourceHeight || sceneItemTransform.height;

            console.log(`   "${item.sourceName}"`);
            console.log(`   Original: ${width}x${height}`);

            // Calculate if it needs scaling
            const needsScaling = width > canvasWidth || height > canvasHeight;

            if (needsScaling) {
              // Set transform to fit within canvas
              await obs.call('SetSceneItemTransform', {
                sceneName,
                sceneItemId: item.sceneItemId,
                sceneItemTransform: {
                  boundsType: 'OBS_BOUNDS_SCALE_INNER',
                  boundsWidth: canvasWidth,
                  boundsHeight: canvasHeight,
                  boundsAlignment: 5, // Center
                  positionX: canvasWidth / 2,
                  positionY: canvasHeight / 2,
                  alignment: 5 // Center anchor
                }
              });

              console.log(`   ✅ Fitted to canvas (centered & scaled)`);
              fixed++;
            } else {
              // Just center it
              await obs.call('SetSceneItemTransform', {
                sceneName,
                sceneItemId: item.sceneItemId,
                sceneItemTransform: {
                  positionX: (canvasWidth - width * sceneItemTransform.scaleX) / 2,
                  positionY: (canvasHeight - height * sceneItemTransform.scaleY) / 2,
                  alignment: 5
                }
              });

              console.log(`   ✅ Centered (no scaling needed)`);
              skipped++;
            }

          } catch (itemError) {
            console.log(`   ⚠️  Error: ${itemError.message}`);
          }
        }

      } catch (sceneError) {
        console.log(`   ⚠️  Error processing scene: ${sceneError.message}`);
      }
    }

    console.log(`\n\n📊 Summary:`);
    console.log(`   Fitted & scaled: ${fixed} items`);
    console.log(`   Centered only: ${skipped} items`);

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🔧 Fitting all content to canvas...\n');
fitAllContentToCanvas();
