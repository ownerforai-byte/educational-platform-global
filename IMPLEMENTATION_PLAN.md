# App Screen Completion & API Fixes — Implementation Plan

**Status:** Requirements ✅ | Design ✅ | Tasks (Plan Below) | Review ⏳

## Overview

The native app has 8 screens that are mostly incomplete. After login, users see "couldn't reach the server" on all screens except the login flow itself. This plan completes all 8 screens to match the website functionality.

## Implementation Plan (Priority Order)

### Phase 1: HomeScreen (Checkpoint)
**Goal:** Verify API connectivity is working

**Files to Update:**
- HomeViewModel.kt - Already has logic, needs minor updates
- HomeScreen.kt - Add error/loading/empty states using ResponsiveErrorScreen

**Key Steps:**
1. Add HomeUiState error handling
2. Use ResponsiveErrorScreen for failures
3. Show CircularProgressIndicator while loading
4. Display syllabus progress bar when loaded
5. Test /api/mobile/home, /api/mobile/syllabus, /api/mobile/progress endpoints

**Checkpoint:** Homepage loads successfully with all data visible

---

### Phase 2: NotesScreen (Study Notes)
**Goal:** Display class-organized study notes with formulas

**Files to Create:**
- NotesViewModel.kt
- NotesRepository.kt (or use existing SyllabusRepository)

**Files to Update:**
- NotesScreen.kt

**Key APIs:**
- GET /api/mobile/syllabus - get classes/subjects/units
- GET /api/ravikishan-notes - get notes list
- GET /api/notes/{class}/{subject}/{unit}/{topic} - get specific note

**Features:**
- Navigate by class → subject → unit → topic
- Display theory + formulas + examples
- Show LaTeX-rendered math
- Offline caching via Room

---

### Phase 3: PyqScreen (Past Year Questions)
**Goal:** Display exam questions with answer keys

**Files to Create:**
- PyqViewModel.kt
- PyqRepository.kt

**Files to Update:**
- PyqSubjectScreen.kt
- PyqQuestionScreen.kt (if exists)

**Key APIs:**
- GET /api/pyqs/{class}/{subject} - PYQ bank
- GET /api/pyqs/{class}/{subject}/{year} - questions by year

**Features:**
- Filter by year/subject
- Show answer keys
- Display solution steps
- Tier gating (free users see limited questions)

---

### Phase 4: QuizScreen (Mock Exams)
**Goal:** Create OMR-style mock exams

**Files to Create:**
- QuizViewModel.kt
- QuizRepository.kt

**Files to Update:**
- QuizScreen.kt
- QuizResultScreen.kt (if exists)

**Key APIs:**
- GET /api/quiz - list quizzes
- GET /api/quiz/{id} - quiz details
- POST /api/quiz/{id}/submit - submit answers

**Features:**
- Timer-based testing
- OMR (optical mark recognition) UI
- Track progress
- Show results with analytics
- Save session for resume

---

### Phase 5: PracticeScreen (Daily Practice)
**Goal:** Daily practice questions with hints

**Files to Create:**
- PracticeViewModel.kt
- PracticeRepository.kt

**Files to Update:**
- PracticeScreen.kt

**Key APIs:**
- GET /api/practice/{subject} - practice questions
- POST /api/practice/{id}/attempt - track attempts

**Features:**
- Spaced repetition
- Hints and explanations
- Difficulty progression
- Track streaks

---

### Phase 6: SearchScreen (Cross-Content Search)
**Goal:** Search across all content

**Files to Update:**
- SearchViewModel.kt (already exists)
- SearchScreen.kt

**Key APIs:**
- GET /api/search?q=... - search endpoint
- Results grouped by: notes, questions, quizzes, topics

**Features:**
- Debounced search input
- Result previews
- Local cache fallback
- Recent searches

---

### Phase 7: ProfileScreen (Account Management)
**Goal:** User profile and settings

**Files to Update:**
- ProfileViewModel.kt (already exists)
- ProfileScreen.kt

**Key APIs:**
- GET /api/auth/me - user profile
- GET /api/achievements - badges/awards
- GET /api/billing - subscription status

**Features:**
- Display profile info
- Achievements/badges
- Billing status
- Logout

---

### Phase 8: CommunityScreen (Social Features)
**Goal:** Social feed and discussions

