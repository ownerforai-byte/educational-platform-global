# PHASE 3 — MIGRATION PLAN & ROLLOUT STRATEGY
**Unified Educational Platform — Incremental Rollout**

---

## EXECUTIVE SUMMARY

**Strategy:** Incremental migration (pilot → expand → full)  
**Timeline:** 12-18 weeks (3 phases)  
**Team:** 5 people (lead architect, 2 engineers per platform, 1 QA)  
**Risk Level:** LOW (web and Android are parallel, independent rollouts)  
**Success Metric:** 0 data loss, <1% crash rate on Android, 100% feature parity

---

## 1. PHASE 6 — PILOT INTEGRATION (4-6 weeks)

### 1.1 Objectives

**Primary Goals:**
1. ✅ Validate that Android app can connect to backend
2. ✅ Prove offline sync works (queue → flush → merge)
3. ✅ Test WebView integration (web content in native app)
4. ✅ Verify authentication flow (Firebase → Supabase JWT)
5. ✅ Confirm content distribution (download → cache → render)

**Scope: ONE CHAPTER ONLY**
- Physics Class 11, Unit 1: "Measurement"
- 15 topics
- ~2.5 MB of content
- Manageable scope for first real integration

### 1.2 Pilot Timeline

```
Week 1: Setup & Infrastructure
├─ Create feature branch (feature/unified-platform-integration)
├─ Set up CI/CD for Android builds
├─ Configure Firebase + Supabase staging project
├─ Create Android API mocking framework (optional)
└─ Deliverable: Ready for development

Week 2-3: Backend Mobile Endpoints
├─ Implement /api/mobile/syllabus
├─ Implement /api/mobile/curriculum
├─ Implement /api/mobile/manifest
├─ Implement /api/mobile/sync
├─ Write integration tests (backend)
└─ Deliverable: All 5 endpoints working

Week 3-4: Android Integration
├─ Create Retrofit service interfaces
├─ Implement SyllabusRepository
├─ Implement CurriculumRepository
├─ Implement sync manager + conflict resolver
├─ Create Room DB entities
└─ Deliverable: Data layer complete

Week 4-5: Kotlin UI Implementation
├─ Implement HomeScreen (Compose)
├─ Implement TopicListScreen (Compose)
├─ Implement TopicDetailScreen (Compose)
├─ Add WebView wrapper for content
├─ Implement navigation + deep linking
└─ Deliverable: 3 main screens working

Week 5-6: Testing & Polish
├─ Internal QA testing (5-10 devices)
├─ Fix bugs and regressions
├─ Performance optimization
├─ Documentation updates
└─ Deliverable: Ready for beta

Deliverable: Pilot build (APK) with Physics Unit 1 offline capability
```

### 1.3 Pilot Success Criteria

**Technical:**
- ✅ App compiles without errors
- ✅ Physics Unit 1 content loads and displays
- ✅ Offline sync works (create note, go offline, come online → sync)
- ✅ No data loss during sync
- ✅ App doesn't crash (<1% crash rate)
- ✅ Authentication flow complete
- ✅ Deep linking works

**User Experience:**
- ✅ Topic list loads in <2s
- ✅ Topic detail renders in <1s
- ✅ Chat works (connected to backend)
- ✅ Notes can be saved offline
- ✅ Smooth navigation

**Device Coverage:**
- ✅ Tested on Android 10, 11, 12, 13, 14
- ✅ Tested on 5+ different device models
- ✅ Works with and without network
- ✅ Works in low-connectivity scenarios

### 1.4 Pilot Build & Distribution

**APK Delivery:**
```
Build: pilot-1.0.0-physics-unit-1.apk
└─ Install via side-load (not Play Store yet)

Internal Testing:
├─ Core team (5 people)
├─ Trusted beta testers (5-10 people)
└─ Monitor crash logs via Firebase Crashlytics

Feedback Loop:
├─ Collect crash reports
├─ Gather feature requests
├─ Measure performance metrics
└─ Fix critical bugs
```

