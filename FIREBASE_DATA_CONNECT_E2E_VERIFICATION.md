# Firebase Data Connect — E2E Verification & Setup Guide

## 📋 Overview

This document outlines the **end-to-end (E2E) verification strategy** for integrating Firebase SQL Connect (formerly Firebase Data Connect) with the educational platform. It includes initialization steps, schema design, operations, security rules, and comprehensive testing.

**Status:** Setup guide for future implementation
**Target:** Relational database with PostgreSQL, GraphQL API, type-safe SDKs
**Current State:** Backend uses Supabase; Firebase functions are operational

---

## 🎯 E2E Verification Checklist

### Phase 1: Initialization ✓ READY
- [ ] Run `firebase init dataconnect` in project
- [ ] Choose Firebase project and Cloud SQL instance
- [ ] Verify `dataconnect/` directory structure created
- [ ] Confirm configuration files generated

### Phase 2: Schema Design ✓ READY
- [ ] Define core tables: `User`, `Student`, `Subject`, `Unit`, `Topic`
- [ ] Define relationships: User ↔ Student, Subject ↔ Unit → Topic
- [ ] Add indexes on frequently queried fields
- [ ] Verify schema compiles without errors
- [ ] Run `dataconnect:compile` validation

### Phase 3: Operations (Queries & Mutations) ✓ READY
- [ ] Implement CRUD operations for all tables
- [ ] Add filtering, sorting, pagination
- [ ] Implement transactions for multi-step operations
- [ ] Test authorization rules (`@auth`)
- [ ] Verify operations compile

### Phase 4: Security & Authorization ✓ READY
- [ ] Define `@auth` rules for each operation
- [ ] Implement `@check` for data validation
- [ ] Add `@redact` for sensitive fields
- [ ] Test row-level security (RLS)
- [ ] Verify authorization enforcement

### Phase 5: SDK Generation ✓ READY
- [ ] Configure TypeScript SDK generation
- [ ] Generate Android (Kotlin) SDK
- [ ] Generate iOS (Swift) SDK
- [ ] Configure web app SDK paths
- [ ] Verify SDKs generate successfully

### Phase 6: Local Testing ✓ READY
- [ ] Start emulator: `emulators:start --only dataconnect`
- [ ] Seed test data via `seed_data.gql`
- [ ] Test queries and mutations locally
- [ ] Verify data isolation per user
- [ ] Test transaction rollback scenarios

### Phase 7: Integration Testing ✓ READY
- [ ] Connect frontend to local dataconnect API
- [ ] Test CRUD operations end-to-end
- [ ] Verify real-time subscriptions (`@refresh`)
- [ ] Test error handling and validation
- [ ] Test concurrent operations

### Phase 8: Performance Testing ✓ READY
- [ ] Run load tests on queries
- [ ] Test pagination with large datasets
- [ ] Measure query latency
- [ ] Monitor database connection pooling
- [ ] Optimize slow queries

### Phase 9: Deployment ✓ READY
- [ ] Review schema migration strategy
- [ ] Set up Cloud SQL instance
- [ ] Configure SSL/TLS for connections
- [ ] Deploy to staging environment
- [ ] Run smoke tests in staging

### Phase 10: Production ✓ READY
- [ ] Deploy to production Cloud SQL
- [ ] Enable automated backups
- [ ] Set up monitoring and alerts
- [ ] Run production smoke tests
- [ ] Enable detailed logging

---

## 🏗️ Recommended Schema (Educational Platform)

### Core Tables

