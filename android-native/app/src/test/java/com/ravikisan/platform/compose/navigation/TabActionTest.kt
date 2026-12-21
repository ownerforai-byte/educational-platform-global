package com.ravikisan.platform.compose.navigation

import org.junit.Assert.assertEquals
import org.junit.Test

class TabActionTest {
    @Test fun repeatedTapAtRootDoesNotAddHistory() {
        assertEquals(TabAction.Stay, tabAction("home", "home", "home"))
    }

    @Test fun reselectingParentFromDetailReturnsToRoot() {
        assertEquals(TabAction.ReturnToRoot, tabAction("community/chat", "community", "community"))
        assertEquals(TabAction.ReturnToRoot, tabAction("settings", "profile", "profile"))
    }

    @Test fun switchingTabsAndLeavingUnassignedPagesPreservesHistory() {
        assertEquals(TabAction.Switch, tabAction("settings", "profile", "subjects"))
        assertEquals(TabAction.Switch, tabAction("search", null, "home"))
    }
}
