package com.ravikisan.platform.compose.navigation

internal enum class TabAction { Stay, Switch, ReturnToRoot }

internal fun tabAction(current: String?, activeTab: String?, target: String): TabAction = when {
    current == target -> TabAction.Stay
    activeTab == target -> TabAction.ReturnToRoot
    else -> TabAction.Switch
}
