package com.ravikisan.platform.compose.ui.screens.notes

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ravikisan.platform.compose.core.contract.DiagramImageDto
import com.ravikisan.platform.compose.data.api.RnApi
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * Resolves a note's diagram search query into real licensed files.
 *
 * The note stores a *query*, not an image, so the picture is fetched on demand
 * and cached per query for the life of the screen. A failed lookup is cached as
 * an empty list too, so a card cannot trigger a request loop while offline.
 *
 * Scoped to the navigation entry, so every diagram card on the screen shares one
 * cache instead of one request per card.
 */
@HiltViewModel
class NoteDiagramViewModel @Inject constructor(
    private val api: RnApi,
) : ViewModel() {

    private val _images = MutableStateFlow<Map<String, List<DiagramImageDto>>>(emptyMap())
    val images: StateFlow<Map<String, List<DiagramImageDto>>> = _images.asStateFlow()

    private val _loading = MutableStateFlow<Set<String>>(emptySet())
    val loading: StateFlow<Set<String>> = _loading.asStateFlow()

    fun load(query: String) {
        val key = query.trim()
        if (key.length < 3) return
        if (_images.value.containsKey(key) || key in _loading.value) return

        _loading.update { it + key }
        viewModelScope.launch {
            val found = runCatching { api.mobileDiagrams(key, limit = 3) }
                .getOrNull()
                ?.takeIf { it.isSuccessful }
                ?.body()
                ?.data
                ?.images
                ?.filter { it.url.startsWith("https://") }
                ?: emptyList()
            _images.update { it + (key to found) }
            _loading.update { it - key }
        }
    }
}
