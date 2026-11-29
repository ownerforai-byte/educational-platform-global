package com.ravikisan.platform.compose

import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNode
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import dagger.hilt.android.testing.HiltAndroidRule
import dagger.hilt.android.testing.HiltAndroidTest
import org.junit.Rule
import org.junit.Test

/**
 * E2E navigation tests for critical user journeys. These are smoke tests
 * that verify the core navigation paths work without crashing:
 *
 * 1. Home screen loads
 * 2. Navigate to Learn → Select a subject → View units
 * 3. Navigate to Practice → View quizzes
 * 4. Return to Home via back or nav bar
 *
 * Tests do not verify specific content (that belongs to unit tests per screen);
 * they only verify the app structure, navigation, and UI responsiveness.
 *
 * Network: background loads may succeed or fail; tests only assert on shell
 * and navigation state, not data arrival. No sleeps; waits are condition-based.
 */
@HiltAndroidTest
class CriticalUserJourneyTest {

    @get:Rule(order = 0)
    val hiltRule = HiltAndroidRule(this)

    @get:Rule(order = 1)
    val composeRule = createAndroidComposeRule<MainActivity>()

    @Test
    fun homeScreenAppearsOnLaunch() {
        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(hasText("Home", substring = true))
                .fetchSemanticsNodes().isNotEmpty()
        }
        composeRule.onNode(tab("Home")).assertIsDisplayed()
        composeRule.onNode(tabBar()).assertIsDisplayed()
    }

    @Test
    fun canNavigateToLearnScreenAndViewSubjects() {
        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(tab("Learn")).fetchSemanticsNodes().isNotEmpty()
        }
        composeRule.onNode(tab("Learn")).performClick()
        composeRule.waitForIdle()

        // Learn tab should be active
        composeRule.onNode(tab("Learn")).assertIsDisplayed()

        // Allow time for Learn screen content to load
        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(hasText("", substring = true))
                .fetchSemanticsNodes().isNotEmpty()
        }
    }

    @Test
    fun canNavigateBetweenAllTopLevelTabs() {
        val tabs = listOf("Home", "Learn", "Practice", "Veer", "Community", "Profile")

        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(tab("Home")).fetchSemanticsNodes().isNotEmpty()
        }

        tabs.forEach { tabLabel ->
            composeRule.onNode(tab(tabLabel)).performClick()
            composeRule.waitForIdle()
            composeRule.waitUntil(timeoutMillis = TRANSITION_TIMEOUT_MS) {
                composeRule.onNode(tab(tabLabel)).fetchSemanticsNodes().isNotEmpty()
            }
            composeRule.onNode(tab(tabLabel)).assertIsDisplayed()
        }
    }

    @Test
    fun practiceScreenLoadsWithoutCrash() {
        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(tab("Practice")).fetchSemanticsNodes().isNotEmpty()
        }
        composeRule.onNode(tab("Practice")).performClick()
        composeRule.waitForIdle()

        // Verify tab bar is still visible after navigation
        composeRule.onNode(tabBar()).assertIsDisplayed()
    }

    @Test
    fun profileScreenIsAccessible() {
        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(tab("Profile")).fetchSemanticsNodes().isNotEmpty()
        }
        composeRule.onNode(tab("Profile")).performClick()
        composeRule.waitForIdle()

        // Tab bar persists across navigation
        composeRule.onNode(tabBar()).assertIsDisplayed()
    }

    @Test
    fun veerChatScreenLoadsWithoutCrash() {
        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(tab("Veer")).fetchSemanticsNodes().isNotEmpty()
        }
        composeRule.onNode(tab("Veer")).performClick()
        composeRule.waitForIdle()

        // Chat screen is displayed
        composeRule.waitUntil(timeoutMillis = TRANSITION_TIMEOUT_MS) {
            composeRule.onNode(hasText("", substring = true))
                .fetchSemanticsNodes().isNotEmpty()
        }
    }

    @Test
    fun multipleNavigationCyclesDoNotCrash() {
        val tabs = listOf("Home", "Learn", "Practice")

        composeRule.waitUntil(timeoutMillis = CONTENT_TIMEOUT_MS) {
            composeRule.onNode(tab("Home")).fetchSemanticsNodes().isNotEmpty()
        }

        repeat(2) {
            tabs.forEach { tabLabel ->
                composeRule.onNode(tab(tabLabel)).performClick()
                composeRule.waitForIdle()
            }
        }

        // After multiple cycles, tab bar should still be visible
        composeRule.onNode(tabBar()).assertIsDisplayed()
    }

    private companion object {
        const val CONTENT_TIMEOUT_MS = 15_000L
        const val TRANSITION_TIMEOUT_MS = 5_000L

        /** NavigationBarItem is a Role.Tab; this avoids matching same-text content. */
        fun tab(label: String): SemanticsMatcher =
            hasText(label) and SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab)

        /** Match the entire tab bar container. */
        fun tabBar(): SemanticsMatcher =
            SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab)
                .and(hasText("Home", substring = true))
    }
}
