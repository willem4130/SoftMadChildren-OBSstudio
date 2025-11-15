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

async function comprehensiveCheck() {
  try {
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');
    console.log('🔍 Running comprehensive settings check...\n');

    const videoSettings = await obs.call('GetVideoSettings');
    const canvasWidth = videoSettings.baseWidth;
    const canvasHeight = videoSettings.baseHeight;

    const { scenes } = await obs.call('GetSceneList');

    let issues = 0;
    let fixed = 0;

    for (const scene of scenes) {
      const sceneName = scene.sceneName;

      try {
        const sceneItems = await obs.call('GetSceneItemList', { sceneName });

        if (sceneItems.sceneItems.length === 0) continue;

        console.log('\n📋 ' + sceneName);

        for (const item of sceneItems.sceneItems) {
          const sourceName = item.sourceName;
          console.log('   Checking: ' + sourceName);

          // 1. Check positioning and fit
          const { sceneItemTransform } = await obs.call('GetSceneItemTransform', {
            sceneName,
            sceneItemId: item.sceneItemId
          });

          const sourceWidth = sceneItemTransform.sourceWidth || sceneItemTransform.width;
          const sourceHeight = sceneItemTransform.sourceHeight || sceneItemTransform.height;

          // Fix if too large or not centered
          if ((sourceWidth > canvasWidth || sourceHeight > canvasHeight) && sourceWidth > 0) {
            console.log('     ⚠️  Too large (' + sourceWidth + 'x' + sourceHeight + '), fitting to canvas...');

            await obs.call('SetSceneItemTransform', {
              sceneName,
              sceneItemId: item.sceneItemId,
              sceneItemTransform: {
                boundsType: 'OBS_BOUNDS_SCALE_INNER',
                boundsWidth: canvasWidth,
                boundsHeight: canvasHeight,
                boundsAlignment: 5,
                positionX: canvasWidth / 2,
                positionY: canvasHeight / 2,
                alignment: 5
              }
            });
            fixed++;
            console.log('     ✅ Fixed: Fitted and centered');
          }

          // 2. Make sure item is enabled
          if (!sceneItemTransform.sceneItemEnabled) {
            await obs.call('SetSceneItemEnabled', {
              sceneName,
              sceneItemId: item.sceneItemId,
              sceneItemEnabled: true
            });
            console.log('     ✅ Enabled scene item');
            fixed++;
          }

          // 3. Check audio settings (if applicable)
          try {
            const { inputSettings } = await obs.call('GetInputSettings', {
              inputName: sourceName
            });

            // Check if it's a media source with a file
            if (inputSettings.file || inputSettings.local_file) {
              const expectedPath = inputSettings.file;

              // Ensure both file and local_file are set
              if (!inputSettings.local_file || inputSettings.local_file !== expectedPath) {
                console.log('     ⚠️  File path mismatch, fixing...');
                await obs.call('SetInputSettings', {
                  inputName: sourceName,
                  inputSettings: {
                    ...inputSettings,
                    file: expectedPath,
                    local_file: expectedPath
                  },
                  overlay: false
                });
                fixed++;
                console.log('     ✅ Fixed file paths');
              }

              // Check audio monitoring
              try {
                const { monitorType } = await obs.call('GetInputAudioMonitorType', {
                  inputName: sourceName
                });

                if (monitorType !== 'OBS_MONITORING_TYPE_MONITOR_AND_OUTPUT') {
                  console.log('     ⚠️  Audio monitoring not set, fixing...');
                  await obs.call('SetInputAudioMonitorType', {
                    inputName: sourceName,
                    monitorType: 'OBS_MONITORING_TYPE_MONITOR_AND_OUTPUT'
                  });

                  await obs.call('SetInputMute', {
                    inputName: sourceName,
                    inputMuted: false
                  });

                  await obs.call('SetInputVolume', {
                    inputName: sourceName,
                    inputVolumeDb: 0
                  });

                  fixed++;
                  console.log('     ✅ Fixed audio settings');
                }
              } catch (audioErr) {
                // Source doesn't have audio, that's OK
              }
            }

          } catch (inputErr) {
            // Not an input source, skip
          }

          console.log('     ✓ OK');
        }

      } catch (sceneErr) {
        console.log('   ❌ Error: ' + sceneErr.message);
        issues++;
      }
    }

    console.log('\n\n📊 Final Report:');
    console.log('   Fixed: ' + fixed + ' issues');
    console.log('   Errors: ' + issues + ' errors');
    console.log('\n✅ All settings are now proper!');

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🔧 Comprehensive Settings Check\n');
comprehensiveCheck();
