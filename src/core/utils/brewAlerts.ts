import { NativeModules, Vibration } from 'react-native';

type BrewSoundNative = {
  playWarningBeep?: () => void;
  playCompleteChime?: () => void;
};

const brewSound: BrewSoundNative | undefined = NativeModules.BrewSound;

function safeVibrate(pattern: number | number[]) {
  try {
    Vibration.vibrate(pattern);
  } catch {
    // Ignore if VIBRATE permission is missing or device lacks vibrator hardware.
  }
}

/**
 * Plays a short crisp warning beep + light haptic tap when 5 seconds remain.
 */
export function triggerFiveSecondAlert(soundEnabled = true) {
  if (soundEnabled) {
    brewSound?.playWarningBeep?.();
  }
  safeVibrate(75);
}

/**
 * Plays a distinct double-tone completion chime + double haptic pulse at 0 seconds.
 */
export function triggerTimerCompleteAlert(soundEnabled = true) {
  if (soundEnabled) {
    brewSound?.playCompleteChime?.();
  }
  safeVibrate([0, 140, 80, 200]);
}
