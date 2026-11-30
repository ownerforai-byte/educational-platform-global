@file:Suppress("unused")

package com.ravikisan.platform.compose.ui.icons

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Business
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.GpsFixed
import androidx.compose.material.icons.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.TextFields
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.ui.graphics.vector.ImageVector

/**
 * Shim layer: maps Lucide icon names (used by the web parity campaign)
 * to their closest Material Icons equivalents as `Icons.Filled.*` extensions.
 *
 * Usage: `import com.ravikisan.platform.compose.ui.icons.Award`
 * then `Icons.Filled.Award`
 */

val Icons.Filled.Award: ImageVector get() = EmojiEvents
val Icons.Filled.Bell: ImageVector get() = Notifications
val Icons.Filled.BellRing: ImageVector get() = NotificationsActive
val Icons.Filled.BookOpen: ImageVector get() = Icons.AutoMirrored.Filled.MenuBook
val Icons.Filled.BarChart3: ImageVector get() = BarChart
val Icons.Filled.Building2: ImageVector get() = Business
val Icons.Filled.Calendar: ImageVector get() = DateRange
val Icons.Filled.ChevronRight: ImageVector get() = KeyboardArrowRight
val Icons.Filled.Clock: ImageVector get() = Schedule
val Icons.Filled.Coins: ImageVector get() = MonetizationOn
val Icons.Filled.Crown: ImageVector get() = WorkspacePremium
val Icons.Filled.Gift: ImageVector get() = CardGiftcard
val Icons.Filled.Languages: ImageVector get() = Language
val Icons.Filled.Landmark: ImageVector get() = AccountBalance
val Icons.Filled.MessagesSquare: ImageVector get() = Icons.AutoMirrored.Filled.Chat
val Icons.Filled.NotebookPen: ImageVector get() = EditNote
val Icons.Filled.PenLine: ImageVector get() = Edit
val Icons.Filled.ShieldCheck: ImageVector get() = VerifiedUser
val Icons.Filled.Sparkles: ImageVector get() = AutoAwesome
val Icons.Filled.Sun: ImageVector get() = LightMode
val Icons.Filled.Target: ImageVector get() = GpsFixed
val Icons.Filled.Trash2: ImageVector get() = Delete
val Icons.Filled.Type: ImageVector get() = TextFields
val Icons.Filled.Users: ImageVector get() = People
