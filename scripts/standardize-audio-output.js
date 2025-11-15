#!/usr/bin/env node
import OBSWebSocket from 'obs-websocket-js';
import dotenv from 'dotenv';

dotenv.config();

const obs = new OBSWebSocket();

async function standardizeAudioOutput() {
  try {
    await obs.connect(
      process.env.OBS_WEBSOCKET_URL || 'ws://localhost:4455',
      process.env.OBS_WEBSOCKET_PASSWORD
    );

    console.log('✅ Connected to OBS\n');

    // Get all inputs
    const { inputs } = await obs.call('GetInputList');

    let updated = 0;
    let skipped = 0;

    console.log('🔊 Standardizing audio output for all sources...\n');

    for (const input of inputs) {
      try {
        // Skip system audio inputs
        if (input.inputName.includes('Desktop Audio') ||
            input.inputName.includes('Mic/Aux')) {
          console.log(`⏭️  Skipping system input: ${input.inputName}`);
          skipped++;
          continue;
        }

        // Try to set monitor type (will fail for non-audio sources, that's OK)
        try {
          await obs.call('SetInputAudioMonitorType', {
            inputName: input.inputName,
            monitorType: 'OBS_MONITORING_TYPE_MONITOR_AND_OUTPUT'
          });

          // Unmute the source
          await obs.call('SetInputMute', {
            inputName: input.inputName,
            inputMuted: false
          });

          // Set volume to 0 dB (unity gain)
          await obs.call('SetInputVolume', {
            inputName: input.inputName,
            inputVolumeDb: 0
          });

          console.log(`✅ ${input.inputName}`);
          console.log(`   Monitor: MONITOR_AND_OUTPUT, Volume: 0 dB, Unmuted`);
          updated++;

        } catch (audioError) {
          if (audioError.message.includes('does not support audio')) {
            console.log(`⏭️  ${input.inputName} (no audio)`);
            skipped++;
          } else {
            throw audioError;
          }
        }

      } catch (error) {
        console.log(`❌ Error with ${input.inputName}: ${error.message}`);
      }
    }

    console.log(`\n\n📊 Summary:`);
    console.log(`   Updated: ${updated} sources`);
    console.log(`   Skipped: ${skipped} sources (no audio or system input)`);
    console.log(`\n✅ All audio sources now output through the same device!`);

    await obs.disconnect();

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

console.log('🎵 Standardizing audio output...\n');
standardizeAudioOutput();
