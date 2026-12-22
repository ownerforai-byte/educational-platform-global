package com.ravikisan.platform.compose.core.network

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class LiveConnectionState(
    val isOnline: Boolean = true,
    val transportLabel: String = "Online",
    /** Increments every time the device transitions Offline -> Online. */
    val reconnectEpoch: Int = 0,
    val awaitingValidation: Boolean = false,
) {
    fun update(available: Boolean, validated: Boolean, transport: String): LiveConnectionState {
        val online = available && validated
        return LiveConnectionState(
            isOnline = online,
            transportLabel = if (online) transport else "Offline",
            reconnectEpoch = if (!isOnline && online) reconnectEpoch + 1 else reconnectEpoch,
            awaitingValidation = available && !online,
        )
    }
}

/**
 * Real-time OS connectivity observer backed by `ConnectivityManager.NetworkCallback`.
 * Lets screens react instantaneously to Wi-Fi/Mobile drops and auto-refresh once on reconnect.
 */
object LiveConnectionObserver {
    private val _state = MutableStateFlow(LiveConnectionState())
    val state: StateFlow<LiveConnectionState> = _state.asStateFlow()

    private var started = false
    private var manager: ConnectivityManager? = null

    fun start(context: Context) {
        if (started) return
        val cm = context.applicationContext.getSystemService(ConnectivityManager::class.java) ?: return
        manager = cm
        started = true
        refresh()

        runCatching {
            cm.registerDefaultNetworkCallback(object : ConnectivityManager.NetworkCallback() {
                override fun onAvailable(network: Network) = refresh()
                override fun onLost(network: Network) = refresh()
                override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) = refresh()
            })
        }.onFailure { started = false }
        refresh()
    }

    @Synchronized
    fun refresh() {
        val cm = manager ?: return
        val active = cm.activeNetwork
        val caps = active?.let { cm.getNetworkCapabilities(it) }
        val available = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
        val validated = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) == true
        val label = when {
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true -> "Wi-Fi"
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) == true -> "Mobile"
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) == true -> "Ethernet"
            else -> "Online"
        }
        _state.value = _state.value.update(available, validated, label)
    }
}
