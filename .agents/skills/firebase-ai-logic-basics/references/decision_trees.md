# Decision Trees & Implementation Checklists

## Model Selection Decision Tree

```
START: "I need to generate content"
  |
  ├─ "Is latency critical (< 500ms)?"
  |  ├─ YES → "Is device guaranteed to have Gemini Nano?"
  |  |  ├─ YES → Use Gemini 3.1 Nano (on-device)
  |  |  └─ NO → Use Gemini 3.1 Flash (fastest cloud)
  |  └─ NO → "Do I need complex reasoning?"
  |     ├─ YES → Use Gemini 3 Pro (slower, more capable)
  |     └─ NO → Use Gemini 3.1 Flash (balanced)
  |
  ├─ "Is cost critical?"
  |  ├─ YES → Use Gemini 3.1 Flash Lite (smallest model, lowest cost)
  |  └─ NO → (Choose based on accuracy/latency above)
  |
  └─ "Is this production or prototype?"
     ├─ PROTOTYPE → Gemini Developer API (free tier)
     └─ PRODUCTION → Choose API provider (see below)
```

## API Provider Decision Tree

```
START: "Should I use Gemini Developer API or Agent Platform?"
  |
  ├─ "Scale: Expected requests per month?"
  |  ├─ < 1 million → Gemini Developer API (cheaper)
  |  ├─ 1–10 million → Either (compare pricing)
  |  └─ > 10 million → Agent Platform (better pricing at scale)
  |
  ├─ "Data residency required?"
  |  ├─ NO → Gemini Developer API
  |  └─ YES (EU, Asia-Pac) → Agent Platform
  |
  ├─ "SLA / Uptime guarantee needed?"
  |  ├─ NO → Gemini Developer API (99.95% typical)
  |  └─ YES → Agent Platform (99.99% available)
  |
  └─ "Enterprise features (custom rate limits, priority support)?"
     ├─ NO → Gemini Developer API
     └─ YES → Agent Platform
```

## Platform Selection

```
Which platforms do you need to support?

┌─────────────┬──────────────┬──────────────┬────────────┐
│ Platform    │ Language     │ Complexity   │ Notes      │
├─────────────┼──────────────┼──────────────┼────────────┤
│ Android     │ Kotlin/Java  │ Medium       │ Play Store │
│ iOS         │ Swift        │ Medium–High  │ App Store  │
│ Web         │ TypeScript   │ Low–Medium   │ No review  │
│ Flutter     │ Dart         │ Medium       │ Both iOS+  │
│             │              │              │ Android    │
└─────────────┴──────────────┴──────────────┴────────────┘

Recommended order of implementation:
1. Web (fastest feedback loop)
2. Cross-platform (Flutter or native iOS)
3. Other platform

Note: Web doesn't require app store review; ideal for prototyping.
```

## Feature Implementation Priority Matrix

```
         EFFORT
         Low    Medium   High
        ┌─────┬─────┬─────┐
     H  │ ✓✓✓ │  ✓✓ │  ?  │  High Impact
     I  ├─────┼─────┼─────┤  First priority:
     M  │  ✓✓ │  ✓  │  ?  │  Quick wins
     P  ├─────┼─────┼─────┤  Then: Medium
     A  │  ✓  │  ?  │  ?  │  Then: Hard
     C  └─────┴─────┴─────┘
        T
        L
        O
        W

MVP (MVP Phase 1 — Week 1):
  ✓✓✓ Text generation
  ✓✓✓ Error handling
  ✓✓  Retry logic
  ✓✓  Basic logging

Phase 2 (Week 2–3):
  ✓✓  Chat sessions
  ✓   Streaming responses
  ✓   Caching

Phase 3 (Month 2+):
  ?   Multimodal
  ?   TTS
  ?   Image generation
  ?   On-device inference
```

## Debugging Decision Tree

```
ERROR: "My AI Logic request is failing"

├─ "What's the error code?"
│  ├─ 403 PERMISSION_DENIED
│  |  ├─ "Did you run `npx firebase-tools init ailogic`?"
│  |  |  ├─ NO → Run it now! That's 90% of the issue.
│  |  |  └─ YES → Check if App Check enabled in Console
│  |  │
│  |  ├─ "Is replay protection enabled?"
│  |  |  ├─ NO → Add `useLimitedUseAppCheckTokens: true`
│  |  |  └─ YES → Check App Check provider configuration
│  |  │
│  |  └─ "Is Firebase provisioned?"
│  |     └─ Check: Firebase Console → APIs & Services
│  │
│  ├─ 401 UNAUTHENTICATED
│  |  ├─ "Is Firebase initialized before using AI Logic?"
│  |  |  └─ NO → Call `FirebaseApp.configure()` first
│  |  │
│  |  └─ "Is user authenticated or anonymous?"
│  |     ├─ NO → Call `signInAnonymously()`
│  |     └─ YES → Check if auth session expired
│  │
│  ├─ 400 INVALID_ARGUMENT
│  |  ├─ "Is the model name current?"
│  |  |  └─ NO → Check [models page](https://firebase.google.com/docs/ai-logic/models.md.txt)
│  |  │
│  |  ├─ "Is the prompt empty?"
│  |  |  └─ YES → Provide non-empty prompt
│  |  │
│  |  └─ "Is temperature 0–2?"
│  |     └─ NO → Adjust to valid range
│  │
│  ├─ 429 RESOURCE_EXHAUSTED
│  |  ├─ "Did you exceed 60 RPM quota?"
│  |  |  └─ YES → Implement rate limiting or backoff
│  |  │
│  |  └─ "Did you exceed monthly quota?"
│  |     ├─ YES → Wait until next month or upgrade plan
│  |     └─ MAYBE → Check [Firebase Console → Quotas](https://firebase.google.com/docs/ai-logic/quota)
│  │
│  ├─ Timeout / DEADLINE_EXCEEDED
│  |  ├─ "Is network working?"
│  |  |  └─ NO → Check WiFi/cellular
│  |  │
│  |  └─ "Reduce `maxOutputTokens` or split request"
│  │
│  └─ Other error
│     └─ → Check [Error Handling Guide](error_handling.md)
│
└─ "Still stuck?"
   ├─ [ ] Check logs: Logcat (Android), console (iOS), Network tab (Web)
   ├─ [ ] Check Firebase Console for API errors
   ├─ [ ] Try on real device (emulator has different limits)
   ├─ [ ] Check if behind corporate proxy/firewall
   ├─ [ ] Try a simple public prompt (not custom data)
   └─ [ ] Post to [Firebase Community](https://firebase.google.com/community)
```

