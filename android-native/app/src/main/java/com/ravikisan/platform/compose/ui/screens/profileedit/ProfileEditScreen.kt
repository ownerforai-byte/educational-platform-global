package com.ravikisan.platform.compose.ui.screens.profileedit

import com.ravikisan.platform.compose.ui.components.common.RnFormSkeleton
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import com.ravikisan.platform.compose.ui.components.common.DiscardChangesDialog
import com.ravikisan.platform.compose.ui.components.common.showEditFeedback
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import coil.compose.AsyncImage
import com.ravikisan.platform.compose.BuildConfig
import com.ravikisan.platform.compose.core.contract.ProfileImageKind

/**
 * /profile/edit screen (Wave 3 cluster E), mirroring
 * features/profile/profile-edit-form.tsx (text fields, visibility, optional
 * extras, dirty-gated Save/Cancel, and independent avatar/cover editing).
 */
@Composable
fun ProfileEditScreen(
    viewModel: ProfileEditViewModel = hiltViewModel(),
    onBack: () -> Unit = {},
    onNavigatePath: (String) -> Unit = {},
    onOpenAuth: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    val context = LocalContext.current
    var extrasOpen by remember { mutableStateOf(false) }
    val avatarPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        viewModel.uploadImage(ProfileImageKind.AVATAR, uri, context.contentResolver)
    }
    val coverPicker = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        viewModel.uploadImage(ProfileImageKind.COVER, uri, context.contentResolver)
    }
    val mediaBusy = state.uploadingKind != null || state.saving
    var discard by remember { mutableStateOf<Boolean?>(null) }
    androidx.activity.compose.BackHandler(enabled = state.dirty || mediaBusy) {
        if (!mediaBusy) discard = true
    }
    discard?.let { leave ->
        DiscardChangesDialog({ discard = null }) {
            discard = null
            viewModel.cancel()
            context.showEditFeedback("Changes discarded")
            if (leave) onBack()
        }
    }
    androidx.compose.runtime.LaunchedEffect(state.message) {
        state.message?.takeUnless { it == "Profile saved." }?.let { context.showEditFeedback(it) }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().imePadding().padding(horizontal = 16.dp),
        contentPadding = PaddingValues(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp)) {
                    Text("Account status", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(state.displayName.ifBlank { "Student" }, fontWeight = FontWeight.SemiBold)
                    Text(
                        "Signed-in accounts can edit this profile.",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }

        if (!state.signedIn) {
            item {
                Card(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(state.error ?: "Sign in to edit your profile.")
                        Button(onClick = onOpenAuth) { Text("Sign In") }
                    }
                }
            }
            return@LazyColumn
        }

        if (state.loading) {
            item { RnFormSkeleton() }
            return@LazyColumn
        }

        state.error?.let { err -> item { Text(err, color = MaterialTheme.colorScheme.error) } }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Public profile", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    Field("Display name", state.form.fullName) { viewModel.onFieldChange("fullName", it) }
                    Field("Username", state.form.username, hint = state.usernameStatus) { viewModel.onFieldChange("username", it) }
                    Field("Bio", state.form.bio, singleLine = false) { viewModel.onFieldChange("bio", it) }
                    Field("Location", state.form.location) { viewModel.onFieldChange("location", it) }
                    Field("Website", state.form.website) { viewModel.onFieldChange("website", it) }
                    Text("Visibility", style = MaterialTheme.typography.labelMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("public" to "Public", "members" to "Members only", "private" to "Private").forEach { (value, label) ->
                            FilterChip(
                                selected = state.form.visibility == value,
                                onClick = { viewModel.onFieldChange("visibility", value) },
                                label = { Text(label) },
                            )
                        }
                    }
                    // Web order: the image fields sit inside the Public profile
                    // card after Visibility (profile-edit-form.tsx).
                    ProfileImageSlot(
                        label = "Avatar (any resolution & format)",
                        url = state.avatarUrl,
                        modifier = Modifier.size(72.dp),
                        shape = CircleShape,
                        uploading = state.uploadingKind == ProfileImageKind.AVATAR,
                        busy = mediaBusy,
                        onPick = { avatarPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                        onRemove = { viewModel.removeImage(ProfileImageKind.AVATAR) },
                    )
                    ProfileImageSlot(
                        label = "Cover / Banner (any resolution & format)",
                        url = state.coverUrl,
                        modifier = Modifier.fillMaxWidth().height(96.dp),
                        shape = RoundedCornerShape(12.dp),
                        uploading = state.uploadingKind == ProfileImageKind.COVER,
                        busy = mediaBusy,
                        onPick = { coverPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                        onRemove = { viewModel.removeImage(ProfileImageKind.COVER) },
                    )
                }
            }
        }

        item {
            Card(Modifier.fillMaxWidth()) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    TextButton(onClick = { extrasOpen = !extrasOpen }, contentPadding = PaddingValues(0.dp)) {
                        Text(if (extrasOpen) "More about you (optional) ▲" else "More about you (optional) ▼")
                    }
                    if (extrasOpen) {
                        val e = state.form.extras
                        Field("Occupation", e.occupation ?: "") { viewModel.onExtrasChange("occupation", it) }
                        Field("Education", e.education ?: "") { viewModel.onExtrasChange("education", it) }
                        Field("Skills", e.skills ?: "") { viewModel.onExtrasChange("skills", it) }
                        Field("Interests", e.interests ?: "") { viewModel.onExtrasChange("interests", it) }
                        Field("Portfolio", e.portfolio ?: "") { viewModel.onExtrasChange("portfolio", it) }
                        Field("Short intro", e.intro ?: "", singleLine = false) { viewModel.onExtrasChange("intro", it) }
                        Field("GitHub", e.github ?: "") { viewModel.onExtrasChange("github", it) }
                        Field("X / Twitter", e.twitter ?: "") { viewModel.onExtrasChange("twitter", it) }
                        Field("LinkedIn", e.linkedin ?: "") { viewModel.onExtrasChange("linkedin", it) }
                        Field("Instagram", e.instagram ?: "") { viewModel.onExtrasChange("instagram", it) }
                        Field("YouTube", e.youtube ?: "") { viewModel.onExtrasChange("youtube", it) }
                    }
                }
            }
        }

        item {
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    modifier = Modifier.fillMaxWidth(),
                    onClick = { viewModel.save { path ->
                        context.showEditFeedback("Profile saved")
                        onNavigatePath(path)
                    } },
                    enabled = state.dirty && !mediaBusy,
                ) { Text(if (state.saving) "Saving…" else "Save changes") }
                OutlinedButton(
                    modifier = Modifier.fillMaxWidth(), enabled = !mediaBusy,
                    onClick = { if (state.dirty) discard = false else onBack() },
                ) { Text(if (state.dirty) "Discard changes" else "Back") }
            }
        }
        state.message?.let { msg -> item { Text(msg, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) } }
    }
}

