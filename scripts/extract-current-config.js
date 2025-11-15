#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OBS_CONFIG_PATH = path.join(
  process.env.HOME,
  'Library/Application Support/obs-studio/basic/scenes/LiveGigs.json'
);

const SONGS_DIR = path.join(__dirname, '../songs');

// Read OBS config
const obsConfig = JSON.parse(fs.readFileSync(OBS_CONFIG_PATH, 'utf8'));

// Map of source UUIDs to source details
const sourceMap = {};
obsConfig.sources.forEach(source => {
  sourceMap[source.uuid] = source;
});

// Get all scenes
const scenes = obsConfig.sources.filter(s => s.id === 'scene');

console.log(`Found ${scenes.length} scenes in OBS\n`);

scenes.forEach(scene => {
  const sceneName = scene.name;
  const songDir = path.join(SONGS_DIR, sceneName);

  if (!fs.existsSync(songDir)) {
    console.log(`⚠️  Skipping "${sceneName}" - folder doesn't exist`);
    return;
  }

  const items = scene.settings.items || [];
  const sources = [];

  items.forEach(item => {
    const sourceUuid = item.source_uuid;
    const source = sourceMap[sourceUuid];

    if (!source) return;

    const sourceConfig = {
      name: source.name,
      type: getSourceType(source.id),
      kind: source.id,
      visible: item.visible,
      settings: {}
    };

    // Add audio settings if applicable
    if (source.volume !== undefined) {
      sourceConfig.audio = {
        volume: source.volume,
        muted: source.muted,
        monitoring: source.monitoring_type
      };
    }

    // Add file path if it's a media source
    if (source.settings?.local_file) {
      sourceConfig.settings.file = source.settings.local_file;
      sourceConfig.settings.hw_decode = source.settings.hw_decode;
      sourceConfig.settings.close_when_inactive = source.settings.close_when_inactive;
    }

    // Add other relevant settings
    if (source.settings?.file) {
      sourceConfig.settings.file = source.settings.file;
    }

    sources.push(sourceConfig);
  });

  // Create config.json
  const config = {
    sceneName: sceneName,
    sources: sources,
    metadata: {
      extractedFrom: 'OBS LiveGigs.json',
      extractedAt: new Date().toISOString()
    }
  };

  const configPath = path.join(songDir, 'config.json');
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

  console.log(`✅ ${sceneName}`);
  console.log(`   Sources: ${sources.length}`);
  sources.forEach(s => {
    const audioInfo = s.audio ? ` | Vol: ${s.audio.volume} | Muted: ${s.audio.muted} | Mon: ${s.audio.monitoring}` : '';
    console.log(`   - ${s.name} (${s.type})${audioInfo}`);
  });
  console.log('');
});

function getSourceType(sourceId) {
  const typeMap = {
    'ffmpeg_source': 'media',
    'image_source': 'image',
    'browser_source': 'browser',
    'text_ft2_source': 'text',
    'text_gdiplus': 'text',
    'color_source': 'color',
    'scene': 'scene'
  };
  return typeMap[sourceId] || sourceId;
}

console.log('\n✨ Config extraction complete!\n');