**Files to Create:**
- CommunityViewModel.kt
- CommunityRepository.kt

**Files to Update:**
- CommunityScreen.kt

**Key APIs:**
- GET /api/community - feed
- GET /api/posts - posts
- POST /api/posts - create post
- POST /api/comments - add comment

**Features:**
- Infinite scroll feed
- Post creation
- Comments and engagement
- Notifications integration

---

## Common Patterns for All Screens

### ViewModel Pattern
\\\kotlin
data class ScreenUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val data: T? = null,
    val empty: Boolean = false,
)

@HiltViewModel
class ScreenViewModel @Inject constructor(
    private val api: RnApi,
    private val repository: Repository,
) : ViewModel() {
    private val _state = MutableStateFlow(ScreenUiState())
    val state: StateFlow<ScreenUiState> = _state.asStateFlow()
    
    fun load() {
        _state.value = _state.value.copy(loading = true, error = null)
        viewModelScope.launch {
            runCatching {
                repository.load() // or api.getSomething()
            }.onSuccess { data ->
                _state.value = _state.value.copy(
                    loading = false,
                    data = data,
                    empty = data.isEmpty()
                )
            }.onFailure { error ->
                _state.value = _state.value.copy(
                    loading = false,
                    error = error.message ?: "Unknown error"
                )
            }
        }
    }
}
\\\

### UI Pattern
\\\kotlin
@Composable
fun ScreenComposable(
    onNavigate: (route: String) -> Unit,
    viewModel: ScreenViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    
    Column(Modifier.fillMaxSize()) {
        when {
            state.loading -> LoadingState()
            state.error != null -> ResponsiveErrorScreen(
                errorType = ErrorType.GENERIC,
                customMessage = state.error,
                onRetry = viewModel::load,
                onGoHome = { onNavigate("home") }
            )
            state.empty -> EmptyState()
            state.data != null -> SuccessState(state.data, onNavigate)
        }
    }
}

@Composable
private fun LoadingState() {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            CircularProgressIndicator()
            Spacer(Modifier.height(16.dp))
            Text("Loading...")
        }
    }
}

@Composable
private fun EmptyState() {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Text("No data found", style = MaterialTheme.typography.bodyLarge)
    }
}
\\\

---

## Error Handling Strategy

**All screens use ResponsiveErrorScreen with:**

1. **Network Error** (ErrorType.NETWORK)
   - Show retry button
   - Suggest checking internet connection

2. **Auth Error** (ErrorType.AUTH) 
   - Show re-login prompt
   - Redirect to login after retry

3. **Not Found** (ErrorType.NOT_FOUND)
   - Show go back / go home buttons
   - Message: "Content not found"

4. **Server Error** (ErrorType.SERVER)
   - Show retry button
   - Message: "Server error, try again later"

5. **Generic Error** (ErrorType.GENERIC)
   - Show retry button
   - Custom error message

---

## Testing Checklist

For each screen:
- [ ] Loads data successfully on first open
- [ ] Shows loading spinner while fetching
- [ ] Handles network errors with retry button
- [ ] Handles 401 (session expired) → redirects to login
- [ ] Handles 404 (not found) → shows empty state
- [ ] Shows cached data when offline
- [ ] No duplicate API calls on recomposition
- [ ] Pagination works (if applicable)
- [ ] Touch targets > 48dp
- [ ] Text is readable (contrast > 4.5:1)

---

## Timeline

- **Phase 1 (HomeScreen):** 2-3 hours → verify API works
- **Phase 2-3 (Notes, PYQ):** 4-6 hours → core content
- **Phase 4-5 (Quiz, Practice):** 4-6 hours → interactive features
- **Phase 6-8 (Search, Profile, Community):** 4-6 hours → discovery + social

**Total:** ~18-24 hours to complete all screens

---

## Success Criteria

✅ All 8 screens load data from APIs successfully
✅ No "couldn't reach the server" errors (all handled with ResponsiveErrorScreen)
✅ Offline mode works with Room-cached data
✅ Error states have actionable retry buttons
✅ App behaves like website (same data, same features)
✅ Performance: <2s load on 3G, >55 FPS scrolling

---

**Next Step:** Start with Phase 1 (HomeScreen) to verify API connectivity works, then proceed to other screens.
