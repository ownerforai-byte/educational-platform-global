package com.ravikisan.platform.compose.ui.screens.ai

import android.app.Activity
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.hilt.navigation.compose.hiltViewModel
import com.ravikisan.platform.compose.data.repository.AiChatRepository
import com.ravikisan.platform.compose.data.repository.AiChatTurn
import com.ravikisan.platform.compose.data.repository.PersonalStoreRepository
import com.ravikisan.platform.compose.data.session.SessionStore
import com.ravikisan.platform.compose.navigation.Routes
import com.ravikisan.platform.compose.ui.components.chat.ChatBubble
import com.ravikisan.platform.compose.ui.components.chat.ChatComposer
import com.ravikisan.platform.compose.ui.components.chat.ChatThinkingBubble
import com.ravikisan.platform.compose.ui.components.chat.VeerChip
import com.ravikisan.platform.compose.ui.components.chat.VeerScroll
import com.ravikisan.platform.compose.ui.components.chat.VeerSection
import com.ravikisan.platform.compose.ui.components.chat.encodeImageUriToDataUrl
import com.ravikisan.platform.compose.ui.theme.RnAccent
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import com.ravikisan.platform.compose.ui.components.chat.rememberChatAttachments
import com.ravikisan.platform.compose.ui.components.chat.rememberVoiceInput

/**
 * The mode console — native port of `TutorConsole`
 * (`frontend/features/ai/components/tutor-console.tsx`) serving the deep-link
 * consoles /chat/nepali (नेपाली mode preselected) and /chat/grammar (Grammar
 * mode preselected). Seven modes, per-mode starters, the live SSE channel
 * with the server console id (`console: "nepali" | "grammar"`), the guest
 * trial mirror (3/day, server-attested), Stop semantics and the honest
 * failure copy — all identical to the website.
 *
 * The small mode-focus system block rides the request exactly as the website
 * sends it; the FULL platform prompt is merged server-side on every /api/ai
 * reply, so no prompt logic is duplicated here.
 */

/** Device-local preference seam (production: encrypted personal store). */
interface AiConsolePrefs {
    suspend fun read(key: String): String?
    suspend fun write(key: String, value: String)
}

/** Production binding over the existing [PersonalStoreRepository]. */
class PersonalStoreConsolePrefs(
    private val store: PersonalStoreRepository,
) : AiConsolePrefs {
    override suspend fun read(key: String): String? = store.read(key)
    override suspend fun write(key: String, value: String) = store.write(key, value)
}

data class AiConsoleMode(val id: String, val subjectSlug: String? = null, val console: String? = null)

val AI_CONSOLE_MODES = listOf(
    AiConsoleMode("General"),
    AiConsoleMode("Physics", "physics"),
    AiConsoleMode("Chemistry", "chemistry"),
    AiConsoleMode("Biology", "biology"),
    AiConsoleMode("Mathematics", "mathematics"),
    AiConsoleMode("नेपाली", "nepali", "nepali"),
    AiConsoleMode("Grammar", "english", "grammar"),
)

data class AiConsoleStarter(val category: String, val text: String)