### 1.5 Pilot Outcomes

**Success Path:**
- ✅ Pilot passes all criteria
- → Proceed to Phase 7 Expansion
- → Plan next subject (Chemistry)

**Issue Path:**
- ⚠️ Critical bugs found
- → Fix in sprint
- → Re-test before proceeding
- → Document lessons learned

---

## 2. PHASE 7 — FULL MIGRATION (8-12 weeks)

### 2.1 Expansion Strategy

**Post-Pilot (Week 7-10): Add Chemistry**
```
Week 7: Prepare
├─ Merge pilot code to main
├─ Update documentation
├─ Gather pilot feedback
└─ Plan Chemistry migration

Week 8-9: Chemistry Implementation
├─ Implement Chemistry topics
├─ Reuse components from Physics
├─ Add Chemistry-specific screens (if needed)
└─ Test Chemistry content loading

Week 10: Polish & Beta Launch
├─ Finalize Chemistry build
├─ Launch to 50-100 beta testers
├─ Collect feedback
└─ Measure metrics
```

**Continuing (Week 11-18): Remaining Subjects**
```
Week 11-12: Biology
├─ Add Biology subjects
├─ Reuse components (now standard)
└─ Beta test with 100+ testers

Week 13-14: Mathematics
├─ Add Mathematics (special: formulas, equations)
└─ Beta test

Week 15-16: English + Nepali
├─ Add Language subjects
├─ Language-specific rendering (Nepali Unicode)
└─ Comprehensive testing

Week 17-18: Full Platform
├─ All 6 subjects complete
├─ All 696 topics available
├─ Offline capability for all units
└─ Ready for Production Release
```

### 2.2 Feature Rollout Timeline

```
Week 1-6 (Pilot):
└─ Physics Unit 1 (1 chapter, 15 topics)
   ├─ Feature: Native home screen (placeholder → real)
   ├─ Feature: Topic browser + reader
   ├─ Feature: Offline sync (notes)
   ├─ Feature: AI chat (via backend)
   └─ Feature: WebView for existing web content

Week 7-10 (Phase 7a):
└─ Physics (all units) + Chemistry (all units)
   ├─ Feature: Settings screen (Compose)
   ├─ Feature: Offline pack download
   ├─ Feature: Sync status visibility
   └─ Feature: Multiple subjects navigation

Week 11-12 (Phase 7b):
└─ + Biology
   ├─ Feature: Search across subjects
   ├─ Feature: Favorites/bookmarks
   └─ Feature: Learning path recommendations

Week 13-14 (Phase 7c):
└─ + Mathematics
   ├─ Feature: Advanced formula rendering
   ├─ Feature: Interactive formula builder
   └─ Feature: Worked examples with steps

Week 15-16 (Phase 7d):
└─ + English + Nepali
   ├─ Feature: Language-specific rendering
   ├─ Feature: Bilingual support
   └─ Feature: Regional content optimization

Week 17-18 (Phase 7e):
└─ All 6 subjects complete
   ├─ Feature: Full offline capability
   ├─ Feature: Advanced analytics
   └─ Feature: Complete feature parity with web
```

### 2.3 Beta Testing Strategy

**Week 1-6 (Pilot Beta):**
- 5-10 internal testers
- Focus: Crash detection, data integrity
- Build: pilot-1.0.0-physics.apk

**Week 7-10 (Expansion Beta):**
- 50-100 external beta testers
- Focus: User experience, performance
- Build: beta-0.5.0 (Physics + Chemistry)

**Week 11-16 (Broad Beta):**
- 500+ beta testers
- Focus: Feature coverage, edge cases
- Build: beta-0.8.0 → beta-0.9.0

**Week 17-18 (Release Candidate):**
- 1000+ beta testers
- Focus: Stability, final polish
- Build: rc-1.0.0 → 1.0.0 (Play Store ready)

### 2.4 Metrics & Monitoring

**Track Throughout Phase 7:**

