package com.ravikisan.platform.compose.ui.screens.ai

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowLeft
import androidx.compose.material.icons.filled.Calculate
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CoPresent
import androidx.compose.material.icons.filled.DocumentScanner
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Keyboard
import androidx.compose.material.icons.filled.PhotoCamera
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material.icons.filled.Videocam
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.MathSolveRequestDto
import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.ads.TieredAdGate
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import com.ravikisan.platform.compose.ui.components.common.RecentsGallerySheet
import com.ravikisan.platform.compose.ui.screens.ai.local.AiToolHistoryStore
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

/**
 * /ai/math — Math Solver studio redesigned with a clean blue/teal header,
 * Type / Photo / Live Scan segmented tabs, focused problem canvas,
 * horizontal quick-symbol strip, full-width Solve CTA, and synced History sheet.
 */

private const val MATH_HISTORY_TOOL_KEY = "math_solver"
private const val MATH_HISTORY_PREFS = "rn_math_solver_history"
private const val MATH_HISTORY_MAX = 30

private val MathCanvasBg = Color(0xFFE9F5FB)
private val MathHeaderTop = Color(0xFF14779F)
private val MathHeaderBottom = Color(0xFF0A5F84)
private val MathTeal = Color(0xFF0C7396)
private val MathSymbolText = Color(0xFF0C6E91)
private val MathSymbolFill = Color(0xFFF4FAFD)
private val MathSymbolBorder = Color(0xFFD5E6F1)
private val MathInputFill = Color(0xFFF6FAFD)
private val MathInputBorder = Color(0xFFE2EDF4)
private val MathPlaceholder = Color(0xFF6B7885)
private val MathTextDark = Color(0xFF142433)
private val MathDisabledBg = Color(0xFFD4E0E7)
private val MathDisabledContent = Color(0xFF8395A3)

private enum class MathInputTab(val label: String, val icon: ImageVector) {
    TYPE("Type", Icons.Filled.Keyboard),
    PHOTO("Photo", Icons.Filled.PhotoCamera),
    LIVE_SCAN("Live Scan", Icons.Filled.Videocam),
}

private val MATH_QUICK_SYMBOLS: List<Pair<String, String>> = listOf(
    "²" to "²",
    "³" to "³",
    "√" to "√(",
    "π" to "π",
    "÷" to "÷",
    "×" to "×",
    "±" to "±",
    "≤" to "≤",
    "≥" to "≥",
    "∞" to "∞",
    "θ" to "θ",
    "α" to "α",
    "β" to "β",
    "∫" to "∫ ",
    "Σ" to "Σ ",
    "∈" to "∈",
    "∩" to "∩",
    "∪" to "∪",
    "sin" to "sin(",
    "cos" to "cos(",
    "tan" to "tan(",
    "log" to "log(",
    "ln" to "ln(",
)

private data class MathHistoryEntry(
    val id: String,
    val problem: String,
    val solution: String,
    val createdAt: Long,
)

data class MathPreset(val label: String, val subject: String, val classLevel: String, val problem: String)

val MATH_PRESETS = listOf(
    MathPreset(
        "Projectile Trajectory", "physics", "11",
        "Derive the equation of the parabolic trajectory of a projectile launched with velocity u at an angle θ with the horizontal. Find its maximum height and horizontal range.",
    ),
    MathPreset(
        "Limits: L'Hôpital's Rule", "mathematics", "11",
        "Evaluate the limit: \\lim_{x \\to 0} \\frac{\\sin(ax) - \\tan(ax)}{x^3} using step-by-step expansion or L'Hôpital's rule.",
    ),
    MathPreset(
        "Integration by Parts", "mathematics", "12",
        "Evaluate \\int e^{2x} \\cos(3x) \\, dx using integration by parts, showing the recurrence relation.",
    ),
    MathPreset(
        "Carnot Engine Efficiency", "physics", "11",
        "Derive the expression for the thermal efficiency of a reversible Carnot engine operating between temperatures T_1 (source) and T_2 (sink): \\eta = 1 - \\frac{T_2}{T_1}.",
    ),
    MathPreset(
        "First Order Chemical Kinetics", "chemistry", "12",
        "Derive the integrated rate equation for a first-order reaction A \\to Products. Show that the half-life t_{1/2} is independent of the initial concentration.",
    ),
)