private val GENERAL_STARTERS = listOf(
    AiConsoleStarter("Physics", "Derive the Lens Maker's formula step by step with sign conventions."),
    AiConsoleStarter("Chemistry", "Explain the Inert Pair Effect in heavier p-block elements with examples."),
    AiConsoleStarter("Biology", "Describe the steps of DNA replication and role of DNA Polymerase III."),
    AiConsoleStarter("Mathematics", "Prove that lim(x->0) [sin(x)/x] = 1 using Sandwich (Squeeze) Theorem."),
    AiConsoleStarter("Physics", "Explain Carnot engine cycle and maximum theoretical efficiency."),
    AiConsoleStarter("Chemistry", "Compare SN1 and SN2 reaction mechanisms, kinetics, and stereochemistry."),
    AiConsoleStarter("Physics", "Explain why the sky is blue using Rayleigh scattering — NEB style."),
    AiConsoleStarter("Biology", "Compare aerobic and anaerobic respiration with their ATP yields."),
    AiConsoleStarter("Mathematics", "Complete the square for x² + 6x + 5 and state the vertex form."),
    AiConsoleStarter("Chemistry", "Balance the redox reaction KMnO₄ + Fe²⁺ in acidic medium, step by step."),
    // Nepali-context ideas, so the pool is not only English-medium examples.
    AiConsoleStarter("नेपाली", "नेपालका जलविद्युत् आयोजनाले ऊर्जा उत्पादनमा भौतिकीका कुन-कुन नियम प्रयोग गर्छन्? उदाहरणसहित बुझाउनुहोस्।"),
    AiConsoleStarter("नेपाली", "हिमालको उचाइमा वायुमण्डलीय दबाव घट्नुको कारण र यसले श्वासप्रश्वासमा पार्ने असर व्याख्या गर्नुहोस्।"),
    AiConsoleStarter("नेपाली", "तेराई र हिमाली भेगका जैविक विविधता फरक हुनुका पारिस्थितिक कारण के हुन्? तुलना गर्नुहोस्।"),
    AiConsoleStarter("नेपाली", "ाषाढ़, चैत, बैशाख - नेपाली महिना र ऋतुबीचको सम्बन्ध गणितीय रूपमा देखाउनुहोस् (सूर्यको उत्तरायण/दक्षिणायन)।"),
    AiConsoleStarter("नेपाली", "नेपालको त्रिभुवन विमानस्थलजस्तो उच्च-तापक्रम (रारा, काठमाडौँ) मा भौतिक परिवर्तन कसरी फरक पर्छ? उदाहरण दिनुहोस्।"),
    AiConsoleStarter("नेपाली", "चाड़पर्व (दशैं, तिहार, छठ) मा प्रयोग हुने रंग, दीप र ध्वनिको वैज्ञानिक पक्ष व्याख्या गर्नुहोस्।"),
)

