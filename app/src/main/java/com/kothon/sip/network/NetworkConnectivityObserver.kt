package com.kothon.sip.network

import android.content.Context
import android.net.ConnectivityManager
import android.net.LinkProperties
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import com.kothon.sip.domain.model.NetworkStatusInfo
import com.kothon.sip.domain.model.NetworkType
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.net.Inet4Address

/**
 * Event-driven ConnectivityManager observer for Wi-Fi / Mobile Data VoIP transitions.
 * Avoids polling to conserve battery.
 */
class NetworkConnectivityObserver(
    context: Context,
    private val onNetworkChanged: (NetworkStatusInfo) -> Unit
) {
    private val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager

    private val _status = MutableStateFlow(readCurrentStatus())
    val status: StateFlow<NetworkStatusInfo> = _status.asStateFlow()

    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) = refresh()
        override fun onLost(network: Network) = refresh()
        override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) = refresh()
        override fun onLinkPropertiesChanged(network: Network, linkProperties: LinkProperties) = refresh()
    }

    fun start() {
        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        connectivityManager.registerNetworkCallback(request, callback)
        refresh()
    }

    fun stop() {
        runCatching { connectivityManager.unregisterNetworkCallback(callback) }
    }

    private fun refresh() {
        val latest = readCurrentStatus()
        if (latest != _status.value) {
            _status.value = latest
            onNetworkChanged(latest)
        }
    }

    private fun readCurrentStatus(): NetworkStatusInfo {
        val activeNetwork = connectivityManager.activeNetwork ?: return NetworkStatusInfo()
        val caps = connectivityManager.getNetworkCapabilities(activeNetwork) ?: return NetworkStatusInfo()
        val links = connectivityManager.getLinkProperties(activeNetwork)

        val netType = when {
            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> NetworkType.WIFI
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> NetworkType.CELLULAR
            caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> NetworkType.ETHERNET
            else -> NetworkType.NONE
        }

        val ipv4 = links?.linkAddresses
            ?.map { it.address }
            ?.firstOrNull { it is Inet4Address && !it.isLoopbackAddress }
            ?.hostAddress

        return NetworkStatusInfo(
            isConnected = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET),
            networkType = netType,
            isMetered = connectivityManager.isActiveNetworkMetered,
            localIpAddress = ipv4
        )
    }
}