| Metric | Pilot Target | Phase 7 Target |
|--------|---|---|
| Crash Rate | <1% | <0.5% |
| ANR (App Not Responding) | <0.5% | <0.1% |
| Avg Session Length | >5 min | >15 min |
| Daily Active Users (DAU) | 10 | 500+ |
| Content Cache Hit Rate | >90% | >95% |
| Sync Success Rate | 100% | 100% |
| Data Loss Rate | 0% | 0% |
| User Rating (Play Store) | N/A | >4.5 stars |

**Monitoring Tools:**
- Firebase Crashlytics (crash reports)
- Firebase Analytics (user behavior)
- Firebase Performance Monitoring (latency)
- Custom logging (sync operations)

---

## 3. PHASE 8 — PRODUCTION DEPLOYMENT (1-2 weeks)

### 3.1 Pre-Release Checklist

**Code & Quality:**
- [ ] All 696 topics working offline
- [ ] <0.5% crash rate on 1000+ beta devices
- [ ] No data loss in sync tests
- [ ] All features pass QA
- [ ] Security audit complete
- [ ] Performance profiling done

**Infrastructure:**
- [ ] Firebase functions optimized
- [ ] Supabase scalability tested
- [ ] CDN cache configured
- [ ] Monitoring alerts set up
- [ ] Rollback plan documented

**Store Submission:**
- [ ] App Store listing created
- [ ] Screenshots and descriptions
- [ ] Privacy policy updated
- [ ] Support documentation
- [ ] Release notes prepared

**Communication:**
- [ ] Beta tester thank you message
- [ ] User migration guide
- [ ] FAQ documentation
- [ ] In-app release notes

### 3.2 Release Process

```
Week 1: Release Preparation
├─ Build final release APK (v1.0.0)
├─ Run final tests (automated + manual)
├─ Create release tag in Git
├─ Sign APK with release key
├─ Prepare store listing
└─ Internal sign-off from lead architect

Week 1-2: Play Store Release
├─ Submit to Google Play (beta track first)
├─ Wait for review (~24 hours)
├─ Internal testing on Play Store
├─ Monitor for crashes (2-3 hours)
├─ Gradual rollout:
│  ├─ 1% of users (day 1)
│  ├─ 5% of users (day 2, if stable)
│  ├─ 25% of users (day 3, if stable)
│  ├─ 100% of users (day 4+, if stable)
└─ Full rollout complete

Rollback Plan (If Issues Found):
├─ Monitor error rate
├─ If crash rate > 2%: Pause rollout
├─ Investigate root cause
├─ Fix + rebuild + redeploy
└─ Resume gradual rollout
```

### 3.3 Legacy App Sunset

**Timeline:**
```
Day 0: Kotlin app released on Play Store
Day 1-7: Both apps available side-by-side
         Legacy app shows "Update available" banner
         Users can choose which app to use

Week 2: Soft Sunset
        Legacy app shows: "New version available"
        Users encouraged to migrate
        Feature parity confirmed

Week 3-4: Hard Sunset (Optional)
          Legacy app removed from Play Store
          Existing installs continue to work
          In-app messaging: "Consider upgrading"

After 1 Month:
          Sunsetting can be accelerated if adoption is high
          Or extended if issues exist
          Decide based on metrics
```

---

## 4. DATA MIGRATION STRATEGY

### 4.1 User Data Preservation

**Zero Data Loss Guarantee:**

```
Scenario: User has notes on web, switches to Android

1. Web: Notes stored in Supabase
   └─ table: user_state
      └─ namespace: "notes"
         └─ All notes synced to cloud

2. User launches Android app for first time
   ├─ Authenticates with same Firebase account
   ├─ Fetches user state from /api/user/state/notes
   ├─ All notes sync to Android Room DB
   └─ User sees all their notes ✅

3. User edits on Android (offline or online)
   ├─ Changes queued locally
   ├─ When online: synced via /api/mobile/sync
   ├─ Conflict resolution: "newest edit wins"
   └─ State eventually consistent on web + Android ✅

4. Result: NO DATA LOSS ✅
   └─ User data seamlessly migrated
```

