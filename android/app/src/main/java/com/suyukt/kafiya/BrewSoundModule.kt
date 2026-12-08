package com.suyukt.kafiya

import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Handler
import android.os.Looper
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.uimanager.ViewManager

/**
 * Lightweight native sound module for Kafiya Brew Timer alerts.
 * - playWarningBeep: short crisp pip at 5 seconds remaining
 * - playCompleteChime: distinct double-tone confirmation chime at 0 seconds
 */
class BrewSoundModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val mainHandler = Handler(Looper.getMainLooper())

  override fun getName(): String = "BrewSound"

  private fun playTone(toneType: Int, durationMs: Int, volume: Int) {
    try {
      val tg = ToneGenerator(AudioManager.STREAM_MUSIC, volume)
      tg.startTone(toneType, durationMs)
      mainHandler.postDelayed({
        try {
          tg.release()
        } catch (_: Exception) {}
      }, (durationMs + 150).toLong())
    } catch (_: Exception) {}
  }

  @ReactMethod
  fun playWarningBeep() {
    playTone(ToneGenerator.TONE_PROP_BEEP, 180, 85)
  }

  @ReactMethod
  fun playCompleteChime() {
    playTone(ToneGenerator.TONE_PROP_ACK, 380, 95)
  }
}

class BrewSoundPackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(BrewSoundModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}
