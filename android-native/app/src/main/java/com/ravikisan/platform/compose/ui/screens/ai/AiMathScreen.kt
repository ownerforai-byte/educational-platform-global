package com.ravikisan.platform.compose.ui.screens.ai

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.ViewModel
import com.ravikisan.platform.compose.core.contract.AiChatHistoryMessageDto
import com.ravikisan.platform.compose.core.contract.MathSolveRequestDto
import com.ravikisan.platform.compose.core.contract.MathSolveResponseDto
import com.ravikisan.platform.compose.core.safeCoroutineExceptionHandler
import com.ravikisan.platform.compose.core.contract.UserDto
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.ui.components.chat.AttachmentChipsStrip
import com.ravikisan.platform.compose.ui.components.chat.StudioToolInputRow
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * /ai/math — Math & derivation studio. Verbatim port of
 * `frontend/app/(app)/ai/math/page.tsx`: subject pills (mathematics / physics /
 * chemistry), class pills (11 / 12 / general), the five preset exam
 * derivations, the LaTeX symbol helper bar, and the live
 * `POST /api/ai/solve-math` call through the shared repository. Signed-in
 * solves land in the account history session `tool:math`, exactly like the
 * website's recordAccountChatTurn.
 */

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

    internal var scope: CoroutineScope = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + kotlinx.coroutines.Dispatchers.Main.immediate + safeCoroutineExceptionHandler)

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
                    // Signed-in solves land in the account chat history
                    // (session `tool:math`) so they show up in AI History.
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

@Composable
fun AiMathScreen(
    onNavigate: (String) -> Unit,
    viewModel: AiMathViewModel = hiltViewModel(),
) {
    val state by viewModel.state.collectAsState()
    val context = androidx.compose.ui.platform.LocalContext.current
    val clipboard = LocalClipboardManager.current
    androidx.compose.runtime.LaunchedEffect(Unit) { viewModel.refresh() }

    val attachSources = rememberChatAttachments(
        onImages = { urls -> urls.forEach(viewModel::addAttachment) },
        onText = { fileName, content ->
            viewModel.updateProblem(("${state.problem}\n\n[Attached file: $fileName]\n$content").trim())
        },
        onError = viewModel::setLocalError,
    )
    val voiceInput = rememberVoiceInput(
        langTag = "en-US",
        onResult = { spoken ->
            val current = state.problem
            viewModel.updateProblem(if (current.isBlank()) spoken else "${current.trimEnd()} $spoken")
        },
        onError = viewModel::setLocalError,
    )

    Column(
        Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        AiToolShellHeader(
            title = "Math & derivation studio",
            description = "Rigorous step-by-step calculus, trigonometry, mechanics & algebraic derivations with verified proofs.",
            online = state.online,
        )
        AiPlanStrip(
            state = state.spark,
            onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
        )

        // Subject pills
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            Text("Subject:", style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 12.dp))
            listOf("mathematics", "physics", "chemistry").forEach { subject ->
                FilterChip(
                    selected = state.subject == subject,
                    onClick = { viewModel.selectSubject(subject) },
                    label = { Text(subject) },
                )
            }
        }
        // Class pills
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Class:", style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(top = 12.dp))
            listOf("11", "12", "general").forEach { level ->
                FilterChip(
                    selected = state.classLevel == level,
                    onClick = { viewModel.selectClass(level) },
                    label = { Text(if (level == "general") "General" else "Class $level") },
                )
            }
        }

        Text(
            "Preset Exam Derivations & Numericals:",
            style = MaterialTheme.typography.labelMedium,
            fontWeight = FontWeight.SemiBold,
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            MATH_PRESETS.forEachIndexed { index, preset ->
                OutlinedButton(onClick = { viewModel.applyPreset(index) }) { Text(preset.label) }
            }
        }

        Text("Insert symbol:", style = MaterialTheme.typography.labelMedium)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
            MATH_SYMBOLS.forEach { (label, insert) ->
                OutlinedButton(onClick = { viewModel.insertSymbol(insert) }) { Text(label) }
            }
        }

        OutlinedTextField(
            value = state.problem,
            onValueChange = viewModel::updateProblem,
            modifier = Modifier.fillMaxWidth(),
            placeholder = { Text("Type any math equation, word problem, calculus limit, or derivation prompt... (e.g. Find the derivative of f(x) = x^x from first principles)") },
            minLines = 4,
        )

        AttachmentChipsStrip(
            attachments = state.attachments,
            onRemove = viewModel::removeAttachment,
        )
        StudioToolInputRow(
            enabled = !state.loading,
            attachmentCount = state.attachments.size,
            onAttach = attachSources.open,
            onVoiceInput = voiceInput,
        )

        state.error?.let { AiErrorState(message = it) }
        state.notice?.let {
            Text(it, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            if (state.problem.isNotEmpty() || state.attachments.isNotEmpty()) {
                OutlinedButton(onClick = viewModel::clear) { Text("Clear") }
            }
            Button(
                onClick = {
                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                        context = context,
                    ) { viewModel.solve() }
                },
                enabled = !state.loading && (state.problem.isNotBlank() || state.attachments.isNotEmpty()),
            ) {
                Text(if (state.loading) "Solving step by step…" else "Solve Step-by-Step")
            }
        }

        if (state.loading) {
            AiLoadingState(label = "Working through the derivation step by step…")
        }

        state.response?.let { response ->
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    "Verified Mathematical Solution",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                )
                OutlinedButton(onClick = {
                    clipboard.setText(AnnotatedString(response.solution))
                    viewModel.dismissNotice()
                }) { Text("Copy Solution") }
            }
            AiBriefingCard(label = "Solution briefing", content = response.solution)
        }
    }
}