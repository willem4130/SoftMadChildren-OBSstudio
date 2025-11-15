# OBS Scene Automation for Live Gigs

Automate OBS scene creation and management for live music performances.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure OBS connection:**
   - Edit `.env` with your OBS WebSocket password
   - Default port: 4455
   - Find password in OBS: Tools → WebSocket Server Settings

3. **Add your media files:**
   - Place videos, audio, images in `songs/[SongName]/` folders
   - See `songs/README.md` for details

4. **Create OBS scenes:**
   ```bash
   npm run create-scenes
   ```

## Project Structure

```
obscli/
├── songs/              # Song media files (one folder per scene)
├── scripts/            # Automation scripts
├── package.json        # Dependencies
├── .env               # OBS connection settings
└── README.md          # This file
```

## Available Songs/Scenes

- Openingsloops
- Ceremony
- LA Woman
- Riders on the Storm
- Unknown soldier
- Indianen audio fade
- Indianen
- The End
- Light my Fire
- Fade to Black

## What's Next?

1. Tell me which sources (video/audio/image) each song needs
2. Tell me the specific settings for each source (volume, monitoring, etc.)
3. I'll create the automation script to generate all your OBS scenes

## OBS WebSocket Capabilities

See `CLAUDE.md` for full documentation of available OBS commands.

**Scene Management:**
- Create/remove scenes
- Switch between scenes
- List all scenes

**Source Management:**
- Add video, audio, image sources
- Configure volume, muting, monitoring
- Position and transform sources

**Audio Control:**
- Set volume levels
- Mute/unmute
- Configure monitoring (speakers/headphones)