val AI_CONSOLE_STARTERS: Map<String, List<AiConsoleStarter>> = mapOf(
    "General" to GENERAL_STARTERS,
    "Physics" to listOf(
        AiConsoleStarter("Physics", "Derive the Lens Maker's formula step by step with sign conventions."),
        AiConsoleStarter("Physics", "Explain Carnot engine cycle and maximum theoretical efficiency."),
        AiConsoleStarter("Physics", "A ball is thrown at 30° — find time of flight, range and max height (g = 10)."),
        AiConsoleStarter("Physics", "Why is the total mechanical energy conserved in simple harmonic motion?"),
        AiConsoleStarter("Physics", "State and verify the work–energy theorem for a block pushed on a rough floor."),
        AiConsoleStarter("Physics", "Derive the time period of a simple pendulum and list its assumptions."),
    ),
    "Chemistry" to listOf(
        AiConsoleStarter("Chemistry", "Explain the Inert Pair Effect in heavier p-block elements with examples."),
        AiConsoleStarter("Chemistry", "Compare SN1 and SN2 reaction mechanisms, kinetics, and stereochemistry."),
        AiConsoleStarter("Chemistry", "Use Hess's law to find the enthalpy of formation of methane from combustion data."),
        AiConsoleStarter("Chemistry", "Explain sp² hybridisation in ethene with bond angles and orbital overlap."),
        AiConsoleStarter("Chemistry", "Explain the buffer action of CH₃COONa + CH₃COOH with Henderson's equation."),
        AiConsoleStarter("Chemistry", "Why does MO theory predict O₂ is paramagnetic? Work it out from bond order."),
    ),
    "Biology" to listOf(
        AiConsoleStarter("Biology", "Describe the steps of DNA replication and role of DNA Polymerase III."),
        AiConsoleStarter("Biology", "Explain Mendelian dihybrid inheritance with the 9:3:3:1 ratio."),
        AiConsoleStarter("Biology", "Walk through the light reaction of photosynthesis — photosystems I and II."),
        AiConsoleStarter("Biology", "How does energy flow through a 10% efficient ecosystem food chain?"),
        AiConsoleStarter("Biology", "Explain the lac operon as a negative inducible system."),
        AiConsoleStarter("Biology", "Trace blood flow through the human heart, naming every valve."),
    ),
    "Mathematics" to listOf(
        AiConsoleStarter("Mathematics", "Prove that lim(x->0) [sin(x)/x] = 1 using Sandwich (Squeeze) Theorem."),
        AiConsoleStarter("Mathematics", "Show every determinant property with a worked 3×3 example."),
        AiConsoleStarter("Mathematics", "Explain integration by parts with the ILATE rule and two examples."),
        AiConsoleStarter("Mathematics", "When do two vectors have zero cross product? Prove it geometrically."),
        AiConsoleStarter("Mathematics", "Find the area bounded by y = x² and y = x using integration."),
        AiConsoleStarter("Mathematics", "Explain Bayes' theorem with a NEB-style probability example."),
    ),
    "नेपाली" to listOf(
        // व्याकरण
        AiConsoleStarter("नेपाली व्याकरण", "विभक्ति र प्रयोग फरक के हो? उदाहरणसहित पूरै व्याख्या गर्नुहोस्।"),
        AiConsoleStarter("नेपाली व्याकरण", "कर्ता, कर्म र भावकारकका धातुरूप छुट्याउनुहोस् र प्रयोग देखाउनुहोस्।"),
        AiConsoleStarter("नेपाली व्याकरण", "पदवर्गका भेद (नाम, सर्वनाम, क्रियायोगी, नामयोगी) उदाहरणसहित बुझाउनुहोस्।"),
        AiConsoleStarter("नेपाली व्याकरण", "संधि र समासबीचको फरक के हो? दुई-दुई उदाहरण दिनुहोस्।"),
        // कविता
        AiConsoleStarter("नेपाली कविता", "कविताको रस र अलंकार पहिचान गर्ने तरिका बताउनुहोस्, एउटा कवितांशमा देखाउनुहोस्।"),
        AiConsoleStarter("नेपाली कविता", "लघुगीत र गजलबीचको भेद र प्रत्येकको लय कसरी बन्छ? उदाहरणसहित।"),
        // कथा / निबन्ध
        AiConsoleStarter("नेपाली कथा", "कथाका तत्त्व (कथाबीज, पात्र, द्वन्द्व, वातावरण) एउटा छोटो कथामा देखाउनुहोस्।"),
        AiConsoleStarter("नेपाली निबन्ध", "वर्णनात्मक र विचारात्मक निबन्ध फरक के हो? एउटै विषयमा दुवै शैलीका रूपरेखा दिनुहोस्।"),
        // नाटक / जीवनी / पत्र
        AiConsoleStarter("नेपाली नाटक", "नाटक र एकाङ्कीबीचको भेद, र नाटक एकाङ्कीका मुख्य तत्त्व बुझाउनुहोस्।"),
        AiConsoleStarter("नेपाली जीवनी", "जीवनी लेख्दा पालना गर्नुपर्ने मुख्य कुरा के के हुन्? एउटा छोटो नमूना दिनुहोस्।"),
        AiConsoleStarter("नेपाली पत्र", "औपचारिक पत्र र अनौपचारिक पत्रको ढाँचा फरक देखाउनुहोस्, एउटा विषयमा दुवै लेख्नुहोस्।"),
        // भाषाका थप
        AiConsoleStarter("नेपाली भाषा", "नेपाली भाषाको उत्पत्ति र लिपि (देवनागरी) को विशेषता संक्षेपमा बताउनुहोस्।"),
        AiConsoleStarter("नेपाली छन्द", "अनुष्टुप्, शार्दूलविक्रीडित र मन्दाक्रान्ता छन्दको लक्षण उदाहरणसहित छुट्याउनुहोस्।"),
    ),
    "Grammar" to listOf(
        AiConsoleStarter("Grammar", "Explain clauses with their types — with citations from a grammar book."),
        AiConsoleStarter("Grammar", "Teach the English tenses from origin — why each tense exists and how it formed."),
        AiConsoleStarter("Grammar", "Explain subject–verb agreement with wrong examples and why they are wrong."),
        AiConsoleStarter("Writing", "Generate 10 essay ideas for NEB practice and outline the best one."),
        AiConsoleStarter("Language dev", "How do I build my English vocabulary from roots, prefixes and suffixes?"),
    ),
)

