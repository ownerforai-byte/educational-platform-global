# iOS Quick Start (5 minutes)

## 1. Add Firebase via Swift Package Manager

Using Xcode, go to **File > Add Packages**:

```
https://github.com/firebase/firebase-ios-sdk.git
```

Select version `11.0.0` or later. Add these packages to your target:
- `FirebaseCore`
- `FirebaseAILogic`
- `FirebaseAppCheck` (for debug provider)

Or use the `xcode-project-setup` skill to automate this.

## 2. Provision Firebase AI Logic

In your Firebase project root:

```bash
npx -y firebase-tools@latest init ailogic
```

## 3. Initialize in SwiftUI

```swift
import SwiftUI
import FirebaseCore
import FirebaseAILogic

@main
struct MyApp: App {
    init() {
        FirebaseApp.configure()
    }
    
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}

struct ContentView: View {
    @State private var response = ""
    @State private var isLoading = false
    
    var body: some View {
        VStack {
            Button("Generate Story") {
                Task { await generate() }
            }
            .disabled(isLoading)
            
            if isLoading {
                ProgressView()
            } else {
                Text(response)
                    .padding()
            }
        }
    }
    
    private func generate() async {
        isLoading = true
        defer { isLoading = false }
        
        let ai = FirebaseAI.firebaseAI(
            useLimitedUseAppCheckTokens: true
        )
        let model = ai.generativeModel(modelName: "gemini-3.1-flash")
        
        do {
            let result = try await model.generateContent("Write a short story.")
            self.response = result.text ?? "No response"
        } catch {
            self.response = "Error: \(error.localizedDescription)"
        }
    }
}
```

## 4. Enable App Check (Debug)

Before `FirebaseApp.configure()` in your app init:

```swift
#if DEBUG
import FirebaseAppCheck

@MainActor
final class DebugAppDelegate: NSObject, UIApplicationDelegate {
    static func setupDebugAppCheck() {
        let providerFactory = AppCheckDebugProviderFactory()
        AppCheck.setAppCheckProviderFactory(providerFactory)
    }
}
#endif
```

Call in your app init before `FirebaseApp.configure()`:

```swift
#if DEBUG
DebugAppDelegate.setupDebugAppCheck()
#endif
```

Look for the debug token in the console, then register in Firebase Console.

## What's Next?

- **Chat**: See [ios_setup.md](ios_setup.md) → Chat Session
- **Function Calling**: See [ios_setup.md](ios_setup.md) → Function Calling
- **Streaming**: See [ios_setup.md](ios_setup.md) → Advanced Features
- **TTS**: See [tts_generation.md](tts_generation.md)
- **Error Handling**: See [error_handling.md](error_handling.md)
