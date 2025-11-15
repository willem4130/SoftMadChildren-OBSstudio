#!/usr/bin/env node
import OBSWebSocket from 'obs-websocket-js';
import dotenv from 'dotenv';

dotenv.config();

const obs = new OBSWebSocket();

async function removeScene(sceneName) {
  try {
    // Connect to OBS
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS');

    // Check if scene exists
    const { scenes } = await obs.call('GetSceneList');
    const sceneExists = scenes.some(s => s.sceneName === sceneName);

    if (!sceneExists) {
      console.log(`⚠️  Scene "${sceneName}" does not exist in OBS`);
      await obs.disconnect();
      return;
    }

    // Remove the scene
    await obs.call('RemoveScene', { sceneName });
    console.log(`✅ Removed scene: "${sceneName}"`);

    await obs.disconnect();
    console.log('✅ Disconnected from OBS');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Get scene name from command line or use default
const sceneName = process.argv[2] || 'Indianen audio fade';

console.log(`🗑️  Removing scene: "${sceneName}"`);
removeScene(sceneName);