## Architecture Decision: Local vs. Cloud Processing

```
START: "Where should I process AI requests?"

├─ "Do I have sensitive data?"
│  ├─ YES (medical, PII, financial)
│  |  ├─ "Is latency < 500ms required?"
│  |  |  ├─ YES → Gemini Nano (on-device), never to cloud
│  |  |  └─ NO → Cloud with App Check + Data Processing Agreement
│  |  └─ → Always consult privacy/legal team
│  │
│  └─ NO → Can use either, choose by latency/cost
│
├─ "Is device offline capability needed?"
│  ├─ YES → Gemini Nano (on-device) with fallback
│  └─ NO → Cloud is fine
│
├─ "What's the latency budget?"
│  ├─ < 300ms → On-device Nano
│  ├─ < 1s → Flash (cloud, typical)
│  └─ < 5s → Pro (cloud, complex reasoning)
│
└─ "Cost vs. latency tradeoff:"
   ├─ Optimize for cost → Batch requests, cache, cloud-only
   └─ Optimize for latency → On-device, caching, streaming
```

## "Should I build this feature?" Checklist

Before adding a new feature (chat, multimodal, TTS):

```
Feature: ________________

Requirements:
  [ ] User value: Why does user need this? (write 1 sentence)
  [ ] Business value: How does this help us? (write 1 sentence)
  [ ] MVP scope: What's the minimum viable version?
  [ ] Success metric: How will we measure if it works?

Technical:
  [ ] All platforms need this, or just one?
  [ ] Dependency on other features? (e.g., chat needs error handling)
  [ ] Complexity: Days or weeks?
  [ ] Will existing tests cover it?
  [ ] Cost impact? (tokens, quota)

Risk:
  [ ] Could this break existing features?
  [ ] Privacy/security implications?
  [ ] Requires new Firebase service (Firestore, etc.)?
  [ ] Depends on new external library?

Decision:
  [ ] GO — We're building this
  [ ] WAIT — Build prerequisites first
  [ ] NO-GO — Deprioritize for later

If GO:
  [ ] Create tasks.md with acceptance criteria
  [ ] Assign platform owners
  [ ] Schedule testing
```

## Production Launch Checklist

Before deploying to app stores or production users:

```
Code Quality:
  [ ] All tests passing
  [ ] Type checking passes (no `any` escapes)
  [ ] No hardcoded secrets or test keys
  [ ] Error messages don't leak sensitive info
  [ ] Logging doesn't log full prompts/responses

Security:
  [ ] App Check enabled with real provider
  [ ] Replay protection enabled
  [ ] API keys from secure config, not source
  [ ] Input validation on all user prompts
  [ ] File upload validation (size, type)
  [ ] No external API calls to untrusted servers
  [ ] Network calls use HTTPS only

Performance:
  [ ] Latency measured and acceptable
  [ ] Quota limits understood (60 RPM for Gemini Developer)
  [ ] Rate limiting implemented
  [ ] Caching strategy in place
  [ ] Tested on real device (not emulator)
  [ ] Network throttled to 3G (test slow network)

Operations:
  [ ] Error tracking configured (Sentry, Firebase Crashlytics)
  [ ] Analytics configured (Firebase Analytics)
  [ ] Rate limiting and quota alerts set up
  [ ] Rollback plan documented
  [ ] Support team trained on debugging AI Logic issues

Privacy & Compliance:
  [ ] Privacy policy updated
  [ ] GDPR compliance reviewed (if EU users)
  [ ] Data retention policy defined
  [ ] Deletion mechanism implemented
  [ ] Legal/Privacy sign-off obtained

Launch:
  [ ] Staged rollout (10% → 50% → 100%)
  [ ] Monitor error rates closely
  [ ] Be ready to rollback if error rate > 5%
  [ ] Check Firebase Console for quota status
  [ ] Respond to user feedback on day 1–3
```

## Emergency Response Guide

```
INCIDENT: "AI Logic service degraded / down"

Actions (in order):
1. [ ] Check Firebase Console → AI Logic service status
2. [ ] Check Google Cloud Status page
3. [ ] Check if App Check is misconfigured
4. [ ] Check Firebase quotas and limits
5. [ ] Disable AI features gracefully (feature flag?)
6. [ ] Communicate to users (status page, in-app message)
7. [ ] Activate on-device fallback if available
8. [ ] File bug with Google if infrastructure issue
9. [ ] Review logs and audit trail
10. [ ] Post-incident review (what went wrong? how to prevent?)

Communication Template:
"We're experiencing temporary issues with AI features. 
 We're investigating and expect resolution within 1 hour. 
 Thank you for your patience."
```