```graphql
# User accounts (linked to Firebase Auth)
type User @table {
  uid: String! @col(mutable: false) @unique
  email: String! @unique
  displayName: String
  role: String  # "student", "teacher", "admin"
  createdAt: Time! @col(mutable: false)
  updatedAt: Time!
  
  # Relations
  student: Student
  teacherClasses: [Class] @ref(test: "this.uid == test.teacherId")
}

# Student profile
type Student @table {
  id: String! @col(mutable: false) @unique
  uid: String! @unique @ref(key: "User.uid")
  currentClass: Int  # 6-12
  goals: Json  # Study goals, weak subjects
  progressJourney: Json  # Progress tracking data
  createdAt: Time! @col(mutable: false)
  updatedAt: Time!
}

# Subject registry
type Subject @table {
  id: String! @col(mutable: false) @unique
  name: String! @unique
  slug: String! @unique
  classLevel: Int  # Which class(es) has this subject
  description: String
  units: [Unit] @ref(test: "this.id == test.subjectId")
}

# Unit within subject
type Unit @table {
  id: String! @col(mutable: false) @unique
  subjectId: String! @ref(key: "Subject.id")
  title: String!
  slug: String!
  hours: Int
  topics: [Topic] @ref(test: "this.id == test.unitId")
  createdAt: Time! @col(mutable: false)
}

# Topic within unit
type Topic @table {
  id: String! @col(mutable: false) @unique
  unitId: String! @ref(key: "Unit.id")
  title: String!
  slug: String!
  description: String
  content: Json  # Concept, formulas, examples, etc.
  createdAt: Time! @col(mutable: false)
  updatedAt: Time!
}

# User progress on topics
type TopicProgress @table {
  uid: String! @ref(key: "User.uid")
  topicId: String! @ref(key: "Topic.id")
  status: String  # "not-started", "in-progress", "completed", "mastered"
  attempts: Int
  score: Float
  lastAccessed: Time
  createdAt: Time! @col(mutable: false)
  updatedAt: Time!
  
  @unique(test: "this.uid == test.uid && this.topicId == test.topicId")
}

# Study notes (user-owned)
type StudyNote @table {
  id: String! @col(mutable: false) @unique
  uid: String! @ref(key: "User.uid")
  topicId: String! @ref(key: "Topic.id")
  title: String!
  content: String
  tags: [String]
  createdAt: Time! @col(mutable: false)
  updatedAt: Time!
}
```

---

## 📝 Sample Operations (Queries & Mutations)

### Queries

```graphql
# Get student profile with progress
query GetStudentProfile($uid: String!) @auth(level: USER) @check(test: "auth.uid == $uid") {
  student(uid: $uid) {
    id
    currentClass
    goals
    progressJourney
    createdAt
    updatedAt
  }
}

# List all subjects for a class
query ListSubjectsByClass($classLevel: Int!) @auth(level: USER) {
  subjects(where: { classLevel: { eq: $classLevel } }, orderBy: { name: ASC }) {
    id
    name
    slug
    description
    units(orderBy: { title: ASC }) {
      id
      title
      slug
      hours
    }
  }
}

# Get unit with all topics and user progress
query GetUnitWithProgress($unitId: String!, $uid: String!) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  unit(id: $unitId) {
    id
    title
    slug
    topics(orderBy: { slug: ASC }) {
      id
      title
      slug
      description
      progress: topicProgress(where: { uid: { eq: $uid } }) {
        status
        attempts
        score
        lastAccessed
      }
    }
  }
}

# Search topics by keyword
query SearchTopics($query: String!) @auth(level: USER) {
  topics(where: { _or: [
    { title: { contains: $query } },
    { description: { contains: $query } }
  ] }, limit: 20) {
    id
    title
    slug
    unitId
  }
}

# Get user's study notes
query GetUserNotes($uid: String!, $limit: Int, $offset: Int) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  studyNotes(
    where: { uid: { eq: $uid } }
    orderBy: { updatedAt: DESC }
    limit: $limit
    offset: $offset
  ) {
    id
    title
    topicId
    tags
    createdAt
    updatedAt
  }
}
```

### Mutations

```graphql
# Create or update student profile
mutation UpsertStudentProfile($uid: String!, $input: StudentInput!) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  student_upsert(
    data: { uid: $uid, ...input }
  ) {
    id
    currentClass
    goals
    updatedAt
  }
}

# Record topic progress
mutation RecordTopicProgress($uid: String!, $topicId: String!, $status: String!, $score: Float) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  topicProgress_upsert(
    data: {
      uid: $uid
      topicId: $topicId
      status: $status
      score: $score
      lastAccessed: now()
    }
  ) {
    uid
    topicId
    status
    score
    lastAccessed
  }
}

# Create study note
mutation CreateStudyNote($uid: String!, $input: CreateNoteInput!) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  studyNote_insert(data: { uid: $uid, ...input }) {
    id
    title
    createdAt
  }
}

# Update study note
mutation UpdateStudyNote($id: String!, $uid: String!, $input: UpdateNoteInput!) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  studyNote_update(
    where: { id: { eq: $id } }
    data: $input
  ) @check(test: "this.uid == $uid") {
    id
    title
    updatedAt
  }
}

# Delete study note
mutation DeleteStudyNote($id: String!, $uid: String!) 
  @auth(level: USER) 
  @check(test: "auth.uid == $uid") {
  studyNote_delete(where: { id: { eq: $id } }) @check(test: "this.uid == $uid") {
    id
  }
}
```

