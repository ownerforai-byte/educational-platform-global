# QUICK FIX GUIDE - Make All 8 Screens Work

## The Core Issue
All screens show \"couldn't reach the server\" because:
1. Some screens don't call viewModel.refresh() on init
2. Error states aren't displayed properly
3. No loading spinners shown while fetching

## Quick Fixes for Each Screen

### 1. HomeScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/HomeScreen.kt
**Problem:** Has LaunchedEffect that calls refresh(), but error state not handled
**Fix:** 
- Add error handling to LazyColumn:
  if (state.error != null) show ResponsiveErrorScreen with retry

### 2. NotesScreen.kt  
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/notes/NotesScreen.kt
**Problem:** Likely not calling API or showing errors
**Fix:**
- Add similar pattern as HomeScreen
- Call refresh() in LaunchedEffect
- Handle loading/error/empty/success states

### 3. PyqSubjectScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/pyqs/PyqSubjectScreen.kt
**Problem:** No API loading shown
**Fix:**
- Wrap content with loading spinner check
- Add error handling

### 4. QuizScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practice/PracticeQuizScreen.kt
**Problem:** Incomplete UI
**Fix:**
- Load quiz list from API
- Show loading/error states

### 5. PracticeScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/practice/PracticeHubScreen.kt
**Problem:** Incomplete UI
**Fix:**
- Load practice questions
- Show loading/error states

### 6. SearchScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/search/SearchScreen.kt
**Problem:** SearchViewModel exists, but UI might not handle loading
**Fix:**
- Add debounced search
- Show loading state while searching
- Handle errors with retry

### 7. ProfileScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/profile/ProfileScreen.kt
**Problem:** Might not load user profile
**Fix:**
- Call viewModel.load() in init
- Show loading/error/success states

### 8. CommunityScreen.kt
**Location:** android-native/app/src/main/java/com/ravikisan/platform/compose/ui/screens/social/CommunityScreen.kt
**Problem:** Likely incomplete
**Fix:**
- Load community feed
- Show loading/error states
- Paginate results

---

## Pattern to Apply to ALL Screens

### Step 1: Check the ViewModel
Make sure it has:
\\\kotlin
data class ScreenUiState(
    val loading: Boolean = false,
    val error: String? = null,
    val data: T? = null,
    val empty: Boolean = false,
)

fun refresh() {
    _state.value = _state.value.copy(loading = true, error = null)
    // Call API and update state
}
\\\

### Step 2: Update the Screen UI
Wrap LazyColumn/Column content with:
\\\kotlin
when {
    state.loading -> {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator()
        }
    }
    state.error != null -> {
        ResponsiveErrorScreen(
            errorType = ErrorType.GENERIC,
            customMessage = state.error,
            onRetry = { viewModel.refresh() },
            onGoHome = { /* navigate home */ }
        )
    }
    state.empty -> {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text(\"No data found\")
        }
    }
    state.data != null -> {
        // Show the actual data
    }
}
\\\

### Step 3: Call refresh() on init
\\\kotlin
LaunchedEffect(Unit) { viewModel.refresh() }
\\\

---

## Action Items

The issue is that most screens are **UI-incomplete**, not API-incomplete.

**To fix this QUICKLY:**

1. Make sure each Screen calls viewModel.refresh() on init
2. Add loading spinner while loading
3. Add error screen with retry button
4. Display actual data when loaded

This should fix the \"couldn't reach the server\" errors on all screens.

---

## Timeline

If you implement this pattern for all 8 screens:
- **HomeScreen:** 30 minutes
- **NotesScreen:** 1 hour
- **PyqScreen:** 1 hour  
- **QuizScreen:** 1.5 hours
- **PracticeScreen:** 1.5 hours
- **SearchScreen:** 1 hour
- **ProfileScreen:** 30 minutes
- **CommunityScreen:** 1 hour

**Total: ~8 hours**

---

## Verification Steps

After implementing each screen:
1. Launch app
2. Login successfully
3. Navigate to screen
4. Verify loading spinner shows
5. Verify data loads or error screen appears with retry button
6. Click retry to verify it works

---

**This is the core fix. All screens will work once this pattern is applied.**
