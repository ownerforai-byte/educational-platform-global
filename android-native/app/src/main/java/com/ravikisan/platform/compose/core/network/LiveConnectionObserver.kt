package com.ravikisan.platform.compose.core.network

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class LiveConnectionState(
    val isOnline: Boolean = true,
    val transportLabel: String = "Online",
    /** Increments every time the device transitions Offline -> Online. */
    val reconnectEpoch: Int = 0,
)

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
        _state.value = readCurrentState(cm, previousOnline = true, currentEpoch = 0)

        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()

        runCatching {
            cm.registerNetworkCallback(
                request,
                object : ConnectivityManager.NetworkCallback() {
                    override fun onAvailable(network: Network) {
                        val prev = _state.value
                        _state.value = readCurrentState(cm, prev.isOnline, prev.reconnectEpoch)
                    }

                    override fun onLost(network: Network) {
                        val prev = _state.value
                        _state.value = readCurrentState(cm, prev.isOnline, prev.reconnectEpoch)
                    }

                    override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) {
                        val prev = _state.value
                        _state.value = readCurrentState(cm, prev.isOnline, prev.reconnectEpoch)
                    }
                },
            )
        }
    }

    private fun readCurrentState(
        cm: ConnectivityManager,
        previousOnline: Boolean,
        currentEpoch: Int,
    ): LiveConnectionState {
        val active = cm.activeNetwork
        val caps = active?.let { cm.getNetworkCapabilities(it) }
        val online = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
        val label = when {
            !online -> "Offline"
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true -> "Wi-Fi"
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) == true -> "Mobile"
            caps?.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) == true -> "Ethernet"
            else -> "Online"
        }
        val nextEpoch = if (!previousOnline && online) currentEpoch + 1 else currentEpoch
        return LiveConnectionState(
            isOnline = online,
            transportLabel = label,
            reconnectEpoch = nextEpoch,
        )
    }
}