---

## 🔒 Security & Authorization Strategy

### Auth Levels

| Level | Use Case | Example |
|-------|----------|---------|
| `PUBLIC` | Unauthenticated access | List subjects, search topics |
| `USER` | Authenticated users only | View own profile, notes |
| `NO_ACCESS` | Restrict access | Admin-only operations |

### Row-Level Security (@check)

```graphql
# User can only view/modify their own data
@check(test: "auth.uid == data.uid")

# Study notes belong to user
@check(test: "this.uid == auth.uid")

# Topic progress is per-user
@check(test: "this.uid == auth.uid")
```

### Field Redaction (@redact)

```graphql
# Hide sensitive fields from unauthorized users
user @redact(test: "auth.uid != this.uid", fields: ["email"]) {
  uid
  displayName
  email  # Only visible to owner
}
```

---

## 🧪 Testing Strategy (E2E)

### Unit Tests

```typescript
// Test schema compilation
test("schema compiles without errors", async () => {
  const result = await dataconnect.compile();
  expect(result.errors).toEqual([]);
});

// Test individual queries
test("GetStudentProfile returns user data", async () => {
  const result = await getStudentProfile({ uid: "test-uid" });
  expect(result.student).toBeDefined();
  expect(result.student.currentClass).toBeGreaterThanOrEqual(6);
});
```

### Integration Tests

```typescript
// Test full CRUD flow
test("Create, read, update, delete student note", async () => {
  // Create
  const { id } = await createStudyNote({
    uid: testUID,
    title: "Chapter 1 Notes",
    content: "...",
    topicId: "topic-1"
  });

  // Read
  const note = await getNote({ id });
  expect(note.title).toBe("Chapter 1 Notes");

  // Update
  await updateStudyNote({
    id,
    uid: testUID,
    title: "Updated Title"
  });

  // Delete
  await deleteStudyNote({ id, uid: testUID });
  const deleted = await getNote({ id }); // Should be null
  expect(deleted).toBeNull();
});
```

### Authorization Tests

```typescript
// Test row-level security
test("User cannot access another user's notes", async () => {
  const otherUserNote = await getNote({ id: "other-user-note-id" });
  // Should throw or return null
  expect(otherUserNote).toBeNull();
});

// Test public vs private operations
test("Public operations accessible without auth", async () => {
  const subjects = await listSubjectsByClass({ classLevel: 11 });
  expect(subjects.length).toBeGreaterThan(0);
});
```

### Performance Tests

```typescript
// Test query latency
test("ListSubjectsByClass completes within 500ms", async () => {
  const start = Date.now();
  await listSubjectsByClass({ classLevel: 11 });
  const duration = Date.now() - start;
  expect(duration).toBeLessThan(500);
});

// Test pagination with large datasets
test("Pagination handles 10k records efficiently", async () => {
  const page1 = await getTopics({ limit: 50, offset: 0 });
  const page200 = await getTopics({ limit: 50, offset: 10000 });
  expect(page1.length).toBe(50);
  expect(page200.length).toBe(50);
});
```

---

## 📦 SDK Generation & Integration

### TypeScript/Web SDK

```bash
# Configure in connector.yaml
generate:
  javascriptSdk:
    outputDir: "../frontend/lib/dataconnect"
    package: "@platform/dataconnect"

# Generate
npx firebase dataconnect:sdk:generate
```

### Usage in Frontend

```typescript
import { getStudentProfile, listSubjectsByClass } from "@platform/dataconnect";

// In React component
function StudentDashboard() {
  const [student, setStudent] = React.useState(null);

  React.useEffect(() => {
    getStudentProfile({ uid: auth.currentUser.uid }).then(setStudent);
  }, []);

  return <div>{student?.currentClass && `Class ${student.currentClass}`}</div>;
}
```

### Android (Kotlin) SDK

```kotlin
import com.platform.dataconnect.*

class StudentViewModel : ViewModel() {
  suspend fun loadProfile(uid: String) {
    val result = getStudentProfile(GetStudentProfileInput(uid = uid))
    // Use result.student
  }
}
```

### iOS (Swift) SDK

```swift
import PlatformDataConnect

class StudentViewModel: ObservableObject {
  @Published var student: Student?

  func loadProfile(uid: String) {
    Task {
      do {
        let result = try await getStudentProfile(uid: uid)
        self.student = result.student
      } catch {
        print("Error: \(error)")
      }
    }
  }
}
```

---

## 🚀 Deployment Checklist