val MATH_SYMBOLS = listOf(
    "a/b" to "\\frac{numerator}{denominator}",
    "√x" to "\\sqrt{x}",
    "∫ dx" to "\\int_{a}^{b} f(x) \\, dx",
    "lim" to "\\lim_{x \\to 0} ",
    "∑" to "\\sum_{i=1}^{n} ",
    "θ" to "\\theta",
    "π" to "\\pi",
    "v⃗" to "\\vec{v}",
    "Δ" to "\\Delta ",
    "∞" to "\\infty",
)

data class AiMathState(
    val problem: String = "",
    val subject: String = "mathematics",
    val classLevel: String = "11",
    val attachments: List<String> = emptyList(),
    val loading: Boolean = false,
    val response: MathSolveResponseDto? = null,
    val error: String? = null,
    val notice: String? = null,
    val spark: SparkStripState = SparkStripState(),
    val user: UserDto? = null,
    val online: Boolean? = null,
)

@HiltViewModel
class AiMathViewModel @Inject constructor(
    private val repository: AiChatRepository,
    private val sessionStore: SessionStore,
) : ViewModel() {

    constructor(repository: AiChatRepository, sessionStore: SessionStore, scope: CoroutineScope) : this(repository, sessionStore) {
        this.scope = scope
    }

    internal var scope: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

    private val _state = MutableStateFlow(AiMathState())
    val state: StateFlow<AiMathState> = _state.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        val user = sessionStore.getUser()
        _state.value = _state.value.copy(user = user)
        scope.launch {
            _state.value = _state.value.copy(
                online = repository.status().online,
                spark = loadSparkStrip(repository, user),
            )
        }
    }

    fun updateProblem(value: String) {
        _state.value = _state.value.copy(problem = value)
    }

    fun selectSubject(subject: String) {
        _state.value = _state.value.copy(subject = subject)
    }

    fun selectClass(classLevel: String) {
        _state.value = _state.value.copy(classLevel = classLevel)
    }

    fun applyPreset(index: Int) {
        val preset = MATH_PRESETS.getOrNull(index) ?: return
        _state.value = _state.value.copy(problem = preset.problem, subject = preset.subject, classLevel = preset.classLevel)
    }

    fun insertSymbol(insert: String) {
        _state.value = _state.value.copy(problem = _state.value.problem + insert)
    }

    fun addAttachment(dataUrl: String) {
        val current = _state.value.attachments
        if (current.size < 4) {
            _state.value = _state.value.copy(attachments = current + dataUrl, error = null)
        }
    }

    fun removeAttachment(index: Int) {
        val current = _state.value.attachments
        if (index in current.indices) {
            _state.value = _state.value.copy(attachments = current.filterIndexed { i, _ -> i != index })
        }
    }

    fun setLocalError(msg: String) {
        _state.value = _state.value.copy(error = msg)
    }

    fun clear() {
        _state.value = _state.value.copy(
            problem = "",
            attachments = emptyList(),
            response = null,
            error = null,
            notice = null,
        )
    }

    fun dismissNotice() {
        _state.value = _state.value.copy(notice = null)
    }

    fun loadHistoryEntry(problem: String, solution: String) {
        _state.value = _state.value.copy(
            problem = problem,
            response = MathSolveResponseDto(solution = solution),
            error = null,
            notice = null,
        )
    }

    fun solve() {
        val current = _state.value
        val pendingImages = current.attachments
        val problem = current.problem.trim().ifEmpty {
            if (pendingImages.isNotEmpty()) VeerChatViewModel.PHOTO_ONLY_PROMPT else ""
        }
        if (problem.isEmpty()) {
            _state.value = current.copy(error = "Please enter a math problem or derivation prompt.")
            return
        }
        if (current.loading) return
        _state.value = current.copy(loading = true, attachments = emptyList(), error = null, notice = null)
        scope.launch {
            val result = repository.solveMath(
                MathSolveRequestDto(
                    problem = problem,
                    subject = current.subject,
                    classLevel = current.classLevel,
                    stepByStep = true,
                    verification = true,
                    images = pendingImages.takeIf { it.isNotEmpty() },
                ),
            )
            result.fold(
                onSuccess = { response ->
                    _state.value = _state.value.copy(
                        loading = false,
                        response = response,
                        notice = "Solution generated successfully!",
                    )
                    if (sessionStore.isSignedIn) {
                        repository.saveChatTurns(
                            AiHistorySessions.MATH,
                            listOf(
                                AiChatHistoryMessageDto(role = "user", content = problem),
                                AiChatHistoryMessageDto(role = "assistant", content = response.solution),
                            ),
                        )
                    }
                    _state.value = _state.value.copy(spark = loadSparkStrip(repository, sessionStore.getUser()))
                },
                onFailure = { err ->
                    _state.value = _state.value.copy(
                        loading = false,
                        error = err.message?.takeIf { it.isNotBlank() } ?: "Failed to solve. Please try again.",
                    )
                },
            )
        }
    }
}