### 4.2 Content Versioning

**Tracking content updates:**

```
source file: content/notes/concepts/class-11/physics/unit-1/measurement.json
                                    ↓
                    npm run content:build (CI automatic)
                                    ↓
       built file: frontend/public/data/class-11/physics/unit-1/measurement.json
                                    ↓
                    Uploaded to Vercel CDN (auto)
                                    ↓
         API response: /api/mobile/curriculum/class-11/physics/unit-1
                       └─ version: "2025-01-23"
                       └─ hash: "abc123def456"
                                    ↓
                    Android fetches, compares hash
                    If changed: re-download + cache
                    If same: use local cache (fast)
```

---

## 5. CONTINGENCY PLANS

### 5.1 Critical Issue Recovery

**If Crash Rate > 2% After Release:**

```
Immediate (Hour 0-1):
├─ Pause rollout (stop at current %)
├─ Alert lead engineer
├─ Check Crashlytics for error pattern
└─ Create incident report

Investigation (Hour 1-4):
├─ Reproduce crash on test device
├─ Identify root cause
├─ Assess severity
├─ Decide: Hotfix or Rollback?

If Hotfix (simple fix):
├─ Fix code
├─ Build new APK (v1.0.1)
├─ Run QA tests
├─ Resubmit to Play Store
├─ Resume gradual rollout (start at 1% again)

If Rollback (critical issue):
├─ Remove new version from Play Store
├─ Direct users back to previous version
├─ Investigate root cause thoroughly
├─ Rebuild + comprehensive testing
├─ Re-launch after 24-48 hours
```

**If Data Sync Fails:**

```
Prevention:
├─ Extensive testing before release
├─ Conflict resolver thoroughly tested
├─ Sync manager handles network errors

If Issue Occurs:
├─ Sync service immediately disabled (feature flag)
├─ Users can still read offline content
├─ All changes stored locally (not lost)
├─ Manual sync available after fix
├─ No data loss (guaranteed by design)
```

**If Authentication Breaks:**

```
Prevention:
├─ Test Firebase + Supabase integration
├─ Test JWT refresh flow
├─ Monitor for Firebase outages

If Issue Occurs:
├─ Redirect users to login screen
├─ Check Firebase + Supabase status
├─ If Firebase down: Use fallback auth (email/password via Supabase)
├─ If Supabase down: Graceful degradation (read-only mode)
└─ After service recovery: Normal operation resumes
```

### 5.2 Performance Issues

**If Loading Is Slow:**

```
Diagnosis:
├─ Check CDN cache hit rate (target: >95%)
├─ Check API response times (<500ms target)
├─ Check local DB query times (<100ms target)
├─ Profile with Android Studio Profiler

If CDN issue:
├─ Increase cache time
├─ Compress more aggressively
└─ Use smaller payloads

If API issue:
├─ Add caching at backend
├─ Optimize database queries
└─ Implement pagination

If Local DB issue:
├─ Index frequently queried columns
├─ Pagination for large result sets
└─ Consider sharding if necessary
```

---

## 6. ROLLOUT COMMUNICATION PLAN

### 6.1 Internal Communication

**To Development Team:**
- Architecture + API spec ready → Begin Phase 6
- Pilot build complete → Internal testing
- Beta launch ready → Announce to testers
- Production ready → Coordinate release

**To Leadership:**
- Weekly status updates (Pilot: weeks 1-6)
- Bi-weekly updates (Phase 7)
- Daily during production release
- Post-release metrics review

### 6.2 User Communication

**Before Release:**
- Email to beta testers: "Thank you, your feedback matters"
- FAQ: "How to migrate to new app"
- Support docs: "What's new in the app"

**At Release:**
- Play Store listing: "New native Android app"
- In-app banner: "Update to new version"
- Email: "Download the new app for better experience"