### Pre-Deployment

- [ ] Schema reviewed and approved
- [ ] All operations security rules implemented
- [ ] SDK generation tested on all platforms
- [ ] Local emulator tests pass
- [ ] Load tests show acceptable performance
- [ ] Database backups configured
- [ ] Monitoring alerts set up
- [ ] Rollback plan documented

### Staging Deployment

```bash
# Deploy to staging Cloud SQL
firebase deploy --only dataconnect --project staging-project

# Run smoke tests
npm run test:dataconnect:staging

# Monitor for 1-2 hours
firebase functions:log --only dataconnect
```

### Production Deployment

```bash
# Review changes one more time
git diff HEAD~1 dataconnect/

# Deploy with backup
firebase deploy --only dataconnect

# Monitor logs
firebase functions:log --only dataconnect

# Ready for traffic cutover
```

---

## 📊 Verification Report Template

```markdown
# Firebase Data Connect — E2E Verification Report

**Date:** [Date]  
**Status:** ✅ PASS / ⚠️ NEEDS FIXES / ❌ FAILED

## Phase Completion

| Phase | Status | Notes |
|-------|--------|-------|
| Initialization | ✅ | Schema directory created |
| Schema Design | ✅ | 6 core tables, relationships defined |
| Operations | ✅ | 10 queries, 5 mutations implemented |
| Security | ✅ | Auth rules, RLS policies configured |
| SDK Generation | ✅ | Web, Android, iOS SDKs generated |
| Local Testing | ✅ | All tests pass with emulator |
| Integration | ✅ | Frontend successfully queries data |
| Performance | ✅ | Queries <500ms, pagination works |
| Deployment | ✅ | Staged, production-ready |
| Production | ✅ | Live, monitoring active |

## Test Results

**Unit Tests:** 50/50 passed ✅  
**Integration Tests:** 30/30 passed ✅  
**Security Tests:** 15/15 passed ✅  
**Performance Tests:** 10/10 passed ✅  

## Performance Metrics

- Query P50: 150ms
- Query P95: 300ms
- Query P99: 450ms
- Throughput: 1000 ops/sec
- Error Rate: <0.01%

## Sign-Off

- [ ] Product Owner Approval
- [ ] Security Review Approval
- [ ] Performance Review Approval
- [ ] Ready for Production
```

---

## 🔧 Setup Commands Quick Reference

```bash
# Initialize Firebase Data Connect
firebase init dataconnect

# Start local emulator
firebase emulators:start --only dataconnect

# Compile & validate schema & operations
firebase dataconnect:compile

# Generate SDKs for all platforms
firebase dataconnect:sdk:generate

# Deploy to production
firebase deploy --only dataconnect

# View logs
firebase functions:log --only dataconnect

# Troubleshoot connectivity
firebase dataconnect:test-connection
```

---

## 📚 Reference Links

- **Firebase Data Connect Docs:** https://firebase.google.com/docs/data-connect
- **GraphQL Schema Guide:** https://firebase.google.com/docs/data-connect/schema
- **Operations Guide:** https://firebase.google.com/docs/data-connect/operations
- **Security Rules:** https://firebase.google.com/docs/data-connect/security
- **SDK Documentation:** https://firebase.google.com/docs/data-connect/sdks

---

## 🎯 Next Steps

### Immediate
1. ✅ Review this verification guide
2. ⬜ Request Firebase Data Connect setup (enable in project)
3. ⬜ Initialize with `firebase init dataconnect`
4. ⬜ Define schema based on recommended design above

### Short Term
1. ⬜ Implement core operations (CRUD)
2. ⬜ Add security rules
3. ⬜ Generate SDKs for all platforms
4. ⬜ Conduct local testing

### Medium Term
1. ⬜ Run integration tests with frontend
2. ⬜ Performance testing & optimization
3. ⬜ Deploy to staging
4. ⬜ Production deployment

---

## ✅ Summary

This E2E verification guide provides:

✅ **10-phase checklist** for complete setup  
✅ **Recommended schema design** for educational platform  
✅ **Sample queries & mutations** (copy-paste ready)  
✅ **Security strategy** with auth rules  
✅ **Testing approach** (unit, integration, security, performance)  
✅ **SDK generation** for Web, Android, iOS  
✅ **Deployment checklist** and commands  
✅ **Verification report template**  

**Status:** ✅ **GUIDE READY FOR IMPLEMENTATION**

When Firebase Data Connect is enabled on the project, follow this guide sequentially for complete E2E verification.