private fun parseMathHistory(rawJson: String): List<MathHistoryEntry> = runCatching {
    val array = JSONArray(rawJson)
    buildList {
        for (i in 0 until array.length()) {
            val obj = array.optJSONObject(i) ?: continue
            val solution = obj.optString("solution").trim()
            if (solution.isEmpty()) continue
            val problem = obj.optString("problem").trim().ifEmpty { "Photo math problem" }
            add(
                MathHistoryEntry(
                    id = obj.optString("id").ifBlank { "${i}_${obj.optLong("createdAt")}" },
                    problem = problem,
                    solution = solution,
                    createdAt = obj.optLong("createdAt", System.currentTimeMillis()),
                ),
            )
        }
    }
}.getOrDefault(emptyList())

private fun serializeMathHistory(entries: List<MathHistoryEntry>): String {
    val array = JSONArray()
    entries.take(MATH_HISTORY_MAX).forEach { entry ->
        array.put(
            JSONObject()
                .put("id", entry.id)
                .put("problem", entry.problem)
                .put("solution", entry.solution)
                .put("createdAt", entry.createdAt),
        )
    }
    return array.toString()
}

private fun decodeDataUrlBitmap(dataUrl: String): Bitmap? = runCatching {
    val base64 = dataUrl.substringAfter("base64,", "")
    if (base64.isEmpty()) return null
    val bytes = Base64.decode(base64, Base64.DEFAULT)
    BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
}.getOrNull()

