# Songs Directory - Live Gig Setlist

All songs organized in **performance order** matching your setlist.

## Setlist Order (30 Songs)

### Pre-Show
- **00-Openingsloops** ✅ (configured)

### Main Set (Part 1)
- **01-Break on through** ⚠️ (needs configuration)
- **02-Love me two times** ⚠️ (needs configuration)
- **03-LA Woman** ✅ (configured)
- **04-Hello I love you** ⚠️ (needs configuration)
- **05-Moonlight drive** ⚠️ (needs configuration)
- **06-Stranaci immaculate (now LISTEN TO THIS)** ⚠️ (needs configuration)
- **07-Riders on the Storm** ✅ (configured)
- **08-People are strange** ⚠️ (needs configuration)
- **09-Waiting for the sun** ⚠️ (needs configuration)
- **10-Ghost song** ⚠️ (needs configuration)
- **11-Peace frog** ⚠️ (needs configuration)
- **12-Crystal ship** ⚠️ (needs configuration)
- **13-The unknown soldier** ✅ (configured)
- **14-Alabama song** ⚠️ (needs configuration)
- **15-Five to one** ⚠️ (needs configuration)

### Main Set (Part 2)
- **16-Soul kitchen** ⚠️ (needs configuration)
- **17-Indianen film - intermezzo** ✅ (configured)
- **18-The End** ✅ (configured)
- **19-Indianen + quote** ⚠️ (needs configuration)
- **20-Love her madly** ⚠️ (needs configuration)
- **21-Touch me** ⚠️ (needs configuration)
- **22-Roadhouse blues** ⚠️ (needs configuration)
- **23-Light my Fire** ✅ (configured)
- **24-When the music is over** ⚠️ (needs configuration)

### Special/Extras
- **25-OTHERS** ⚠️ (needs configuration)
- **26-Logo's plus andere artwork elementen in verschillende kleuren** ⚠️ (needs configuration)
- **27-Ceremony** ✅ (configured)
- **28-Indianen audio fade** ✅ (configured)
- **29-Fade to Black** ✅ (configured)

---

## Status Summary
- ✅ **9 songs configured** (have config.json with sources)
- ⚠️ **21 songs need configuration**

---

## How to Configure Each Song

1. **Add media files** to the song folder:
   - `video.mp4` / `.mov` / `.avi` - Video source
   - `audio.wav` / `.mp3` - Audio source
   - `background.jpg` / `.png` - Background image

2. **Edit config.json** or tell Claude what sources you need:
   ```json
   {
     "sceneName": "Song Name",
     "sources": [
       {
         "name": "Song Video",
         "type": "media",
         "kind": "ffmpeg_source",
         "settings": {
           "file": "path/to/video.mp4"
         },
         "audio": {
           "volume": 0,
           "muted": true,
           "monitoring": 0
         }
       }
     ]
   }
   ```

3. **Audio Monitoring Values:**
   - `0` = Monitor Off (no local playback)
   - `1` = Monitor Only (headphones only)
   - `2` = Monitor and Output (speakers + stream)

---

## Next Steps

Tell me for each song what sources you need and I'll:
1. Update the config.json files
2. Create automation scripts to build all scenes in OBS
3. Set up proper audio routing and monitoring

**Ready to configure your songs!** 🎸
