package com.ravikisan.platform.compose.ui.screens.wave2

import android.content.Intent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.TrendingUp
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.ReferralsData
import com.ravikisan.platform.compose.data.repository.Wave2Repository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.common.RnHeroAndCardsSkeleton
import dagger.hilt.android.lifecycle.HiltViewModel
import java.security.MessageDigest
import javax.inject.Inject
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

private const val REFERRAL_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"

private fun deriveLocalReferralCode(email: String): String {
    val normalized = email.trim().lowercase()
    if (normalized.isEmpty()) return ""
    val epoch2020 = 1577836800000L
    val hours = ((System.currentTimeMillis() - epoch2020).coerceAtLeast(0L) / 3600000L) + 1048576L
    var value = hours
    val dateChars = CharArray(5)
    for (i in 4 downTo 0) {
        dateChars[i] = REFERRAL_ALPHABET[(value % 32L).toInt()]
        value /= 32L
    }
    val digest = MessageDigest.getInstance("SHA-256").digest(normalized.toByteArray(Charsets.UTF_8))
    val emailPart = StringBuilder(7)
    for (i in 0 until 7) {
        val b = digest[i].toInt() and 0xFF
        emailPart.append(REFERRAL_ALPHABET[b % REFERRAL_ALPHABET.length])
    }
    return String(dateChars) + emailPart.toString()
}

@HiltViewModel
class ReferralsViewModel @Inject constructor(
    private val repository: Wave2Repository,
    private val session: SessionStore,
) : ViewModel() {
    data class UiState(
        val loading: Boolean = true,
        val data: ReferralsData? = null,
        val error: String? = null,
        val offlineFallback: Boolean = false,
    )

    private val _state = MutableStateFlow(UiState())
    val state: StateFlow<UiState> = _state.asStateFlow()

    init {
        load(forceRefresh = false)
    }

    fun load(forceRefresh: Boolean = true) {
        viewModelScope.launch {
            _state.update { it.copy(loading = true, error = null) }
            repository.loadReferrals(forceRefresh = forceRefresh).fold(
                onSuccess = {
                    _state.value = UiState(loading = false, data = it, offlineFallback = false)
                },
                onFailure = { err ->
                    val email = session.getUser()?.email.orEmpty()
                    val localCode = deriveLocalReferralCode(email)
                    if (localCode.isNotEmpty()) {
                        _state.value = UiState(
                            loading = false,
                            offlineFallback = true,
                            data = ReferralsData(
                                title = "Referrals",
                                description = "Refer a friend and get 100 sparks each for Verner AI and tier content.",
                                enabled = true,
                                code = localCode,
                                codeDisplay = localCode.chunked(4).joinToString(" "),
                                inviteLink = "https://harindrasah.com.np/signup?ref=$localCode",
                                rewardPerReferral = 100,
                                rewardDescription = "You and your friend each get 100 sparks for Verner AI and tier content when they sign up with your code.",
                            ),
                        )
                    } else {
                        _state.value = UiState(loading = false, error = err.message ?: "Unable to load referral info")
                    }
                },
            )
        }
    }
}

