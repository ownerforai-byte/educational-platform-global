# ── Security & Anti-Tampering ────────────────────────────────────────────
# Standard obfuscation enabled by default with R8

# Keep Play Integrity checks (not for reflection, but for execution)
-keep class com.google.android.play.core.integrity.** { *; }

# Remove logging in release (security hardening)
-assumenosideeffects class timber.log.Timber {
    public static void d(...);
    public static void v(...);
}
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
}

# Prevent reflection-based attacks on sensitive classes
-keep class com.ravikisan.platform.compose.core.security.** { *; }

# ── kotlinx.serialization ─────────────────────────────────────────────────
# Serializers are looked up reflectively from the companion; keep names.
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
-keepclassmembers class kotlinx.serialization.json.** { *** Companion; }
-keepclasseswithmembers class com.ravikisan.platform.compose.core.contract.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class com.ravikisan.platform.compose.core.contract.**$$serializer { *; }

# ── Retrofit ──────────────────────────────────────────────────────────────
-keepattributes Signature, Exceptions
-keepclassmembers,allowshrinking,allowobfuscation interface com.ravikisan.platform.compose.data.api.** {
    <methods>;
}
-dontwarn okhttp3.internal.platform.**
-dontwarn org.codehaus.mojo.animal_sniffer.*
# Retrofit interface methods invoked via reflection against generic signatures.
-keep,allowobfuscation,allowshrinking interface retrofit2.Call
-keep,allowobfuscation,allowshrinking class retrofit2.Response
-keep,allowobfuscation,allowshrinking class kotlin.coroutines.Continuation

# ── Room ──────────────────────────────────────────────────────────────────
-keep class * extends androidx.room.RoomDatabase { <init>(); }
-keepclassmembers class * extends androidx.room.RoomDatabase { <init>(); }

# ── Hilt / Dagger ─────────────────────────────────────────────────────────
# Keep @HiltViewModel classes and their generated *_Factory / *_HiltModules.
-keep @dagger.hilt.android.lifecycle.HiltViewModel class * { <init>(...); }
-keep class **_HiltModules* { *; }

# ── WebView @JavascriptInterface bridge ───────────────────────────────────
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ── Android Credential Manager & Google Identity ──────────────────────────
-if class androidx.credentials.CredentialManager
-keep class androidx.credentials.playservices.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }

# ── Firebase (consumer rules ship with the SDKs; silence harmless warnings)
-dontwarn com.google.firebase.**

# ── JLaTeXMath Android (uses reflection for PredefMacros & XML font tables) ──
-keep class ru.noties.jlatexmath.** { *; }
-keep class org.scilab.forge.jlatexmath.** { *; }
-dontwarn ru.noties.jlatexmath.**
-dontwarn org.scilab.forge.jlatexmath.**