**After Release:**
- Release notes: "What's new in v1.0"
- Feedback survey: "How's the new app?"
- Monthly updates: "Improvements in v1.1, v1.2, etc."

---

## 7. SUCCESS METRICS

### 7.1 Phase 6 (Pilot) Success

| Metric | Target | Actual |
|--------|--------|--------|
| App compiles | ✅ | TBD |
| All features work | ✅ | TBD |
| Crash rate | <1% | TBD |
| Data loss | 0% | TBD |
| Offline sync | 100% | TBD |
| Device coverage | 5+ models | TBD |
| Performance | <2s load | TBD |
| User satisfaction | >4/5 | TBD |

### 7.2 Phase 7 (Full Migration) Success

| Metric | Target |
|--------|--------|
| Coverage | All 6 subjects working |
| Stability | <0.5% crash rate |
| Data integrity | 0% loss in 1000+ syncs |
| User adoption | >50% of web users try app |
| Rating | >4.5 stars on Play Store |
| Performance | <1s average load time |
| Engagement | >15 min avg session |
| Retention | >50% DAU/MAU ratio |

---

## 8. POST-LAUNCH OPTIMIZATION (Phase 8+)

### 8.1 Continuous Improvement

**Month 1:**
- Monitor crash rates daily
- Fix top reported bugs
- Optimize performance
- Gather user feedback

**Month 2-3:**
- Release v1.1 with community feedback
- Implement new features based on usage
- Improve offline experience
- Expand content (more units)

**Month 4+:**
- v1.2+: Advanced features
- Native ports for 3D labs (if needed)
- Internationalization (other languages)
- Platform-specific optimizations

---

## 9. RESOURCE ALLOCATION

### 9.1 Phase 6 (Pilot - 4-6 weeks)

```
Total Team: 5 people

Lead Architect (40% time)
├─ Oversee integration
├─ Make architecture decisions
└─ Unblock team

Android Engineer (100% time)
├─ Kotlin implementation
├─ Compose UI
├─ Offline sync
└─ Testing on devices

Backend Engineer (80% time)
├─ /api/mobile/* endpoints
├─ Native client middleware
└─ Testing

Web Engineer (20% time)
├─ Verify WebView integration
└─ Minor frontend fixes

QA Engineer (60% time)
├─ Test planning
├─ Bug reporting
└─ Device testing
```

### 9.2 Phase 7 (Full Migration - 8-12 weeks)

```
Similar allocation, with QA increased to 80%
└─ More users = more testing needed
```

---

## 10. DECISION GATES

**Gate 1: Pilot Completion**
```
Prerequisites:
├─ All pilot success criteria met
├─ <1% crash rate achieved
├─ No data loss observed
└─ Lead architect sign-off

Decision: Proceed to Phase 7?
├─ YES → Start Chemistry implementation
└─ NO → Fix issues, re-test, try again
```

**Gate 2: Phase 7 Completion**
```
Prerequisites:
├─ All 6 subjects working
├─ <0.5% crash rate
├─ 1000+ beta testers satisfied
└─ All regression tests pass

Decision: Proceed to Phase 8 Release?
├─ YES → Submit to Play Store
└─ NO → More testing, fix issues
```

**Gate 3: Play Store Release**
```
Prerequisites:
├─ App Store review passed
├─ Internal final testing passed
├─ Monitoring setup complete
└─ Rollback plan ready

Decision: Start rollout?
├─ YES → Start gradual rollout (1%)
└─ NO → Fix issues, resubmit
```

---

## NEXT STEPS

**Before Phase 6 Starts:**
1. ✅ Architecture approved (Phase 3)
2. ✅ API spec defined (Phase 3)
3. ✅ Migration plan ready (Phase 3 ← this doc)
4. ⏳ Team allocated
5. ⏳ Feature branch created
6. ⏳ Kickoff meeting scheduled

---

**STATUS:** ✅ PHASE 3 MIGRATION PLAN — COMPLETE

**Next:** Phase 4 (Backup & Checkpoint)

