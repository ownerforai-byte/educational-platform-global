---
name: firebase-ai-logic-basics
description: >-
  Integrates Firebase AI Logic (formerly Vertex AI for Firebase) into mobile and web apps (Android, iOS, Web, and Flutter) to call Gemini models from client code. Use when provisioning or initializing Firebase AI Logic, or adding Gemini features to an app: text generation, multimodal input, chat, streaming, structured output, hybrid on-device inference, App Check protection, or switching models with Remote Config.
version: 2.0.0
metadata:
  author: Google LLC
  category: AiAndMachineLearning
  updated: 2025
---

# Firebase AI Logic Basics — Comprehensive Guide

## Overview

Firebase AI Logic allows developers to integrate generative AI capabilities directly into mobile and web applications using client-side SDKs. Apps call Gemini models without managing a dedicated backend, enabling features like text generation, multimodal analysis, real-time streaming, and speech synthesis.

Firebase AI Logic was previously known as "Vertex AI for Firebase".

### API Provider Options

Firebase AI Logic supports two Gemini API providers:

| Provider | Tier | Use Case | Cost | Backend |
|----------|------|----------|------|---------|
| **Gemini Developer API** | Free tier + pay-as-you-go | Prototyping, small-to-medium scale production | Low per-request costs | Google AI Studio backend |
| **Agent Platform Gemini API** (formerly Vertex AI) | Enterprise | Large-scale, data residency, SLA requirements | Premium pricing | Google Cloud (regional endpoints) |

**Default**: Use Gemini Developer API unless your app requires enterprise-grade scale, data residency compliance, or guaranteed SLA. Agent Platform requires Blaze billing plan.

______________________________________________________________________

## Quick Start by Platform

Choose your platform for a 5-minute setup guide:

- **[Android (Kotlin)](references/quick_start_android.md)** — BoM setup, initialization, text generation
- **[iOS (Swift)](references/quick_start_ios.md)** — SPM setup, SwiftUI integration, chat
- **[Web (JavaScript)](references/quick_start_web.md)** — npm install, React/Vue patterns, streaming
- **[Flutter (Dart)](references/quick_start_flutter.md)** — pubspec setup, integration, error handling

______________________________________________________________________

## Setup & Initialization

### Prerequisites