/** The mode-focus block — verbatim from `systemMessageFor` (tutor-console.tsx). */
fun consoleFocusFor(modeId: String): String = when (modeId) {
    "General" -> ""
    "नेपाली" -> "\n\nCONSOLE (नेपाली): this is the pure-Nepali console — NEB Class 11/12 नेपाली only, and EVERY reply is written in नेपाली whatever language the question is asked in (the server console rules below are absolute)."
    "Grammar" -> "\n\nCONSOLE (GRAMMAR): this console teaches the English language itself — grammar, language development, writing skill and idea generation — origin-first and with citations from attached sources; no other subject."
    else -> "\n\nSUBJECT FOCUS (${modeId.uppercase()}): frame every reply through $modeId first — $modeId syllabus terms, notation, classic NEB $modeId questions and the usual exam traps in this topic. Touch other subjects only when the question truly demands it."
}

private const val STYLE_BLOCK =
    "\n\nSTYLE: beginner-friendly, full of concrete ideas and examples, never vague. Use the FULL chat history as context — summarise, plan, habits, weak points, and key terms from what the learner already asked, subject by subject when relevant. Do not truncate useful reasoning."

@HiltViewModel
class AiModeConsoleViewModel @Inject constructor(
    repository: AiChatRepository,
    sessionStore: SessionStore,
    private val prefs: AiConsolePrefs,
) : AiStreamingViewModel(repository, sessionStore) {

    constructor(
        repository: AiChatRepository,
        sessionStore: SessionStore,
        prefs: AiConsolePrefs,
        scope: CoroutineScope,
    ) : this(repository, sessionStore, prefs) {
        this.scope = scope
    }

    private val _mode = MutableStateFlow("General")
    val mode: StateFlow<String> = _mode.asStateFlow()

    private val _guestCount = MutableStateFlow(0)
    val guestCount: StateFlow<Int> = _guestCount.asStateFlow()

    private val _online = MutableStateFlow<Boolean?>(null)
    val online: StateFlow<Boolean?> = _online.asStateFlow()

    private val _spark = MutableStateFlow(SparkStripState())
    val spark: StateFlow<SparkStripState> = _spark.asStateFlow()

    private val _attachments = MutableStateFlow<List<String>>(emptyList())
    val attachments: StateFlow<List<String>> = _attachments.asStateFlow()

    private var sessionId: String = newConsoleSessionId()

    val signedIn: Boolean get() = sessionStore.isSignedIn
    val guestLimited: Boolean get() = !signedIn && _guestCount.value >= GUEST_TRIAL_LIMIT

    /**
     * [initialConsole] is the deep-link preselect ("nepali" | "grammar"): it
     * wins over the stored mode and becomes the new stored one, exactly as if
     * the chip had been tapped.
     */
    fun start(initialConsole: String? = null) {
        scope.launch {
            val stored = prefs.read("ai_cluster_console_mode")
            val initial = when (initialConsole) {
                "nepali" -> "नेपाली"
                "grammar" -> "Grammar"
                else -> null
            }
            val mode = initial ?: stored?.takeIf { m -> AI_CONSOLE_MODES.any { it.id == m } } ?: "General"
            _mode.value = mode
            if (initial != null) prefs.write("ai_cluster_console_mode", mode)
            val guestUsed = prefs.read("ai_cluster_guest_count")?.toIntOrNull()?.coerceIn(0, GUEST_TRIAL_LIMIT) ?: 0
            _guestCount.value = guestUsed
            _online.value = repository.status().online
            _spark.value = loadSparkStrip(repository, sessionStore.getUser(), guestUsed)
        }
    }

    fun addAttachment(dataUrl: String) {
        val current = _attachments.value
        if (current.size < 4) _attachments.value = current + dataUrl
    }

    fun removeAttachment(index: Int) {
        val current = _attachments.value
        if (index in current.indices) {
            _attachments.value = current.filterIndexed { i, _ -> i != index }
        }
    }

    fun setLocalError(msg: String) {
        _error.value = msg
    }

    fun selectMode(modeId: String) {
        if (AI_CONSOLE_MODES.none { it.id == modeId }) return
        _mode.value = modeId
        scope.launch { prefs.write("ai_cluster_console_mode", modeId) }
    }

    fun newConversation() {
        if (isStreaming.value) return
        sessionId = newConsoleSessionId()
        _messages.value = emptyList()
        _error.value = null
    }

    /** Enhance a rough draft; on any failure keep the original (website rule). */
    fun enhance(draft: String) {
        val text = draft.trim()
        if (text.isEmpty() || _enhancing.value) return
        _enhancing.value = true
        scope.launch {
            repository.enhancePrompt(text).onSuccess { enhanced ->
                if (enhanced.isNotBlank()) _enhancedDraft.value = enhanced
            }
            _enhancing.value = false
        }
    }

    private val _enhancing = MutableStateFlow(false)
    val enhancing: StateFlow<Boolean> = _enhancing.asStateFlow()

    private val _enhancedDraft = MutableStateFlow<String?>(null)
    val enhancedDraft: StateFlow<String?> = _enhancedDraft.asStateFlow()

    fun consumeEnhancedDraft() {
        _enhancedDraft.value = null
    }

    fun send(text: String) {
        val pendingImages = _attachments.value
        val content = text.trim().ifEmpty {
            if (pendingImages.isNotEmpty()) VeerChatViewModel.PHOTO_ONLY_PROMPT else ""
        }
        if (content.isEmpty() || isStreaming.value) return
        if (guestLimited) {
            _error.value = "You've used all your free chat messages for today. Sign in to keep asking Verner and save your chat history."
            return
        }
        _attachments.value = emptyList()
        val modeDef = AI_CONSOLE_MODES.find { it.id == _mode.value } ?: AI_CONSOLE_MODES.first()
        val focus = consoleFocusFor(modeDef.id)
        // Full conversation budget (owner 2026-12-20: "ai dont lose context
        // everywhere") — the Nepali and grammar consoles share this VM and now
        // carry the thread instead of a flat 8-message cut.
        val history = VeerChatViewModel.contextTurns(_messages.value)
            .map { AiChatTurn(if (it.role == ChatRole.USER) "user" else "assistant", it.text) }
        val turns = buildList {
            if (focus.isNotEmpty()) add(AiChatTurn("system", focus + STYLE_BLOCK))
            addAll(history)
            add(AiChatTurn("user", content, images = pendingImages))
        }
        streamReply(
            turns = turns,
            userText = content,
            console = modeDef.console,
            session = sessionId,
            persistSession = if (signedIn) sessionId else null,
            guestMode = !signedIn,
            onGuestExhausted = { mirrorGuestCount(GUEST_TRIAL_LIMIT) },
            onComplete = { _, remaining ->
                if (!signedIn) {
                    val used = remaining?.let { (GUEST_TRIAL_LIMIT - it).coerceIn(0, GUEST_TRIAL_LIMIT) }
                        ?: (_guestCount.value + 1).coerceAtMost(GUEST_TRIAL_LIMIT)
                    mirrorGuestCount(used)
                }
            },
        )
    }

    private fun mirrorGuestCount(used: Int) {
        _guestCount.value = used
        scope.launch { prefs.write("ai_cluster_guest_count", used.toString()) }
    }

    private fun newConsoleSessionId(): String =
        AiHistorySessions.newThread(AiHistorySessions.CONSOLE)
}

