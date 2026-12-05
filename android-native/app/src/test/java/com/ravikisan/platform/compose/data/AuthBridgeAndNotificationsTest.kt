package com.ravikisan.platform.compose.data

import com.google.android.gms.common.api.CommonStatusCodes
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.network.AppWebBridgeHandoff
import com.ravikisan.platform.compose.data.auth.GoogleSignInManager
import com.ravikisan.platform.compose.data.auth.GoogleSignInResult
import com.ravikisan.platform.compose.data.fcm.AppNotificationHelper
import com.ravikisan.platform.compose.ui.components.web.buildNativeBridgeJs
import com.ravikisan.platform.compose.ui.components.web.encodeUserForWebBridge
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AuthBridgeAndNotificationsTest {

    @Test
    fun `encodeUserForWebBridge preserves pro plan, premiumStatus, and credits from UserDto`() {
        val proUser = UserDto(
            id = "uid-pro",
            email = "pro@example.com",
            fullName = "Pro Student",
            role = "member",
            plan = "pro",
            premiumStatus = true,
            credits = 50,
            creditsLimit = 50,
        )
        val parsed = Json.parseToJsonElement(encodeUserForWebBridge(proUser)).jsonObject
        assertEquals("uid-pro", parsed["id"]?.jsonPrimitive?.content)
        assertEquals("pro", parsed["plan"]?.jsonPrimitive?.content)
        assertEquals(true, parsed["premiumStatus"]?.jsonPrimitive?.boolean)
        assertEquals(50, parsed["credits"]?.jsonPrimitive?.int)
        assertEquals(50, parsed["creditsLimit"]?.jsonPrimitive?.int)
    }

    @Test
    fun `encodeUserForWebBridge promotes premiumStatus users without explicit pro plan to plus`() {
        val plusUser = UserDto(
            id = "uid-plus",
            email = "plus@example.com",
            role = "member",
            plan = null,
            premiumStatus = true,
            sparkBalance = 25,
        )
        val parsed = Json.parseToJsonElement(encodeUserForWebBridge(plusUser)).jsonObject
        assertEquals("plus", parsed["plan"]?.jsonPrimitive?.content)
        assertEquals(true, parsed["premiumStatus"]?.jsonPrimitive?.boolean)
        assertEquals(25, parsed["credits"]?.jsonPrimitive?.int)
    }

    @Test
    fun `buildNativeBridgeJs includes nativeUserJson session sync when provided`() {
        val userJson = encodeUserForWebBridge(
            UserDto(id = "u1", email = "a@b.com", role = "member", plan = "pro", premiumStatus = true),
        )
        val js = buildNativeBridgeJs(isDark = true, nativeUid = "u1", nativeUserJson = userJson)
        assertTrue(js.contains("window.__RN_NATIVE_ANDROID__=true;"))
        assertTrue(js.contains("rvk:session"))
        assertTrue(js.contains("expiresAt:Date.now()+3600000"))
        assertTrue(js.contains("savedAt:Date.now()"))
    }

    @Test
    fun `AppWebBridgeHandoff sanitizePath rejects external or protocol-relative redirects`() {
        assertEquals("/pdfs", AppWebBridgeHandoff.sanitizePath("/pdfs"))
        assertEquals("/pdfs", AppWebBridgeHandoff.sanitizePath("pdfs"))
        assertEquals("/home", AppWebBridgeHandoff.sanitizePath("//evil.example/x"))
        assertEquals("/home", AppWebBridgeHandoff.sanitizePath("https://evil.example/x"))
        assertEquals("/home", AppWebBridgeHandoff.sanitizePath(""))
    }

    @Test
    fun `GoogleSignInManager maps 12502 and 12500 and DEVELOPER_ERROR to FallbackNeeded`() {
        assertTrue(GoogleSignInManager.mapGoogleApiStatusCode(12502) is GoogleSignInResult.FallbackNeeded)
        assertTrue(GoogleSignInManager.mapGoogleApiStatusCode(12500) is GoogleSignInResult.FallbackNeeded)
        assertTrue(
            GoogleSignInManager.mapGoogleApiStatusCode(CommonStatusCodes.DEVELOPER_ERROR)
                is GoogleSignInResult.FallbackNeeded,
        )
        assertEquals(
            GoogleSignInResult.Cancelled,
            GoogleSignInManager.mapGoogleApiStatusCode(12501),
        )
        assertEquals(
            GoogleSignInResult.Cancelled,
            GoogleSignInManager.mapGoogleApiStatusCode(CommonStatusCodes.CANCELED),
        )
    }

    @Test
    fun `resolvePostLoginPlanAndFeatureSpecs includes plan upgrade only for non-pro non-owner`() {
        val memberSpecs = AppNotificationHelper.resolvePostLoginPlanAndFeatureSpecs(
            UserDto(id = "u1", role = "member", plan = "member"),
            featureIndex = 0,
        )
        assertEquals(2, memberSpecs.size)
        assertEquals("plan_upgrade", memberSpecs[0].kind)
        assertEquals("/plans", memberSpecs[0].navigateTo)
        assertEquals("feature_ai_veer", memberSpecs[1].kind)

        val proSpecs = AppNotificationHelper.resolvePostLoginPlanAndFeatureSpecs(
            UserDto(id = "u2", role = "member", plan = "pro"),
            featureIndex = 1,
        )
        assertEquals(1, proSpecs.size)
        assertFalse(proSpecs.any { it.kind == "plan_upgrade" })
        assertEquals("feature_notes_streams", proSpecs[0].kind)
        assertEquals("/resources", proSpecs[0].navigateTo)

        val ownerSpecs = AppNotificationHelper.resolvePostLoginPlanAndFeatureSpecs(
            UserDto(id = "u3", role = "owner", plan = "member"),
            featureIndex = 3,
        )
        assertEquals(1, ownerSpecs.size)
        assertFalse(ownerSpecs.any { it.kind == "plan_upgrade" })
        assertEquals("feature_periodic_labs", ownerSpecs[0].kind)
    }
}