- **Platform**: Identify target platform (Android, iOS, Web, or Flutter). Unsupported? See [Firebase AI Logic Docs](https://firebase.google.com/docs/ai-logic/get-started).
- **Node.js 20+**: Required for Firebase CLI. Use the `firebase-basics` skill to verify and log in.
- **Firebase Project**: Must have an active Firebase project created.

### Step 1: Provision Firebase AI Logic (All Platforms)

> [!WARNING] **CRITICAL: Provisioning is Mandatory** Even if your app already uses Firebase, you MUST run this command. Config files (`google-services.json`, `GoogleService-Info.plist`, `firebase_options.dart`) only handle client-side setup—they do NOT enable the AI Logic service. Without provisioning, requests fail with `PERMISSION_DENIED`.

In your Firebase project root (where `firebase.json` exists):

```bash
# Verify you're targeting the correct project
npx -y firebase-tools@latest projects:list

# Provision Firebase AI Logic
npx -y firebase-tools@latest init ailogic
```

This enables the Gemini Developer API in your Firebase project. If you can't run this command yourself (Node missing, CLI not logged in), tell the user to run it and provide this exact command in your summary.

### Step 2: Add SDK and Initialize

Adding dependencies and initialization code is **platform-specific**. Jump to your platform:

- **[Android (Kotlin) Setup](references/quick_start_android.md)**
- **[iOS (Swift) Setup](references/quick_start_ios.md)**
- **[Web (JavaScript) Setup](references/quick_start_web.md)**
- **[Flutter (Dart) Setup](references/quick_start_flutter.md)**

More details: [Firebase AI Logic Getting Started](https://firebase.google.com/docs/ai-logic/get-started)

______________________________________________________________________

## Core Capabilities

> [!WARNING] **CRITICAL: Use Current Model Names** Always check the [Firebase AI Logic Models](https://firebase.google.com/docs/ai-logic/models.md.txt) for currently supported models. Do NOT use Gemini 1.x or 2.x models (`gemini-1.5-flash`, `gemini-2.0-flash`, `gemini-2.5-flash`, etc.)—they are deprecated. Use supported Gemini 3+ models only.

### Text-Only Generation

The simplest use case: send a prompt and receive text output. Ideal for Q&A, summarization, code generation, and analysis.

**When to use**:
- Fact retrieval, Q&A systems (use temperature 0.0–0.2 for consistency)
- Balanced responses: chat, summaries, analysis (temperature 0.5–0.7)
- Creative tasks: brainstorms, story generation (temperature 0.8–1.0)

See platform references for code examples.

### Multimodal (Images, Audio, Video, PDF)

Gemini can analyze:
- **Images**: PNG, JPEG, WebP, GIF (inline or from Cloud Storage)
- **Audio**: WAV, MP3, OGG, FLAC (inline data)
- **Video**: MP4, MPEG, MOV, AVI (via Cloud Storage URLs)
- **PDF**: Via Cloud Storage URLs

For files **larger than 20 MB**, use Cloud Storage URLs instead of inline data (prevents HTTP 413 errors).

**Use cases**: Image captioning, object detection, document analysis, video understanding.

### Chat Sessions (Multi-Turn Conversations)

Maintain conversation history automatically. Perfect for chatbots, customer support, tutoring interfaces.

**Key benefit**: The SDK manages history—you just send user messages and receive responses with full context.

### Streaming Responses

Stream partial results in real-time for better UX (like a typing effect). Use `generateContentStream` instead of `generateContent` for low-latency display of long responses.

**Best for**: Long-form text, TTS synthesis, any response over 1000 tokens.

### Text-to-Speech (TTS) Generation

Generate spoken audio directly on clients without backend speech services. Supports:
- **Single-speaker**: Custom voice persona selection
- **Multi-speaker**: Up to 2 distinct speakers in dialogues
- **Streaming**: Low-latency playback with partial audio chunks
- **Directives**: Audio profile, scene, director's notes, emotional tags

See [TTS Generation Guide](references/tts_generation.md) for platform code snippets.

### Image Generation

Generate images from text prompts using Nano Banana models.

**Requirements**: Blaze pay-as-you-go billing plan.

See [Firebase AI Logic Models](https://firebase.google.com/docs/ai-logic/models.md.txt) for currently supported image models.

### Structured Output (JSON)

Enforce a specific JSON schema for responses. Useful for extracting data reliably (e.g., entity extraction, form filling).

### On-Device AI (Hybrid Inference)

Run prompts with on-device Gemini Nano when available; fall back to cloud otherwise. Reduces latency and bandwidth for supported devices.

See [Hybrid Inference Docs](https://firebase.google.com/docs/ai-logic/hybrid) for platform-specific setup.

### Search Grounding

Augment responses with live web search results via the built-in `googleSearch` tool. Useful for current events, real-time information.

______________________________________________________________________

## Security & Production Setup

### Firebase App Check (Required for Production)

> [!WARNING] **Critical Safety Requirement** You MUST set up App Check to protect your Gemini API quota from unauthorized clients. Without it, attackers can drain your quota and incur costs.

App Check ensures only legitimate app instances can call your backend. Each platform uses a different attestation provider:

| Platform | Provider | Docs |
|----------|----------|------|
| Android | Play Integrity API | [Setup Guide](https://firebase.google.com/docs/app-check/android/play-integrity-provider) |
| iOS | App Attest or DeviceCheck | [Setup Guide](https://firebase.google.com/docs/app-check/ios/app-attest-provider) |
| Web | reCAPTCHA Enterprise | [Setup Guide](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider) |
| Flutter | Platform-specific (Android/iOS) | [Setup Guide](https://firebase.google.com/docs/app-check/flutter) |

#### App Check Replay Protection

Generative and preview models enforce replay protection with 5-minute limited-use tokens. If you initialize without `useLimitedUseAppCheckTokens: true`, requests fail with HTTP 403.

**All platform references include this setting by default.**

#### App Check Debug Tokens (Local Development & CI/CD)

Attestation providers reject emulators/simulators. Use debug tokens during development:

**Local Development (Auto-Generated)**:
1. Set debug provider in code (platform-specific)
2. Run app in emulator/simulator
3. Find generated UUID in logs/console
4. Register in Firebase Console: **Security > App Check > Manage debug tokens**

**CI/CD (Pre-Provisioned)**:
1. Generate token in Firebase Console
2. Add as encrypted CI secret (e.g., `APP_CHECK_DEBUG_TOKEN`)
3. Pass to SDK via environment variable during test execution

> [!WARNING] **CRITICAL: Never Commit Debug Tokens** Debug tokens bypass attestation. Never commit them to Git or hardcode in source code. Always use gitignored local files or CI secrets.

______________________________________________________________________

## Common Patterns & Best Practices

### Generation Config Tuning

```
Temperature  | Use Case                                | Typical Value
-------------|------------------------------------------|----------------
0.0          | Deterministic (Q&A, fact retrieval)     | 0.0–0.2
0.5–0.7      | Balanced (chat, summaries, analysis)    | 0.5–0.7
0.9–1.0      | Creative (brainstorm, story generation) | 0.8–1.0
```

**TopK / TopP**:
- Lower topK (5–10): Narrow focus, deterministic outputs
- Higher topK (40–50): Broad, more diverse outputs
- topP 0.95: Standard; leave unchanged unless specific reason

**Max Output Tokens**: Cap responses early to control costs and latency.
- Q&A, chat: 512–2048 tokens
- Code generation: 1024–4096 tokens
- Structured data: 128–512 tokens

### Error Handling & Retry Strategies

See [Error Handling & Troubleshooting Guide](references/error_handling.md) for:
- Common failure modes (quota exceeded, rate limiting, auth failures)
- Exponential backoff patterns with jitter
- Fallback strategies (on-device, cached responses)
- Logging best practices

### Rate Limiting & Quota Management

**Quotas by API**:
- Gemini Developer API: 60 requests/minute (RPM)
- Agent Platform: Configurable, typically higher

**Strategies**:
- Client-side rate limiting (queue requests, batch operations)
- Implement exponential backoff on 429 responses
- Cache frequently requested responses
- Use Remote Config to disable features if quota exceeded

See [Performance & Optimization Guide](references/performance.md) for details.

### Caching Strategies

**When to cache**:
- System prompts, frequently asked prompts
- Embedding results, one-time computations
- User preferences, model selection

**Approaches**:
- In-memory cache (simple, app lifecycle)
- Local storage (persists across sessions)
- Cloud Firestore (shared across users)

See [Performance Guide](references/performance.md) for cache invalidation patterns.

### Switching Models Dynamically

Use Firebase Remote Config to change model names without deploying new code:

```kotlin
// Android example
val remoteConfig = Firebase.remoteConfig
val modelName = remoteConfig.getString("ai_model_name")  // e.g., "gemini-3.1-flash"
val model = ai.generativeModel(modelName)
```

Docs: [Changing Model Names Remotely](https://firebase.google.com/docs/ai-logic/change-model-name-remotely)

______________________________________________________________________

## Troubleshooting & Decision Trees

### "Should I use on-device or cloud models?"

**Use On-Device (Hybrid)**:
- ✅ Low latency required (< 500ms)
- ✅ Offline capability needed
- ✅ Privacy-sensitive use case
- ✅ Supported on user's device

**Use Cloud**:
- ✅ Complex reasoning required
- ✅ Latest model features needed
- ✅ Large context windows (100k tokens)
- ✅ Guaranteed consistency across users

Hybrid is best when available; it automatically falls back to cloud on unsupported devices.

### "Which API provider should I choose?"

**Gemini Developer API (Recommended for Most)**:
- ✅ Starting out, prototyping
- ✅ Small-to-medium scale production
- ✅ Cost-sensitive applications
- ✅ No data residency requirements
- ✅ Standard SLAs acceptable

**Agent Platform Gemini API**:
- ✅ Enterprise scale (1000+ RPS)
- ✅ Data residency required (EU, Asia-Pacific)
- ✅ Guaranteed SLA / uptime
- ✅ Custom rate limits, priority support
- ✅ Budget: $ and compliance justify premium

### "How do I debug initialization failures?"

See [Troubleshooting Guide](references/troubleshooting.md) for:
- `PERMISSION_DENIED` (provisioning not run)
- `UNAUTHENTICATED` (Firebase Auth not initialized)
- `INVALID_ARGUMENT` (bad model name, unsupported config)
- `RESOURCE_EXHAUSTED` (quota exceeded, rate limit hit)

______________________________________________________________________

## Platform-Specific References

### Quick Start Guides (5–10 minutes)
- **[Android (Kotlin)](references/quick_start_android.md)**
- **[iOS (Swift)](references/quick_start_ios.md)**
- **[Web (JavaScript/TypeScript)](references/quick_start_web.md)**
- **[Flutter (Dart)](references/quick_start_flutter.md)**

### Detailed Implementation Guides
- **[Android Patterns](references/usage_patterns_android.md)** — Jetpack Compose, chat, streaming, multimodal
- **[iOS Patterns](references/ios_setup.md)** — SwiftUI, chat, function calling
- **[Web Patterns](references/usage_patterns_web.md)** — React, Vue, structured output, hybrid inference
- **[Flutter Patterns](references/flutter_setup.md)** — Multi-turn chat, error handling

### Advanced Topics
- **[Text-to-Speech (TTS)](references/tts_generation.md)** — Single/multi-speaker, streaming playback, platform code
- **[Error Handling & Troubleshooting](references/error_handling.md)** — Failure modes, recovery strategies, debugging
- **[Performance & Optimization](references/performance.md)** — Caching, batch requests, rate limiting, latency tuning
- **[Security Hardening](references/security.md)** — App Check, token lifecycle, secrets management, audit logging
- **[Decision Trees & Checklists](references/decision_trees.md)** — Model/backend selection, platform choice, feature prioritization

______________________________________________________________________

## Related Skills & Resources

- **[firebase-basics](https://firebase.google.com/docs)** — Firebase CLI setup, project management
- **[firebase-auth-basics](https://firebase.google.com/docs/auth)** — User authentication required for some features
- **[firebase-remote-config-basics](https://firebase.google.com/docs/remote-config)** — Dynamic model switching without redeploying
- **[firebase-firestore](https://firebase.google.com/docs/firestore)** — Persist user prompts and AI responses
- **[Firebase AI Logic Docs](https://firebase.google.com/docs/ai-logic)** — Official Firebase documentation
- **[Gemini API Docs](https://ai.google.dev)** — Gemini model features and best practices

______________________________________________________________________

## Common Questions

**Q: Do I need a Blaze plan?**
A: No for Gemini Developer API (free tier available, pay-as-you-go for scale). Yes for Agent Platform Gemini API or image generation.

**Q: What's the difference between app check and authentication?**
A: Auth = user identity. App Check = verifies the app instance is genuine (not a hacked APK or spoofed client). Both are recommended for production.

**Q: Can I use this offline?**
A: Text-only models can run on-device (Gemini Nano). Text, chat, and streaming always require internet.

**Q: How much does it cost?**
A: Gemini Developer API: free tier (60k requests/month), then ~$0.075 per million input tokens, ~$0.30 per million output tokens. See [pricing](https://firebase.google.com/docs/ai-logic/pricing).

**Q: Which model should I use?**
A: Check [Firebase AI Logic Models](https://firebase.google.com/docs/ai-logic/models.md.txt) for current list. For most use cases: Gemini 3.1 Flash (fast, balanced). For complex reasoning: Gemini 3 Nano (on-device) or Pro (cloud).

______________________________________________________________________

## Version History

**2.0.0** (Current)
- Restructured for clarity: Quick Start → Core Concepts → Security → Patterns → Troubleshooting
- Added decision trees, error handling, performance optimization guides
- Enhanced platform coverage with real-world examples and streaming patterns
- Security hardening: App Check replay protection, token lifecycle management, secrets guidance
- Developer experience: troubleshooting flowcharts, checklists, model/backend selection matrix

**1.0.1**
- Initial release with basic platform setup and core capabilities