@Composable
private fun ProfileImageSlot(
    label: String,
    url: String?,
    modifier: Modifier,
    shape: Shape,
    uploading: Boolean,
    busy: Boolean,
    onPick: () -> Unit,
    onRemove: () -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(label, style = MaterialTheme.typography.labelMedium)
        Box(
            modifier = modifier.clip(shape).background(MaterialTheme.colorScheme.surfaceVariant),
            contentAlignment = Alignment.Center,
        ) {
            if (url == null) {
                Icon(
                    Icons.Default.Person,
                    contentDescription = "No $label",
                    modifier = Modifier.size(32.dp),
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            } else {
                AsyncImage(
                    model = mediaModel(url),
                    contentDescription = label,
                    modifier = Modifier.matchParentSize(),
                    contentScale = ContentScale.Crop,
                )
            }
            if (uploading) CircularProgressIndicator(modifier = Modifier.size(24.dp), strokeWidth = 2.dp)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedButton(onClick = onPick, enabled = !busy) { Text("Replace") }
            if (url != null) {
                TextButton(onClick = onRemove, enabled = !busy) { Text("Remove") }
            }
        }
    }
}

private fun mediaModel(url: String): Any = if (url.startsWith("/")) "${BuildConfig.API_BASE}$url" else url

@Composable
private fun Field(label: String, value: String, hint: String? = null, singleLine: Boolean = true, onChange: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        OutlinedTextField(
            value = value,
            onValueChange = onChange,
            label = { Text(label) },
            singleLine = singleLine,
            modifier = Modifier.fillMaxWidth(),
        )
        hint?.let { Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
    }
}