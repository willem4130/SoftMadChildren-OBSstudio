#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SONGS_DIR = path.join(__dirname, '../songs');

const mediaExtensions = ['.mp4', '.mov', '.avi', '.wav', '.mp3', '.m4a', '.jpg', '.jpeg', '.png', '.gif'];

function getMediaFiles(dir) {
  const files = fs.readdirSync(dir);
  return files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return mediaExtensions.includes(ext);
  }).map(file => ({
    name: file,
    path: path.join(dir, file),
    type: getFileType(file)
  }));
}

function getFileType(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (['.mp4', '.mov', '.avi'].includes(ext)) return 'video';
  if (['.wav', '.mp3', '.m4a'].includes(ext)) return 'audio';
  if (['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) return 'image';
  return 'unknown';
}

console.log('📊 Scanning for media files in all song folders...\n');

const songFolders = fs.readdirSync(SONGS_DIR)
  .filter(item => {
    const itemPath = path.join(SONGS_DIR, item);
    return fs.statSync(itemPath).isDirectory();
  })
  .sort();

const songsWithMedia = [];

songFolders.forEach(folder => {
  const folderPath = path.join(SONGS_DIR, folder);
  const mediaFiles = getMediaFiles(folderPath);

  if (mediaFiles.length > 0) {
    const sceneName = folder.replace(/^\d+a?-/, ''); // Remove number prefix
    songsWithMedia.push({
      folder,
      sceneName,
      mediaFiles
    });

    console.log(`📁 ${folder}`);
    mediaFiles.forEach(file => {
      console.log(`   ${file.type === 'video' ? '🎥' : file.type === 'audio' ? '🎵' : '🖼️'} ${file.name}`);
    });
    console.log('');
  }
});

console.log(`\n✅ Found ${songsWithMedia.length} scenes with media files\n`);

// Write summary to JSON for processing
const summary = {
  totalScenes: songFolders.length,
  scenesWithMedia: songsWithMedia.length,
  scenes: songsWithMedia
};

fs.writeFileSync(
  path.join(__dirname, '../songs/_media_scan.json'),
  JSON.stringify(summary, null, 2)
);

console.log('📝 Summary saved to: songs/_media_scan.json\n');
