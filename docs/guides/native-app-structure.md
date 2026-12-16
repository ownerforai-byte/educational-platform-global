# Native app structure (Android, `android-native/`)

How the app is assembled and renders, as the code actually is (2026-12-16).

## Shell

```
MainActivity
  └─ RnTheme (ThemePreference: mode, intensity, enabled)      <- changed only in Settings now
      └─ CompositionLocals (strings, font scale, FCM, Google sign-in)
          └─ RnNavHost
              ├─ AppHeader      clock · search · notifications · user menu   (hubs only)
              ├─ NavHost        every destination (route families below)
              ├─ AppBottomBar   Home · Learn · AI Tools · Community · Info
              └─ PageAgentOverlay (floating "Agent")
```

No navigation drawer: Settings is the directory of everything that has no tab.

## Tabs (bottom bar, `APP_TABS`)

| Tab | Route | Tier |
|---|---|---|
| Home | `/home` | member |
| Learn | `/subjects` | plus |
| AI Tools | `/ai` | plus |
| Community | `/ai/community` | guest |
| Info | `/profile` | member |

## Route families (all registered in `RnNavHost.kt`)

```
Auth        AUTH · AUTH_LOGIN · AUTH_SIGNUP · FORGOT_PASSWORD · RESET_PASSWORD · CHANGE_PASSWORD
Study       CLASS_HUB (class 6-12 subject hubs) -> CHAPTER_DETAIL -> TOPIC
            CLASS_THEORY · OFFICIAL_SYLLABUS · STUDY_UNIT · LESSON · SUBJECTS
            KINDERGARTEN-style lower grades via CLASS_HUB (class-6..10)
Practice    PRACTICE · QUIZ · QUIZ_BANK · MOCK_EXAMS · PYQS · PRACTICE_HISTORY
Tools       SRS · REVISION · PLANNER · GOALS · SCHEDULE · JOURNAL · MY_NOTES
            NOTES_ARCHIVE · NOTE_LIBRARY · DOWNLOADS · MINDMAP · FORMULAS
            THEOREMS · DERIVATIONS · GRAPHS · SCIENCE_GRAPH_BANK · LEGEND
            PERIODIC_TABLE · AD_P_TABLE · LAB · LAB_TOPIC · RESOURCES · PDFS
AI          AI_TOOLS · AI_MATH · AI_DEEP_DIVE · AI_DIAGRAMS · AI_TUTOR
            AI_TUTOR_CONSOLE · AI_SEARCH · AI_WORKSPACE · AI_SUBJECTS
            AI_HISTORY · AI_QUIZ · AI_QUIZ_HISTORY · MIND_STUDIO (Diagram Studio)
            AI_QUAD (Model Quad)
Community   COMMUNITY (Posts feed/mine/saved · CEE sets · Resources)
            CEE_ENTRANCE · IOE_ENTRANCE · LOKSEWA · WORLD_KNOWLEDGE
Account     PROFILE · PROFILE_EDIT · SETTINGS · NOTIFICATIONS · PROGRESS
            DASHBOARD · REPORT_CARD · STREAKS · ACHIEVEMENTS · LEADERBOARD
            CERTIFICATES · ANALYTICS · BOOKMARKS · REFERRALS · CREDITS (plus+)
            BILLING (plus+) · PLANS · USERS
Info        ABOUT · WHAT_IT_HAS · FEATURES · HOW_IT_WORKS · BLOG · NEB_UPDATES
            OFFICIAL_SOURCES · HELP · SITE_INDEX · SITEMAP_PAGE · STATUS · CHANGELOG
            NOTICE · ANNOUNCEMENTS · EXAM_COUNTDOWN · FEEDBACK · CONTACT
            SCHOOL · TEACHERS · PARENTS
Legal       LEGAL_PRIVACY · TERMS · COOKIES · PURCHASES · DATA_SAFETY
            CONTENT_RATING · ATTRIBUTION · TAKEDOWN · DELETE_ACCOUNT
Owner       OWNER · OWNER_USERS · OWNER_PREMIUM · ADMIN · CONTROLLER
Fallback    web-page?path=…  (only for paths with no native route)
```

## Data

- Notes: bundled in the APK (`assets/notes/index.json` + one shard per class+subject), read on demand.
- Other content: Express `api` function, called through Retrofit (`RnApi`, `AiApi`, `AdminApi`, `DiagramStudioApi`…).
- Offline: Room cache + downloads (`DOWNLOADS`).

## Rendering notes

- Every destination is Compose; a WebView is used only inside `WebContentScreen`/`EmbeddedWebsiteContent` (e.g. Chapter Resources) and for SVG figures (`SvgFigure`, JS disabled).
- Tier gating is per destination (`tierGate`, `plusOnly`), matching the website's section ladder.
