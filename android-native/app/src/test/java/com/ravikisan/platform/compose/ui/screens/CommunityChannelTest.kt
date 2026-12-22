package com.ravikisan.platform.compose.ui.screens

import com.ravikisan.platform.compose.core.contract.CommunityAuthorDto
import com.ravikisan.platform.compose.core.contract.CommunityFeedPostDto
import com.ravikisan.platform.compose.ui.screens.social.PostsTab
import org.junit.Assert.assertEquals
import org.junit.Test

class CommunityChannelTest {
    @Test fun channelsUsePublisherIdentityAndPreserveSavedPosts() {
        val student = CommunityFeedPostDto(id = "a", author = CommunityAuthorDto(id = "student", fullName = "Verner AI"))
        val nature = CommunityFeedPostDto(id = "b", author = CommunityAuthorDto(id = "rn-study-assistant"))
        val page = listOf(student, nature)
        assertEquals(listOf(student), PostsTab.FEED.visible(page))
        assertEquals(listOf(nature), PostsTab.NATURE.visible(page))
        assertEquals(page, PostsTab.SAVED.visible(page))
    }
}