@Composable
fun ReferralsScreen(
    onBack: () -> Unit = {},
    onOpenCommunitySearch: (String) -> Unit = {},
    viewModel: ReferralsViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    var copied by remember { mutableStateOf<String?>(null) }
    var selectedTab by rememberSaveable { mutableIntStateOf(0) }

    val tealPrimary = Color(0xFF0B6B8A)

    val shareInvite: (String, String) -> Unit = { code, link ->
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(
                Intent.EXTRA_TEXT,
                "Join Verner with my code $code — we both get 100 SP! $link",
            )
        }
        context.startActivity(Intent.createChooser(intent, "Share your invite"))
    }

    val d = state.data
    val totalEarnedSp = d?.totalEarned ?: 0
    val totalJoined = d?.totalReferrals ?: 0

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA)),
    ) {
        // Teal Refer & Earn Header
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(tealPrimary)
                .statusBarsPadding()
                .padding(bottom = 14.dp),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 4.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                IconButton(onClick = onBack) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                    )
                }
                IconButton(onClick = { viewModel.load() }) {
                    Icon(
                        imageVector = Icons.Filled.Refresh,
                        contentDescription = "Refresh",
                        tint = Color.White,
                    )
                }
            }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = "Refer & Earn",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
                Surface(
                    shape = CircleShape,
                    color = Color.White.copy(alpha = 0.14f),
                    border = BorderStroke(1.dp, Color.White.copy(alpha = 0.55f)),
                ) {
                    Text(
                        text = "$totalEarnedSp SP EARNED",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                    )
                }
            }

            Spacer(Modifier.height(14.dp))

            // 3-column stats strip: Invited | Joined | SP Earned
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                HeaderStatCol(value = totalJoined.toString(), label = "Invited", modifier = Modifier.weight(1f))
                Box(Modifier.width(1.dp).height(26.dp).background(Color.White.copy(alpha = 0.28f)))
                HeaderStatCol(value = totalJoined.toString(), label = "Joined", modifier = Modifier.weight(1f))
                Box(Modifier.width(1.dp).height(26.dp).background(Color.White.copy(alpha = 0.28f)))
                HeaderStatCol(value = "$totalEarnedSp SP", label = "SP Earned", modifier = Modifier.weight(1f))
            }
        }

        // Overview | My Referrals tab strip
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.White),
        ) {
            listOf("Overview", "My Referrals").forEachIndexed { idx, label ->
                val active = selectedTab == idx
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clickable { selectedTab = idx },
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        text = label,
                        fontSize = 13.5.sp,
                        fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                        color = if (active) tealPrimary else Color(0xFF475569),
                        modifier = Modifier.padding(vertical = 12.dp),
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.45f)
                            .height(2.5.dp)
                            .background(if (active) tealPrimary else Color.Transparent, CircleShape),
                    )
                }
            }
        }
        HorizontalDivider(color = Color(0xFFE2E8F0))

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            if (state.loading) {
                item { RnHeroAndCardsSkeleton(cardCount = 2) }
                return@LazyColumn
            }

            if (state.offlineFallback) {
                item {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color(0xFFFFFBEB),
                        border = BorderStroke(1.dp, Color(0xFFFDE68A)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Info,
                                contentDescription = null,
                                tint = Color(0xFFD97706),
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = "Offline — tap refresh to sync live stats.",
                                fontSize = 12.sp,
                                color = Color(0xFF92400E),
                                modifier = Modifier.weight(1f),
                            )
                        }
                    }
                }
            }

            state.error?.let { err ->
                item {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.errorContainer,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(Modifier.padding(16.dp)) {
                            Text("Could not load referral info", fontWeight = FontWeight.SemiBold)
                            Text(err, fontSize = 12.sp, modifier = Modifier.padding(top = 4.dp))
                            TextButton(onClick = { viewModel.load() }) { Text("Retry") }
                        }
                    }
                }
            }

            item(key = "referrals-ad") {
                com.ravikisan.platform.compose.ui.components.ads.BannerAd()
            }

            if (d != null && selectedTab == 0) {
                // Your Referral Code card
                val displayCode = d.code.trim().uppercase()
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Text(
                                text = "Your Referral Code",
                                fontSize = 13.5.sp,
                                fontWeight = FontWeight.Medium,
                                color = Color(0xFF475569),
                            )
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = Color(0xFFF4F8FA),
                                border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        clipboard.setText(AnnotatedString(displayCode))
                                        copied = "code"
                                    },
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center,
                                ) {
                                    Text(
                                        text = displayCode,
                                        fontSize = 20.sp,
                                        fontWeight = FontWeight.Bold,
                                        letterSpacing = 2.sp,
                                        color = tealPrimary,
                                    )
                                    Spacer(Modifier.width(10.dp))
                                    Icon(
                                        imageVector = Icons.Filled.ContentCopy,
                                        contentDescription = "Copy code",
                                        tint = Color(0xFF64748B),
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                OutlinedButton(
                                    onClick = {
                                        clipboard.setText(AnnotatedString(displayCode))
                                        copied = "code"
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                                    modifier = Modifier.weight(1f).height(44.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.ContentCopy,
                                        contentDescription = null,
                                        tint = tealPrimary,
                                        modifier = Modifier.size(16.dp),
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        text = if (copied == "code") "Copied" else "Copy Code",
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = tealPrimary,
                                    )
                                }
                                Button(
                                    onClick = { shareInvite(displayCode, d.inviteLink) },
                                    shape = RoundedCornerShape(12.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = tealPrimary,
                                        contentColor = Color.White,
                                    ),
                                    modifier = Modifier.weight(1f).height(44.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Share,
                                        contentDescription = null,
                                        modifier = Modifier.size(16.dp),
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text("Share", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                }
                            }

                            if (d.inviteLink.isNotBlank()) {
                                OutlinedButton(
                                    onClick = {
                                        clipboard.setText(AnnotatedString(d.inviteLink))
                                        copied = "link"
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    border = BorderStroke(1.dp, Color(0xFFCBD5E1)),
                                    modifier = Modifier.fillMaxWidth().height(42.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Link,
                                        contentDescription = null,
                                        tint = tealPrimary,
                                        modifier = Modifier.size(16.dp),
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        text = if (copied == "link") "Referral Link Copied" else "Copy Referral Link",
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = tealPrimary,
                                    )
                                }
                            }

                            Text(
                                text = "You get ${d.rewardPerReferral} SP instantly when they sign up. Both earn more as they complete their profile!",
                                fontSize = 12.sp,
                                color = Color(0xFF64748B),
                                textAlign = TextAlign.Center,
                            )
                        }
                    }
                }

                // How it works card
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Text(
                                text = "How it works",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF0F172A),
                            )
                            HowItWorksStep(
                                icon = Icons.Filled.Share,
                                title = "Share your code",
                                subtitle = "Send it to friends via any app",
                                tint = tealPrimary,
                            )
                            HowItWorksStep(
                                icon = Icons.Filled.PersonAdd,
                                title = "Friend signs up",
                                subtitle = "They enter your code at registration",
                                tint = tealPrimary,
                            )
                            HowItWorksStep(
                                icon = Icons.Filled.Star,
                                title = "Both earn Verner Points (SP)",
                                subtitle = "You get ${d.rewardPerReferral} SP instantly on sign-up + more on milestones",
                                tint = tealPrimary,
                            )
                        }
                    }
                }

                // Top Referrers leaderboard card
                if (d.topReferrers.isNotEmpty()) {
                    item {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Text(
                                    text = "Top Referrers",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                )
                                d.topReferrers.forEach { ref ->
                                    val rankColor = when (ref.rank) {
                                        1 -> Color(0xFFD97706)
                                        2 -> Color(0xFF64748B)
                                        3 -> Color(0xFFB45309)
                                        else -> Color(0xFF64748B)
                                    }
                                    val initial = ref.fullName.firstOrNull()?.uppercase() ?: "S"
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .clickable(enabled = !ref.username.isNullOrBlank()) {
                                                ref.username?.let { onOpenCommunitySearch(it) }
                                            }
                                            .padding(vertical = 4.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    ) {
                                        Text(
                                            text = "#${ref.rank}",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = rankColor,
                                            modifier = Modifier.width(28.dp),
                                        )
                                        Box(
                                            modifier = Modifier
                                                .size(34.dp)
                                                .clip(CircleShape)
                                                .background(Color(0xFFE0F2FE)),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Text(
                                                text = initial,
                                                fontSize = 13.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = tealPrimary,
                                            )
                                        }
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = ref.fullName,
                                                fontSize = 13.5.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = Color(0xFF0F172A),
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                            )
                                            ref.username?.takeIf { it.isNotBlank() }?.let { uname ->
                                                Text(
                                                    text = "@$uname",
                                                    fontSize = 11.5.sp,
                                                    fontWeight = FontWeight.Medium,
                                                    color = tealPrimary,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis,
                                                )
                                            }
                                        }
                                        Text(
                                            text = "${ref.referralCount} refs",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = tealPrimary,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            if (d != null && selectedTab == 1) {
                // My Referrals tab: 3 stat cards + info banner + list/empty state
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        MyReferralStatBox(
                            icon = Icons.Filled.Groups,
                            count = d.totalReferrals,
                            label = "Invited",
                            tint = tealPrimary,
                            modifier = Modifier.weight(1f),
                        )
                        MyReferralStatBox(
                            icon = Icons.AutoMirrored.Filled.TrendingUp,
                            count = d.totalReferrals,
                            label = "Signed Up",
                            tint = Color(0xFF16A34A),
                            modifier = Modifier.weight(1f),
                        )
                        MyReferralStatBox(
                            icon = Icons.Filled.VerifiedUser,
                            count = d.totalReferrals,
                            label = "Joined",
                            tint = tealPrimary,
                            modifier = Modifier.weight(1f),
                        )
                    }
                }

                item {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Info,
                                contentDescription = null,
                                tint = Color(0xFF64748B),
                                modifier = Modifier.size(18.dp),
                            )
                            Text(
                                text = "\"Joined\" = completed profile. \"Signed Up\" = account created but profile not done yet.",
                                fontSize = 12.sp,
                                color = Color(0xFF475569),
                            )
                        }
                    }
                }

                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        if (d.referrals.isEmpty()) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 36.dp, horizontal = 24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(64.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFEBF5F8)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Groups,
                                        contentDescription = null,
                                        tint = tealPrimary,
                                        modifier = Modifier.size(30.dp),
                                    )
                                }
                                Text(
                                    text = "No referrals yet",
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF0F172A),
                                )
                                Text(
                                    text = "Share your referral code to start building your network!",
                                    fontSize = 13.sp,
                                    color = Color(0xFF64748B),
                                    textAlign = TextAlign.Center,
                                )
                            }
                        } else {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                d.referrals.forEach { entry ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Text(
                                            text = entry.createdAt.take(10),
                                            fontSize = 13.sp,
                                            color = Color(0xFF475569),
                                        )
                                        Text(
                                            text = "+${entry.reward} SP",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = tealPrimary,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun HeaderStatCol(
    value: String,
    label: String,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            text = value,
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White,
        )
        Text(
            text = label,
            fontSize = 11.5.sp,
            color = Color.White.copy(alpha = 0.85f),
        )
    }
}

@Composable
private fun HowItWorksStep(
    icon: ImageVector,
    title: String,
    subtitle: String,
    tint: Color,
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(CircleShape)
                .background(Color(0xFFEBF5F8)),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = tint,
                modifier = Modifier.size(17.dp),
            )
        }
        Column {
            Text(
                text = title,
                fontSize = 13.5.sp,
                fontWeight = FontWeight.SemiBold,
                color = Color(0xFF0F172A),
            )
            Text(
                text = subtitle,
                fontSize = 12.sp,
                color = Color(0xFF64748B),
            )
        }
    }
}

@Composable
private fun MyReferralStatBox(
    icon: ImageVector,
    count: Int,
    label: String,
    tint: Color,
    modifier: Modifier = Modifier,
) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE2E8F0)),
        modifier = modifier,
    ) {
        Column(
            modifier = Modifier.padding(vertical = 14.dp, horizontal = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = tint,
                modifier = Modifier.size(20.dp),
            )
            Text(
                text = count.toString(),
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                color = tint,
            )
            Text(
                text = label,
                fontSize = 11.5.sp,
                color = Color(0xFF64748B),
            )
        }
    }
}