private fun formatRelativeTime(timestampMs: Long): String {
    val diffMs = (System.currentTimeMillis() - timestampMs).coerceAtLeast(0L)
    val mins = diffMs / 60_000L
    val hours = mins / 60L
    val days = hours / 24L
    return when {
        mins < 1 -> "Just now"
        mins < 60 -> "${mins}m ago"
        hours < 24 -> "${hours}h ago"
        days < 7 -> "${days}d ago"
        else -> SimpleDateFormat("MMM d", Locale.getDefault()).format(Date(timestampMs))
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AiMathScreen(
    onNavigate: (String) -> Unit,
    onBack: () -> Unit = {},
    viewModel: AiMathViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current

    var selectedTab by remember { mutableStateOf(MathInputTab.TYPE) }
    var showHistorySheet by remember { mutableStateOf(false) }
    var gallerySheetVisible by remember { mutableStateOf(false) }
    var pendingCameraUri by remember { mutableStateOf<Uri?>(null) }
    var historyEntries by remember {
        mutableStateOf(parseMathHistory(AiToolHistoryStore.readLocal(context, MATH_HISTORY_PREFS)))
    }
    var lastSavedSolution by remember { mutableStateOf<String?>(null) }

    val cameraLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.TakePicture(),
    ) { ok ->
        val uri = pendingCameraUri
        pendingCameraUri = null
        if (ok && uri != null) {
            val dataUrl = encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()
            if (dataUrl != null) {
                viewModel.addAttachment(dataUrl)
            } else {
                viewModel.setLocalError("Couldn't read the camera photo.")
            }
        }
    }

    fun launchCameraCapture() {
        val dir = File(context.cacheDir, "images").apply { mkdirs() }
        val file = File(dir, "math-${System.currentTimeMillis()}.jpg")
        val uri = runCatching {
            FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        }.getOrNull()
        if (uri == null) {
            viewModel.setLocalError("Camera is not available on this device.")
            return
        }
        pendingCameraUri = uri
        runCatching { cameraLauncher.launch(uri) }
            .onFailure { viewModel.setLocalError("Camera is not available on this device.") }
    }

    LaunchedEffect(Unit) {
        viewModel.refresh()
        AiToolHistoryStore.pullFromFirestore(
            context = context,
            toolKey = MATH_HISTORY_TOOL_KEY,
            legacyPrefsName = MATH_HISTORY_PREFS,
        ) { syncedJson ->
            val synced = parseMathHistory(syncedJson)
            if (synced.isNotEmpty()) {
                historyEntries = synced
            }
        }
    }

    LaunchedEffect(state.response) {
        val solution = state.response?.solution?.trim().orEmpty()
        if (solution.isEmpty() || state.notice == null || solution == lastSavedSolution) return@LaunchedEffect
        lastSavedSolution = solution
        val problemLabel = state.problem.trim().ifEmpty { "Photo math problem" }
        val top = historyEntries.firstOrNull()
        if (top != null && top.problem == problemLabel && top.solution == solution) return@LaunchedEffect
        val newEntry = MathHistoryEntry(
            id = "math_${System.currentTimeMillis()}",
            problem = problemLabel,
            solution = solution,
            createdAt = System.currentTimeMillis(),
        )
        val updated = (listOf(newEntry) + historyEntries).take(MATH_HISTORY_MAX)
        historyEntries = updated
        AiToolHistoryStore.writeAndSync(
            context = context,
            toolKey = MATH_HISTORY_TOOL_KEY,
            legacyPrefsName = MATH_HISTORY_PREFS,
            entriesJson = serializeMathHistory(updated),
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MathCanvasBg)
            .navigationBarsPadding(),
    ) {
        // Blue / teal gradient header
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.verticalGradient(listOf(MathHeaderTop, MathHeaderBottom)))
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 14.dp),
        ) {
            Column(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Surface(
                        onClick = onBack,
                        shape = RoundedCornerShape(14.dp),
                        color = Color.White.copy(alpha = 0.14f),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.28f)),
                        modifier = Modifier.size(44.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.KeyboardArrowLeft,
                                contentDescription = "Back",
                                tint = Color.White,
                                modifier = Modifier.size(24.dp),
                            )
                        }
                    }

                    Surface(
                        onClick = { showHistorySheet = true },
                        shape = RoundedCornerShape(50),
                        color = Color.White.copy(alpha = 0.14f),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.28f)),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.History,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(18.dp),
                            )
                            Text(
                                text = "History",
                                color = Color.White,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                            )
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.White.copy(alpha = 0.18f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Calculate,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(22.dp),
                        )
                    }
                    Column {
                        Text(
                            text = "Math Solver",
                            color = Color.White,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            text = "Class 9–12 · NEB Format",
                            color = Color.White.copy(alpha = 0.78f),
                            fontSize = 13.sp,
                        )
                    }
                }
            }
        }

        // Scrollable workspace body
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // 3-segment mode pill bar
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                shadowElevation = 3.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(6.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    MathInputTab.entries.forEach { tab ->
                        val active = tab == selectedTab
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(16.dp))
                                .background(if (active) MathTeal else Color.Transparent)
                                .clickable { selectedTab = tab }
                                .padding(vertical = 11.dp, horizontal = 8.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Icon(
                                    imageVector = tab.icon,
                                    contentDescription = null,
                                    tint = if (active) Color.White else MathTeal,
                                    modifier = Modifier.size(18.dp),
                                )
                                Text(
                                    text = tab.label,
                                    color = if (active) Color.White else MathTeal,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    softWrap = false,
                                )
                            }
                        }
                    }
                }
            }

            // Main input card
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                shadowElevation = 3.dp,
                modifier = Modifier.fillMaxWidth(),
            ) {
                when (selectedTab) {
                    MathInputTab.TYPE -> {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(MathInputFill)
                                .border(1.dp, MathInputBorder, RoundedCornerShape(16.dp))
                                .heightIn(min = 172.dp)
                                .padding(16.dp),
                        ) {
                            if (state.problem.isEmpty()) {
                                Text(
                                    text = "Math problem",
                                    color = MathPlaceholder,
                                    fontSize = 16.sp,
                                )
                            }
                            BasicTextField(
                                value = state.problem,
                                onValueChange = viewModel::updateProblem,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .heightIn(min = 140.dp),
                                textStyle = TextStyle(
                                    color = MathTextDark,
                                    fontSize = 16.sp,
                                    lineHeight = 24.sp,
                                ),
                                cursorBrush = SolidColor(MathTeal),
                            )
                        }
                    }

                    MathInputTab.PHOTO -> {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            if (state.attachments.isNotEmpty()) {
                                MathAttachmentPreviewRow(
                                    attachments = state.attachments,
                                    onRemove = viewModel::removeAttachment,
                                )
                            } else {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(MathInputFill)
                                        .border(1.dp, MathInputBorder, RoundedCornerShape(16.dp))
                                        .padding(vertical = 26.dp, horizontal = 16.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(6.dp),
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.PhotoLibrary,
                                            contentDescription = null,
                                            tint = MathTeal,
                                            modifier = Modifier.size(32.dp),
                                        )
                                        Text(
                                            text = "Attach a clear photo of your math problem",
                                            color = MathTextDark,
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Medium,
                                            textAlign = TextAlign.Center,
                                        )
                                    }
                                }
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Button(
                                    onClick = { gallerySheetVisible = true },
                                    enabled = !state.loading && state.attachments.size < 4,
                                    shape = RoundedCornerShape(14.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = MathTeal,
                                        contentColor = Color.White,
                                    ),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Icon(Icons.Filled.PhotoLibrary, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("Choose Photo", maxLines = 1, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                }
                                OutlinedButton(
                                    onClick = { launchCameraCapture() },
                                    enabled = !state.loading && state.attachments.size < 4,
                                    shape = RoundedCornerShape(14.dp),
                                    border = BorderStroke(1.dp, MathTeal.copy(alpha = 0.5f)),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = MathTeal),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Icon(Icons.Filled.PhotoCamera, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("Take Photo", maxLines = 1, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                }
                            }

                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(MathInputFill)
                                    .border(1.dp, MathInputBorder, RoundedCornerShape(14.dp))
                                    .padding(12.dp),
                            ) {
                                if (state.problem.isEmpty()) {
                                    Text(
                                        text = "Optional instruction (e.g. solve for x)",
                                        color = MathPlaceholder,
                                        fontSize = 14.sp,
                                    )
                                }
                                BasicTextField(
                                    value = state.problem,
                                    onValueChange = viewModel::updateProblem,
                                    modifier = Modifier.fillMaxWidth(),
                                    textStyle = TextStyle(color = MathTextDark, fontSize = 14.sp),
                                    cursorBrush = SolidColor(MathTeal),
                                )
                            }
                        }
                    }

                    MathInputTab.LIVE_SCAN -> {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            if (state.attachments.isNotEmpty()) {
                                MathAttachmentPreviewRow(
                                    attachments = state.attachments,
                                    onRemove = viewModel::removeAttachment,
                                )
                                OutlinedButton(
                                    onClick = { launchCameraCapture() },
                                    enabled = !state.loading,
                                    shape = RoundedCornerShape(14.dp),
                                    border = BorderStroke(1.dp, MathTeal.copy(alpha = 0.5f)),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = MathTeal),
                                    modifier = Modifier.fillMaxWidth(),
                                ) {
                                    Icon(Icons.Filled.PhotoCamera, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("Retake Scan", fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                }
                            } else {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(Color(0xFFF2F8FC))
                                        .border(1.dp, MathSymbolBorder, RoundedCornerShape(16.dp))
                                        .padding(vertical = 32.dp, horizontal = 20.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(10.dp),
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(56.dp)
                                                .clip(CircleShape)
                                                .background(MathTeal.copy(alpha = 0.12f)),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.DocumentScanner,
                                                contentDescription = null,
                                                tint = MathTeal,
                                                modifier = Modifier.size(28.dp),
                                            )
                                        }
                                        Text(
                                            text = "Scan a printed or handwritten math problem",
                                            color = MathTextDark,
                                            fontSize = 15.sp,
                                            fontWeight = FontWeight.Medium,
                                            textAlign = TextAlign.Center,
                                        )
                                        Spacer(Modifier.height(4.dp))
                                        Button(
                                            onClick = { launchCameraCapture() },
                                            enabled = !state.loading,
                                            shape = RoundedCornerShape(14.dp),
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = MathTeal,
                                                contentColor = Color.White,
                                            ),
                                            modifier = Modifier.fillMaxWidth(),
                                        ) {
                                            Icon(Icons.Filled.PhotoCamera, contentDescription = null, modifier = Modifier.size(18.dp))
                                            Spacer(Modifier.width(8.dp))
                                            Text("Open Camera to Scan", fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Horizontally scrollable quick symbol strip (Type tab)
            if (selectedTab == MathInputTab.TYPE) {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    shadowElevation = 3.dp,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState())
                            .padding(horizontal = 10.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        MATH_QUICK_SYMBOLS.forEach { (label, insert) ->
                            Surface(
                                onClick = { viewModel.insertSymbol(insert) },
                                shape = RoundedCornerShape(12.dp),
                                color = MathSymbolFill,
                                border = BorderStroke(1.dp, MathSymbolBorder),
                                modifier = Modifier.defaultMinSize(minWidth = 42.dp, minHeight = 42.dp),
                            ) {
                                Box(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = label,
                                        color = MathSymbolText,
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.Bold,
                                        maxLines = 1,
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Full-width Solve CTA (gated by TieredAdGate)
            val canSolve = !state.loading && (state.problem.isNotBlank() || state.attachments.isNotEmpty())
            Button(
                onClick = {
                    TieredAdGate.runWithAdGate(context = context) {
                        viewModel.solve()
                    }
                },
                enabled = canSolve,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = MathTeal,
                    contentColor = Color.White,
                    disabledContainerColor = MathDisabledBg,
                    disabledContentColor = MathDisabledContent,
                ),
                elevation = ButtonDefaults.buttonElevation(
                    defaultElevation = 2.dp,
                    disabledElevation = 0.dp,
                ),
            ) {
                Icon(
                    imageVector = Icons.Filled.CoPresent,
                    contentDescription = null,
                    modifier = Modifier.size(20.dp),
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (state.loading) "Solving…" else "Solve",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                )
            }

            state.error?.let { AiErrorState(message = it) }

            if (state.loading) {
                AiLoadingState(label = "Working through the solution step by step…")
            }

            state.response?.let { response ->
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color.White,
                    shadowElevation = 3.dp,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = "Verified Solution",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = MathTextDark,
                            )
                            Row {
                                TextButton(onClick = {
                                    clipboard.setText(AnnotatedString(response.solution))
                                    viewModel.dismissNotice()
                                }) {
                                    Text("Copy", color = MathTeal, fontWeight = FontWeight.SemiBold)
                                }
                                TextButton(onClick = viewModel::clear) {
                                    Text("Clear", color = MathPlaceholder)
                                }
                            }
                        }
                        AiBriefingCard(label = "Solution", content = response.solution)
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
        }
    }

    if (gallerySheetVisible) {
        RecentsGallerySheet(
            onDismiss = { gallerySheetVisible = false },
            onImageSelected = { uri ->
                val dataUrl = encodeImageUriToDataUrl(uri, context.contentResolver).getOrNull()
                if (dataUrl != null) {
                    viewModel.addAttachment(dataUrl)
                } else {
                    viewModel.setLocalError("Couldn't read that image.")
                }
            },
        )
    }

    if (showHistorySheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showHistorySheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp)
                    .navigationBarsPadding(),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Solver History",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MathTextDark,
                    )
                    if (historyEntries.isNotEmpty()) {
                        TextButton(onClick = {
                            historyEntries = emptyList()
                            AiToolHistoryStore.writeAndSync(
                                context = context,
                                toolKey = MATH_HISTORY_TOOL_KEY,
                                legacyPrefsName = MATH_HISTORY_PREFS,
                                entriesJson = "[]",
                            )
                        }) {
                            Text("Clear", color = MathTeal, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }

                Spacer(Modifier.height(8.dp))

                if (historyEntries.isEmpty()) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 36.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = "No solved problems yet.",
                            color = MathPlaceholder,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                } else {
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(max = 420.dp),
                        contentPadding = PaddingValues(bottom = 24.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        items(historyEntries, key = { it.id }) { entry ->
                            Surface(
                                onClick = {
                                    viewModel.loadHistoryEntry(entry.problem, entry.solution)
                                    selectedTab = MathInputTab.TYPE
                                    showHistorySheet = false
                                },
                                shape = RoundedCornerShape(14.dp),
                                color = MathInputFill,
                                border = BorderStroke(1.dp, MathInputBorder),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Column(
                                    modifier = Modifier.padding(14.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Text(
                                        text = entry.problem,
                                        color = MathTextDark,
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    Text(
                                        text = formatRelativeTime(entry.createdAt),
                                        color = MathPlaceholder,
                                        fontSize = 12.sp,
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

@Composable
private fun MathAttachmentPreviewRow(
    attachments: List<String>,
    onRemove: (Int) -> Unit,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        attachments.forEachIndexed { index, dataUrl ->
            val bitmap = remember(dataUrl) { decodeDataUrlBitmap(dataUrl) }
            Box(
                modifier = Modifier
                    .size(96.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(MathInputFill)
                    .border(1.dp, MathSymbolBorder, RoundedCornerShape(14.dp)),
            ) {
                if (bitmap != null) {
                    Image(
                        bitmap = bitmap.asImageBitmap(),
                        contentDescription = "Math image ${index + 1}",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                } else {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text("Photo ${index + 1}", fontSize = 12.sp, color = MathTeal)
                    }
                }
                IconButton(
                    onClick = { onRemove(index) },
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(4.dp)
                        .size(24.dp)
                        .clip(CircleShape)
                        .background(Color.Black.copy(alpha = 0.6f)),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Close,
                        contentDescription = "Remove photo",
                        tint = Color.White,
                        modifier = Modifier.size(14.dp),
                    )
                }
            }
        }
    }
}
