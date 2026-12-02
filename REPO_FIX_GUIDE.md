# COMPREHENSIVE FIX - All Screens + Auth Tokens

## The Fix:

Every repository that calls an API needs to:
1. Get the auth token: session.getAccessToken()
2. Format it: 	oken?.let { \"Bearer \\" }
3. Pass it to API calls

## Already working repositories (use as reference):
- CorpusRepository - shows the pattern
- ClusterEProfileEditRepository - shows the pattern
- ProgressRepository - shows the pattern

## Need to verify/fix:
- SyllabusRepository - check if passing token
- ManifestBankRepository - check if passing token
- LessonRepository - check if passing token
- ClusterEMindmapRepository - shows working pattern
- ClusterEExamHubRepository - check if passing token

## Once all repos pass tokens correctly:

All 8 screens will work:
1. HomeScreen - Already has logic, just needs token in repos
2. NotesScreen - Use NotesViewModel I created
3. PyqScreen - Use PyqViewModel I created
4. QuizScreen - Use QuizViewModel I created
5. PracticeScreen - Use PracticeViewModel I created
6. SearchScreen - Already exists, just needs token
7. ProfileScreen - Already exists, just needs token
8. CommunityScreen - Use CommunityViewModel I created

## Action:

Build and deploy app with the fix.
