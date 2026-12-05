# Android Quick Start (5 minutes)

## 1. Add Dependencies

In `app/build.gradle.kts`:

```kotlin
dependencies {
    // Fetch latest from https://firebase.google.com/support/release-notes/android
    implementation(platform("com.google.firebase:firebase-bom:33.1.0"))
    implementation("com.google.firebase:firebase-ai")
    implementation("com.google.firebase:firebase-app-check-play-integrity")
}
```

## 2. Provision Firebase AI Logic

In your Firebase project root:

```bash
npx -y firebase-tools@latest init ailogic
```

## 3. Initialize in Your Activity

```kotlin
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Text
import androidx.lifecycle.lifecycleScope
import com.google.firebase.Firebase
import com.google.firebase.ai.ai
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Initialize with App Check replay protection
        val ai = Firebase.ai(
            useLimitedUseAppCheckTokens = true
        )
        val model = ai.generativeModel("gemini-3.1-flash")
        
        lifecycleScope.launch {
            try {
                val response = model.generateContent("Write a short story.")
                setContent {
                    Text(response.text ?: "No response")
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }
}
```

## 4. Enable App Check (Debug)

For emulator testing, install the debug provider before `FirebaseApp.configure()`:

```kotlin
import com.google.firebase.Firebase
import com.google.firebase.appCheck.appCheck
import com.google.firebase.appCheck.debug.DebugAppCheckProviderFactory

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        if (BuildConfig.DEBUG) {
            Firebase.appCheck.installAppCheckProviderFactory(
                DebugAppCheckProviderFactory.getInstance()
            )
        }
    }
}
```

Then look for the debug token in Logcat and register it in Firebase Console.

## What's Next?

- **Chat**: See [usage_patterns_android.md](usage_patterns_android.md) → Chat Session
- **Images**: See [usage_patterns_android.md](usage_patterns_android.md) → Multimodal Input
- **Streaming**: See [usage_patterns_android.md](usage_patterns_android.md) → Streaming Responses
- **TTS**: See [tts_generation.md](tts_generation.md)
- **Error Handling**: See [error_handling.md](error_handling.md)
