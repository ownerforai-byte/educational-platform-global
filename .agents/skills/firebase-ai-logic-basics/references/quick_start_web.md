# Web Quick Start (5 minutes)

## 1. Install Firebase SDK

```bash
npm install firebase
```

## 2. Provision Firebase AI Logic

In your Firebase project root:

```bash
npx -y firebase-tools@latest init ailogic
```

## 3. Initialize in React

```typescript
import { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend } from "firebase/ai";

const firebaseConfig = {
  // Your Firebase config from Console
};

const app = initializeApp(firebaseConfig);

export default function App() {
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const ai = getAI(app, {
        backend: new GoogleAIBackend(),
        useLimitedUseAppCheckTokens: true,
      });
      
      const model = getGenerativeModel(ai, {
        model: "gemini-3.1-flash",
      });

      const result = await model.generateContent("Write a short story.");
      setResponse(result.response.text());
    } catch (error) {
      setResponse(`Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={generate} disabled={loading}>
        Generate Story
      </button>
      {loading && <p>Loading...</p>}
      <p>{response}</p>
    </div>
  );
}
```

## 4. Enable App Check (Debug)

Before initializing Firebase:

```typescript
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";

// Set debug token in development (auto-generate)
if (process.env.NODE_ENV === "development") {
  (window as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider("<YOUR_RECAPTCHA_SITE_KEY>"),
  isTokenAutoRefreshEnabled: true,
});
```

In browser console, you'll see the generated debug token. Register it in Firebase Console.

## What's Next?

- **Chat**: See [usage_patterns_web.md](usage_patterns_web.md) → Chat Session
- **Streaming**: See [usage_patterns_web.md](usage_patterns_web.md) → Streaming Responses
- **Images**: See [usage_patterns_web.md](usage_patterns_web.md) → Multimodal
- **TTS**: See [tts_generation.md](tts_generation.md)
- **Error Handling**: See [error_handling.md](error_handling.md)
