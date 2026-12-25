package com.ravikisan.platform.compose.ui.screens.profileedit

import com.ravikisan.platform.compose.ui.components.common.RnFormSkeleton
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AlternateEmail
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import coil.compose.AsyncImage
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.contract.ProfileImageKind
import com.ravikisan.platform.compose.ui.components.common.showEditFeedback

private val EditTeal = Color(0xFF0B6986)
private val EditTealSoft = Color(0xFFE6F3F8)

private val SUBJECT_OPTIONS = listOf(
    "Mathematics", "Physics", "Chemistry", "Biology",
    "English Literature", "History", "Geography", "Computer Science",
    "Economics", "Political Science",
)

private val GENDER_OPTIONS = listOf("Male", "Female", "Other", "Prefer not to say")
private val CLASS_OPTIONS = listOf("Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12")

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ProfileEditScreen(
    viewModel: ProfileEditViewModel = hiltViewModel(),
    onBack: () -> Unit = {},
    onNavigatePath: (String) -> Unit = {},
    onOpenAuth: () -> Unit = {},
) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val avatarPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        viewModel.uploadImage(ProfileImageKind.AVATAR, uri, context.contentResolver)
    }

    val mediaBusy = state.uploadingKind != null || state.saving
    var showDiscardSheet by remember { mutableStateOf(false) }

    androidx.activity.compose.BackHandler(enabled = state.dirty && !mediaBusy) {
        showDiscardSheet = true
    }

    LaunchedEffect(Unit) {
        viewModel.events.collect { msg ->
            if (msg != "Profile saved.") context.showEditFeedback(msg)
        }
    }

    if (showDiscardSheet) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showDiscardSheet = false },
            sheetState = sheetState,
            containerColor = Color.White,
            shape = RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .background(Color(0xFFFFEDD5), CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(Icons.Filled.WarningAmber, contentDescription = null, tint = Color(0xFFEA580C), modifier = Modifier.size(22.dp))
                    }
                    Column {
                        Text("Discard changes?", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF111827))
                        Text(
                            "You have unsaved changes. Are you sure you want to go back without saving?",
                            fontSize = 13.sp,
                            color = Color(0xFF4B5563),
                        )
                    }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = { showDiscardSheet = false },
                        modifier = Modifier.weight(1f).height(46.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF3F4F6), contentColor = Color(0xFF111827)),
                    ) {
                        Text("Keep editing", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                    Button(
                        onClick = {
                            showDiscardSheet = false
                            viewModel.cancel()
                            context.showEditFeedback("Changes discarded")
                            onBack()
                        },
                        modifier = Modifier.weight(1f).height(46.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEA580C), contentColor = Color.White),
                    ) {
                        Text("Discard", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
                Spacer(Modifier.height(10.dp))
            }
        }
    }

    val saveProfile: () -> Unit = {
        viewModel.save { path ->
            context.showEditFeedback("Profile saved")
            onNavigatePath(path)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F7FA))
            .imePadding(),
    ) {
        // Teal Header: < | Edit Profile | Save
        Surface(color = EditTeal) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(
                    onClick = {
                        if (state.dirty && !mediaBusy) showDiscardSheet = true else onBack()
                    },
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
                Text(
                    "Edit Profile",
                    modifier = Modifier.weight(1f),
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    color = Color.White,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                )
                TextButton(
                    onClick = saveProfile,
                    enabled = state.dirty && !mediaBusy,
                ) {
                    Text(
                        if (state.saving) "Saving" else "Save",
                        color = if (state.dirty && !mediaBusy) Color.White else Color.White.copy(alpha = 0.6f),
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }

        if (!state.signedIn) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(state.error ?: "Sign in to edit your profile.")
                Button(onClick = onOpenAuth, colors = ButtonDefaults.buttonColors(containerColor = EditTeal)) { Text("Sign In") }
            }
            return
        }

        if (state.loading) {
            Box(Modifier.padding(16.dp)) { RnFormSkeleton() }
            return
        }

        val nameParts = state.form.fullName.trim().split(Regex("\\s+"), limit = 2)
        val firstName = nameParts.getOrNull(0).orEmpty()
        val lastName = nameParts.getOrNull(1).orEmpty()

        var genderOpen by remember { mutableStateOf(false) }
        var classOpen by remember { mutableStateOf(false) }
        val currentGender = state.form.extras.occupation?.takeIf { it in GENDER_OPTIONS } ?: "Select gender"
        val currentClass = state.form.extras.education?.takeIf { it in CLASS_OPTIONS } ?: "Class 11"

        val selectedFavSubjects = remember(state.form.extras.skills) {
            state.form.extras.skills.orEmpty().split(",").map { it.trim() }.filter { it.isNotEmpty() }.toSet()
        }
        val selectedInterests = remember(state.form.extras.interests) {
            state.form.extras.interests.orEmpty().split(",").map { it.trim() }.filter { it.isNotEmpty() }.toSet()
        }

        LazyColumn(
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // Avatar Picker
            item {
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    Box(contentAlignment = Alignment.BottomEnd) {
                        Box(
                            modifier = Modifier
                                .size(92.dp)
                                .clip(CircleShape)
                                .background(EditTealSoft)
                                .border(3.dp, Color.White, CircleShape),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (state.avatarUrl != null) {
                                AsyncImage(
                                    model = mediaModel(state.avatarUrl!!),
                                    contentDescription = "Profile photo",
                                    modifier = Modifier.fillMaxSize().clip(CircleShape),
                                    contentScale = ContentScale.Crop,
                                )
                            } else {
                                Icon(Icons.Filled.Person, contentDescription = null, tint = EditTeal, modifier = Modifier.size(38.dp))
                            }
                            if (state.uploadingKind == ProfileImageKind.AVATAR) {
                                CircularProgressIndicator(color = EditTeal, strokeWidth = 2.dp, modifier = Modifier.size(24.dp))
                            }
                        }
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(EditTeal)
                                .border(2.dp, Color.White, CircleShape)
                                .clickable(enabled = !mediaBusy) {
                                    avatarPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(Icons.Filled.CameraAlt, contentDescription = "Change avatar", tint = Color.White, modifier = Modifier.size(15.dp))
                        }
                    }
                }
            }

            state.error?.let { err ->
                item {
                    Text(err, fontSize = 12.sp, color = Color(0xFFB91C1C))
                }
            }

            // Basic Information Card
            item {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Filled.Person, contentDescription = null, tint = EditTeal, modifier = Modifier.size(18.dp))
                            Text("Basic Information", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = EditTeal)
                        }

                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("First Name", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                                OutlinedTextField(
                                    value = firstName,
                                    onValueChange = { f ->
                                        val combined = listOf(f.trim(), lastName).filter { it.isNotEmpty() }.joinToString(" ")
                                        viewModel.onFieldChange("fullName", combined)
                                    },
                                    leadingIcon = { Icon(Icons.Filled.Person, null, modifier = Modifier.size(16.dp)) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth(),
                                )
                            }
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("Last Name", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                                OutlinedTextField(
                                    value = lastName,
                                    onValueChange = { l ->
                                        val combined = listOf(firstName, l.trim()).filter { it.isNotEmpty() }.joinToString(" ")
                                        viewModel.onFieldChange("fullName", combined)
                                    },
                                    leadingIcon = { Icon(Icons.Filled.Person, null, modifier = Modifier.size(16.dp)) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth(),
                                )
                            }
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Username", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                            OutlinedTextField(
                                value = state.form.username,
                                onValueChange = { raw ->
                                    val clean = raw.removePrefix("@").lowercase().filter { it.isLetterOrDigit() || it == '_' || it == '.' }.take(32)
                                    viewModel.onFieldChange("username", clean)
                                },
                                prefix = { Text("@", fontWeight = FontWeight.SemiBold, color = Color(0xFF0284C7)) },
                                placeholder = { Text("e.g. ravikisan01", fontSize = 13.sp) },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                            Text(
                                state.usernameStatus ?: "e.g. @ravikisan01, @badal67 · used for search & mentions (editable every 14 days)",
                                fontSize = 11.sp,
                                color = Color(0xFF6B7280),
                            )
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Bio", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                            OutlinedTextField(
                                value = state.form.bio,
                                onValueChange = { if (it.length <= 160) viewModel.onFieldChange("bio", it) },
                                placeholder = { Text("Tell us about yourself...", fontSize = 13.sp) },
                                leadingIcon = { Icon(Icons.Filled.Edit, null, modifier = Modifier.size(16.dp)) },
                                minLines = 3,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                            Text(
                                "${state.form.bio.length}/160",
                                modifier = Modifier.align(Alignment.End),
                                fontSize = 11.sp,
                                color = Color(0xFF6B7280),
                            )
                        }
                    }
                }
            }

            // Academic Information Card
            item {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Filled.School, contentDescription = null, tint = EditTeal, modifier = Modifier.size(18.dp))
                            Text("Academic Information", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = EditTeal)
                        }

                        Box {
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("Gender", fontSize = 11.sp, color = EditTeal, fontWeight = FontWeight.SemiBold)
                                Surface(
                                    onClick = { genderOpen = true },
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFF9FAFB),
                                    border = BorderStroke(1.dp, EditTeal),
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 12.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Icon(Icons.Filled.Person, null, tint = Color(0xFF4B5563), modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(10.dp))
                                        Text(currentGender, modifier = Modifier.weight(1f), fontSize = 13.sp, color = Color(0xFF111827))
                                        Icon(Icons.Filled.KeyboardArrowDown, null, tint = Color(0xFF4B5563))
                                    }
                                }
                            }
                            DropdownMenu(expanded = genderOpen, onDismissRequest = { genderOpen = false }) {
                                GENDER_OPTIONS.forEach { g ->
                                    DropdownMenuItem(
                                        text = { Text(g) },
                                        onClick = {
                                            viewModel.onExtrasChange("occupation", g)
                                            genderOpen = false
                                        },
                                    )
                                }
                            }
                        }

                        Box {
                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("Class Level", fontSize = 11.sp, color = Color(0xFF4B5563), fontWeight = FontWeight.SemiBold)
                                Surface(
                                    onClick = { classOpen = true },
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFF3F4F6),
                                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 12.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                    ) {
                                        Icon(Icons.Filled.Bookmark, null, tint = Color(0xFF4B5563), modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(10.dp))
                                        Text(currentClass, modifier = Modifier.weight(1f), fontSize = 13.sp, color = Color(0xFF111827))
                                        Icon(Icons.Filled.KeyboardArrowDown, null, tint = Color(0xFF4B5563))
                                    }
                                }
                            }
                            DropdownMenu(expanded = classOpen, onDismissRequest = { classOpen = false }) {
                                CLASS_OPTIONS.forEach { c ->
                                    DropdownMenuItem(
                                        text = { Text(c) },
                                        onClick = {
                                            viewModel.onExtrasChange("education", c)
                                            classOpen = false
                                        },
                                    )
                                }
                            }
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("School/Institution", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                            OutlinedTextField(
                                value = state.form.extras.intro.orEmpty(),
                                onValueChange = { viewModel.onExtrasChange("intro", it) },
                                leadingIcon = { Icon(Icons.Filled.School, null, modifier = Modifier.size(16.dp)) },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text("Location", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color(0xFF1F2937))
                            OutlinedTextField(
                                value = state.form.location,
                                onValueChange = { viewModel.onFieldChange("location", it) },
                                leadingIcon = { Icon(Icons.Filled.LocationOn, null, modifier = Modifier.size(16.dp)) },
                                singleLine = true,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                    }
                }
            }

            // Favorite Subjects Card
            item {
                ChipSelectCard(
                    icon = Icons.Filled.Star,
                    title = "Favorite Subjects",
                    subtitle = "Academic subjects you enjoy studying",
                    selected = selectedFavSubjects,
                    onToggle = { subj ->
                        val next = if (subj in selectedFavSubjects) selectedFavSubjects - subj else selectedFavSubjects + subj
                        viewModel.onExtrasChange("skills", next.joinToString(", "))
                    },
                )
            }

            // Interests Card
            item {
                ChipSelectCard(
                    icon = Icons.Filled.Favorite,
                    title = "Interests",
                    subtitle = "Your hobbies and activities outside of school",
                    selected = selectedInterests,
                    onToggle = { item ->
                        val next = if (item in selectedInterests) selectedInterests - item else selectedInterests + item
                        viewModel.onExtrasChange("interests", next.joinToString(", "))
                    },
                )
            }

            // Social Media Card
            item {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Filled.Link, contentDescription = null, tint = EditTeal, modifier = Modifier.size(18.dp))
                            Text("Social Media", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = EditTeal)
                        }
                        OutlinedTextField(
                            value = state.form.website,
                            onValueChange = { viewModel.onFieldChange("website", it) },
                            placeholder = { Text("TikTok URL or @handle", fontSize = 13.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                        )
                        OutlinedTextField(
                            value = state.form.extras.instagram.orEmpty(),
                            onValueChange = { viewModel.onExtrasChange("instagram", it) },
                            placeholder = { Text("Instagram URL or @handle", fontSize = 13.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                        )
                        OutlinedTextField(
                            value = state.form.extras.linkedin.orEmpty(),
                            onValueChange = { viewModel.onExtrasChange("linkedin", it) },
                            placeholder = { Text("Facebook URL or profile", fontSize = 13.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Text(
                            "These links will be visible on your profile.",
                            fontSize = 11.sp,
                            color = Color(0xFF6B7280),
                        )
                    }
                }
            }
        }

        // Bottom Save Profile bar
        Surface(
            color = Color.White,
            border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
        ) {
            Button(
                onClick = saveProfile,
                enabled = state.dirty && !mediaBusy,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 10.dp)
                    .height(48.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = EditTeal),
            ) {
                Icon(Icons.Filled.Save, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(
                    if (state.saving) "Saving…" else "Save Profile",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ChipSelectCard(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String,
    selected: Set<String>,
    onToggle: (String) -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = Color.White,
        border = BorderStroke(1.dp, Color(0xFFE5E7EB)),
    ) {
        Column(
            modifier = Modifier.fillMaxWidth().padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(icon, contentDescription = null, tint = EditTeal, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Column(Modifier.weight(1f)) {
                    Text(title, fontSize = 15.sp, fontWeight = FontWeight.Bold, color = EditTeal)
                    Text(subtitle, fontSize = 11.sp, color = Color(0xFF6B7280))
                }
                Text("${selected.size} selected", fontSize = 11.sp, color = Color(0xFF6B7280))
            }
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                SUBJECT_OPTIONS.forEach { item ->
                    val active = item in selected
                    Surface(
                        onClick = { onToggle(item) },
                        shape = RoundedCornerShape(10.dp),
                        color = if (active) EditTealSoft else Color(0xFFF3F4F6),
                        border = BorderStroke(1.dp, if (active) EditTeal else Color(0xFFE5E7EB)),
                    ) {
                        Text(
                            item,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                            fontSize = 12.sp,
                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                            color = if (active) EditTeal else Color(0xFF1F2937),
                        )
                    }
                }
            }
        }
    }
}

private fun mediaModel(url: String): Any = if (url.startsWith("/")) "${BuildConfig.API_BASE}$url" else url