/**
 * The console surface. [initialConsole] preselects the mode for the deep-link
 * routes; the composer, starters, Stop button and error banner follow the
 * website's TutorConsole flow.
 */
@Composable
fun AiModeConsoleScreen(
    title: String,
    initialConsole: String? = null,
    onNavigate: (String) -> Unit = {},
    viewModel: AiModeConsoleViewModel = hiltViewModel(),
) {
    val messages by viewModel.messages.collectAsState()
    val isStreaming by viewModel.isStreaming.collectAsState()
    val phase by viewModel.phase.collectAsState()
    val error by viewModel.error.collectAsState()
    val mode by viewModel.mode.collectAsState()
    val guestCount by viewModel.guestCount.collectAsState()
    val online by viewModel.online.collectAsState()
    val spark by viewModel.spark.collectAsState()
    val enhancing by viewModel.enhancing.collectAsState()
    val enhancedDraft by viewModel.enhancedDraft.collectAsState()
    val attachments by viewModel.attachments.collectAsState()
    var input by remember { mutableStateOf("") }
    val listState = rememberLazyListState()
    val context = LocalContext.current

    // Owner 2026-12-08: rich attachment sources (camera / gallery / files) +
    // a working mic (SpeechRecognizer with runtime permission, intent fallback).
    val attachSources = rememberChatAttachments(
        onImages = { urls -> urls.forEach(viewModel::addAttachment) },
        onText = { fileName, content ->
            input = ("$input\n\n[Attached file: $fileName]\n$content").trim()
        },
        onError = viewModel::setLocalError,
    )
    val voiceInput = rememberVoiceInput(
        langTag = if (mode == "नेपाली") "ne-NP" else "en-US",
        onResult = { spoken -> input = if (input.isBlank()) spoken else "${input.trimEnd()} $spoken" },
        onError = viewModel::setLocalError,
    )

    LaunchedEffect(enhancedDraft) {
        enhancedDraft?.let {
            input = it
            viewModel.consumeEnhancedDraft()
        }
    }
    LaunchedEffect(Unit) { viewModel.start(initialConsole) }
    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0
    LaunchedEffect(messages.size, messages.lastOrNull()?.text?.length, imeVisible) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    val thinking = isStreaming && (
        messages.lastOrNull()?.let { it.role == ChatRole.ASSISTANT && it.text.isEmpty() } == true || phase != null
        )

    Column(Modifier.fillMaxSize()) {
        // Web TutorConsole header: gradient logo + "Verner AI" + console title.
        Row(
            Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(32.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(RnAccent.emerald, MaterialTheme.colorScheme.primary),
                        ),
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Filled.AutoAwesome,
                    contentDescription = null,
                    modifier = Modifier.size(16.dp),
                    tint = MaterialTheme.colorScheme.onPrimary,
                )
            }
            Text(
                "Verner AI",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = androidx.compose.ui.text.font.FontWeight.ExtraBold,
                letterSpacing = 0.08.em,
                color = MaterialTheme.colorScheme.onSurface,
            )
            Text(
                title,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1,
                modifier = Modifier.weight(1f),
            )
            AiStatusDot(online = online)
            IconButton(onClick = viewModel::newConversation, enabled = !isStreaming) {
                Icon(Icons.Filled.Add, contentDescription = "New conversation")
            }
        }
        Column(Modifier.padding(horizontal = 12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            AiPlanStrip(
                state = spark,
                onSignIn = { AiClusterNav.routeForWebHref("/login")?.let(onNavigate) },
            )
            // Subjects — the mode picker (web VeerSection + VeerChip rail).
            VeerSection(title = "Subjects", scroll = VeerScroll.X) {
                AI_CONSOLE_MODES.forEach { m ->
                    VeerChip(
                        label = m.id,
                        active = mode == m.id,
                        onClick = { viewModel.selectMode(m.id) },
                    )
                }
            }
            if (!viewModel.signedIn) {
                Text(
                    if (guestCount < GUEST_TRIAL_LIMIT) "${GUEST_TRIAL_LIMIT - guestCount} of $GUEST_TRIAL_LIMIT free AI sparks left today · sign in for a higher allowance"
                    else "Today's AI sparks used · sign in for your tier allowance & saved history",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            error?.let { message ->
                com.ravikisan.platform.compose.ui.components.common.StudyNotice(
                    message, viewModel::clearError,
                    if (message.startsWith("Reply shown here.")) viewModel::retryHistory else null,
                )
            }
        }

        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            state = listState,
            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            if (messages.isEmpty()) {
                item {
                    // Web home starters: VeerChip(label = category).
                    VeerSection(title = "Suggestions", scroll = VeerScroll.WRAP) {
                        AI_CONSOLE_STARTERS[mode].orEmpty().forEach { starter ->
                            VeerChip(
                                label = starter.category,
                                onClick = {
                                    com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                        context = context,
                                    ) { viewModel.send(starter.text) }
                                },
                            )
                        }
                    }
                }
            }
            items(messages, key = { it.hashCode() }) { message ->
                val isLatestAssistant = !isStreaming && message == messages.lastOrNull { it.role == ChatRole.ASSISTANT }
                val modeSlug = AI_CONSOLE_MODES.find { it.id == mode }?.subjectSlug
                ChatBubble(
                    message = message,
                    onRegenerate = if (isLatestAssistant) {
                        {
                            messages.lastOrNull { it.role == ChatRole.USER }?.let {
                                com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                    context = context,
                                ) { viewModel.send(it.text) }
                            }
                        }
                    } else null,
                    onDeeper = if (isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(GO_DEEPER_INSTRUCTION) }
                        }
                    } else null,
                    onShorter = if (isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(KEEP_IT_SHORT_INSTRUCTION) }
                        }
                    } else null,
                    onSummarize = if (isLatestAssistant) {
                        {
                            com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                                context = context,
                            ) { viewModel.send(VeerChatViewModel.SUMMARIZE_INSTRUCTION) }
                        }
                    } else null,
                    onQuizMe = if (isLatestAssistant) {
                        {
                            val topic = messages.lastOrNull { it.role == ChatRole.USER }?.text ?: message.text
                            AiDraftHandoff.setQuizSeed(modeSlug ?: AiDraftHandoff.inferSubjectSlug(topic), topic)
                            onNavigate(Routes.AI_QUIZ)
                        }
                    } else null,
                )
            }
            if (thinking) {
                item { ChatThinkingBubble(phase = phase) }
            }
        }

        ChatComposer(
            value = input,
            onValueChange = { input = it },
            onSend = {
                val prompt = input
                input = ""
                com.ravikisan.platform.compose.ui.components.ads.TieredAdGate.runWithAdGate(
                    context = context,
                ) { viewModel.send(prompt) }
            },
            onStop = viewModel::stopStreaming,
            isStreaming = isStreaming,
            placeholder = if (mode == "नेपाली") "नेपालीमा प्रश्न सोध्नुहोस्…" else "Ask Verner anything…",
            onEnhance = { viewModel.enhance(input) },
            enhancing = enhancing,
            attachments = attachments,
            onAttach = attachSources.open,
            onRemoveAttachment = viewModel::removeAttachment,
            onVoiceInput = voiceInput,
        )
    }
}
