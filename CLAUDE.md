# OBS Scene Automation for Live Gigs

Automates OBS scene creation and configuration for live music performances using obs-websocket.

## Project Structure

```
obscli/
├── songs/                           # Song media files (29 scenes, setlist order)
│   ├── 00-Openingsloops/           # Pre-show: opening loops
│   ├── 00a-Ceremony/               # Pre-show: ceremony intro
│   ├── 00b-Logo's plus.../         # Pre-show: logo placeholder
│   ├── 01-Break on through/        # Main set songs (01-24)
│   ├── ...                         # Each folder contains:
│   │   ├── *.mp4/*.mov             #   - Video files
│   │   ├── *.wav/*.mp3             #   - Audio files
│   │   ├── *.png/*.jpg             #   - Image files
│   │   └── config.json             #   - Scene configuration
│   ├── 25-OTHERS/                  # Special scenes
│   └── 29-Fade to Black/           # Closing scene
├── scripts/                         # Automation scripts
│   ├── sync-to-obs.js              # Push all scenes/sources to OBS
│   ├── extract-current-config.js   # Extract current OBS config
│   ├── remove-scene.js             # Delete scene from OBS
│   ├── reorder-scenes.js           # Reorder scenes (manual needed)
│   ├── scan-media-files.js         # Scan for new media files
│   └── lib/                        # Helper utilities (future)
├── package.json                    # Node.js dependencies
├── .env                            # OBS connection settings
├── .gitignore                      # Git ignore (media files)
└── CLAUDE.md                       # This file
```

## OBS WebSocket CLI Capabilities

**Library:** obs-websocket-js (JavaScript/Node.js)
**Connection:** WebSocket to OBS Studio on localhost:4455

### Available Commands

**Scene Management:**
- `obs.call("CreateScene", { sceneName })` - Create new scene
- `obs.call("RemoveScene", { sceneName })` - Delete scene
- `obs.call("SetCurrentProgramScene", { sceneName })` - Switch to scene
- `obs.call("GetSceneList")` - List all scenes

**Source Management:**
- `obs.call("CreateInput", { sceneName, inputName, inputKind, inputSettings })` - Add source
- `obs.call("RemoveInput", { inputName })` - Remove source
- `obs.call("SetInputSettings", { inputName, inputSettings })` - Configure source

**Source Types (inputKind):**
- `ffmpeg_source` - Video/audio file
- `image_source` - Static image
- `browser_source` - Web browser
- `text_ft2_source` or `text_gdiplus` - Text overlay
- `color_source` - Color background

**Audio Control:**
- `obs.call("SetInputVolume", { inputName, inputVolumeDb })` - Set volume
- `obs.call("SetInputMute", { inputName, inputMuted })` - Mute/unmute
- `obs.call("SetInputAudioMonitorType", { inputName, monitorType })` - Set monitoring
  - `0` = Monitor Off
  - `1` = Monitor Only
  - `2` = Monitor and Output

## Organization Rules

**Song/Scene Folders:**
- One folder per song in `songs/`
- Folder name = Scene name in OBS
- Include only media files needed for that scene
- Use `config.json` for scene-specific settings

**Scripts:**
- Keep automation logic in `scripts/`
- One script per major task
- Shared utilities in `scripts/lib/`

**Configuration:**
- Store OBS connection details in `.env`
- Never commit passwords to git
- Document required env vars in README

## Code Quality - Zero Tolerance

After editing any file, run:

```bash
npm run lint      # ESLint check
npm run typecheck # TypeScript validation (if using TS)
```

Fix ALL errors/warnings before continuing.

**Test OBS connection:**
```bash
node scripts/test-connection.js
```

## Available Scripts

**Main Workflow:**
```bash
node scripts/sync-to-obs.js          # Sync all scenes/sources to OBS
node scripts/scan-media-files.js     # Find new media in song folders
node scripts/extract-current-config.js  # Extract current OBS config
```

**Scene Management:**
```bash
node scripts/remove-scene.js "Scene Name"  # Remove specific scene
node scripts/reorder-scenes.js             # Attempt scene reorder (limited)
```

**Note:** Scene reordering in OBS must be done manually by dragging scenes in the UI.

## Current Project State

- **29 scenes** configured in setlist order (00-29)
- **17 scenes** with media (videos/images/audio)
- **12 scenes** empty (ready for media)
- All video sources: Volume 1.0, monitor to MacBook speakers, no loop
- All scenes synced to OBS Studio

## Quick Start

1. Install dependencies: `npm install`
2. Configure OBS connection in `.env` (already configured)
3. Add media files to song folders in `songs/`
4. Run: `node scripts/sync-to-obs.js` to push to OBS
