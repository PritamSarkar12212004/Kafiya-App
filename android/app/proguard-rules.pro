# Kafiya Release ProGuard / R8 Hardening Rules
-repackageclasses 'k'
-allowaccessmodification
-optimizationpasses 3

# Keep native React Native bridge & custom BrewSoundModule methods
-keep class com.suyukt.kafiya.BrewSoundModule { *; }
-keep class com.suyukt.kafiya.BrewSoundPackage { *; }

# Keep Nitro Modules & Google Sign-In
-keep class com.margelo.nitro.** { *; }

# Strip Android Log.d / Log.v / Log.i calls in release builds
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
    public static int i(...);
}
