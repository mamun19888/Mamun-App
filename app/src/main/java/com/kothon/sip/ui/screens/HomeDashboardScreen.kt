package com.kothon.sip.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.Dialpad
import androidx.compose.material.icons.rounded.NetworkCheck
import androidx.compose.material.icons.rounded.PhoneMissed
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Security
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.kothon.sip.R
import com.kothon.sip.domain.model.AppLanguage
import com.kothon.sip.domain.model.CallDirection
import com.kothon.sip.domain.model.CallHistoryEntry
import com.kothon.sip.domain.model.DeviceContact
import com.kothon.sip.domain.model.NetworkStatusInfo
import com.kothon.sip.domain.model.NetworkType
import com.kothon.sip.domain.model.RegistrationStatus
import com.kothon.sip.domain.model.SipAccount
import com.kothon.sip.ui.components.KothonGlassCard
import com.kothon.sip.ui.theme.KothonAccentGold
import com.kothon.sip.ui.theme.KothonError
import com.kothon.sip.ui.theme.KothonSuccess
import com.kothon.sip.ui.theme.KothonWarning
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun HomeDashboardScreen(
    language: AppLanguage,
    accounts: List<SipAccount>,
    networkStatus: NetworkStatusInfo,
    callHistory: List<CallHistoryEntry>,
    contacts: List<DeviceContact>,
    isNativeSipLoaded: Boolean,
    onReconnectAccount: (String) -> Unit,
    onOpenKeypad: () -> Unit,
    onOpenSettingsAccounts: () -> Unit,
    onDialTarget: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val isBn = language == AppLanguage.BENGALI
    val activeAccount = accounts.firstOrNull { it.isDefault && it.isEnabled }
        ?: accounts.firstOrNull { it.isEnabled }
        ?: accounts.firstOrNull()

    val missedCalls = callHistory.filter { it.direction == CallDirection.MISSED }
    val recentCalls = callHistory.take(4)
    val favorites = contacts.filter { it.isFavorite }.take(8)

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Brand & SIP Registration Status Header Card
        item {
            KothonGlassCard(accentGlow = MaterialTheme.colorScheme.primary) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.kothon_launcher_icon),
                        contentDescription = "KOTHON",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(56.dp)
                            .clip(RoundedCornerShape(16.dp))
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isBn) "কথন · KOTHON" else "KOTHON · কথন",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = if (isBn) "কথা হোক সীমাহীন।" else "CONNECT BEYOND LIMITS.",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }
                    IconButton(onClick = onOpenSettingsAccounts) {
                        Icon(
                            imageVector = Icons.Rounded.Settings,
                            contentDescription = "Manage SIP accounts"
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                val regStatus = activeAccount?.registrationStatus ?: RegistrationStatus.DISCONNECTED
                val statusColor = when (regStatus) {
                    RegistrationStatus.CONNECTED -> KothonSuccess
                    RegistrationStatus.REGISTERING -> KothonWarning
                    RegistrationStatus.AUTHENTICATION_FAILED,
                    RegistrationStatus.NETWORK_ERROR -> KothonError
                    RegistrationStatus.DISCONNECTED -> MaterialTheme.colorScheme.onSurfaceVariant
                }

                Text(
                    text = if (isBn) "SIP রেজিস্ট্রেশন অবস্থা" else "SIP Registration Status",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = if (isBn) regStatus.titleBn else regStatus.titleEn,
                    style = MaterialTheme.typography.titleMedium,
                    color = statusColor,
                    fontWeight = FontWeight.Bold
                )

                val accountSummary = if (activeAccount != null) {
                    "${activeAccount.displayName} · ${activeAccount.username}@${activeAccount.domain}:${activeAccount.port} (${activeAccount.transport.label})"
                } else {
                    if (isBn) {
                        "কোনো SIP অ্যাকাউন্ট কনফিগার করা নেই"
                    } else {
                        "No SIP account configured yet"
                    }
                }

                Text(
                    text = accountSummary,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )

                if (!isNativeSipLoaded) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = if (isBn) {
                            "নেটিভ PJSIP বাইনারি (libpjsua2.so) বিল্ডে যুক্ত করা হলে লাইভ SIP রেজিস্ট্রেশন সক্রিয় হবে।"
                        } else {
                            "Native PJSIP library (libpjsua2.so) is required for live SIP signaling."
                        },
                        style = MaterialTheme.typography.labelSmall,
                        color = KothonWarning
                    )
                }

                activeAccount?.accountBalance?.let { balance ->
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "${if (isBn) "অ্যাকাউন্ট ব্যালেন্স" else "Balance"}: $balance",
                        style = MaterialTheme.typography.labelLarge,
                        color = KothonAccentGold
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Button(
                        onClick = onOpenKeypad,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp)
                    ) {
                        Icon(Icons.Rounded.Dialpad, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(if (isBn) "কিপ্যাড" else "Quick Dial")
                    }

                    OutlinedButton(
                        onClick = {
                            if (activeAccount != null) {
                                onReconnectAccount(activeAccount.id)
                            } else {
                                onOpenSettingsAccounts()
                            }
                        },
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp)
                    ) {
                        Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = if (activeAccount != null) {
                                if (isBn) "পুনঃসংযোগ" else "Reconnect"
                            } else {
                                if (isBn) "অ্যাকাউন্ট যোগ" else "Add Account"
                            },
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }

        // Network & Call Quality Status Row
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                KothonGlassCard(
                    modifier = Modifier.weight(1f),
                    contentPadding = 14.dp
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.NetworkCheck,
                            contentDescription = null,
                            tint = if (networkStatus.isConnected) KothonSuccess else KothonError,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = if (isBn) "নেটওয়ার্ক" else "Network",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = when (networkStatus.networkType) {
                            NetworkType.WIFI -> "Wi-Fi VoIP"
                            NetworkType.CELLULAR -> "Mobile Data"
                            NetworkType.ETHERNET -> "Ethernet"
                            NetworkType.NONE -> if (isBn) "অফলাইন" else "Offline"
                        },
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = networkStatus.localIpAddress ?: "No IP route",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }

                KothonGlassCard(
                    modifier = Modifier.weight(1f),
                    contentPadding = 14.dp
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Security,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = if (isBn) "অডিও মান" else "Media Codec",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = if (isBn) "কল নেই" else "Idle",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = if (isBn) "কল চলাকালে প্রকৃত কোডেক দেখাবে" else "Negotiated per call",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }

        // Call Statistics Card
        item {
            val total = callHistory.size
            val incoming = callHistory.count { it.direction == CallDirection.INCOMING }
            val outgoing = callHistory.count { it.direction == CallDirection.OUTGOING }
            val missed = missedCalls.size

            KothonGlassCard(contentPadding = 16.dp) {
                Text(
                    text = if (isBn) "কল পরিসংখ্যান" else "Call Statistics",
                    style = MaterialTheme.typography.titleMedium
                )
                Spacer(modifier = Modifier.height(12.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    StatCell(label = if (isBn) "মোট" else "Total", value = total.toString())
                    StatCell(label = if (isBn) "আগত" else "Incoming", value = incoming.toString())
                    StatCell(label = if (isBn) "বহিরাগমন" else "Outgoing", value = outgoing.toString())
                    StatCell(label = if (isBn) "মিসড" else "Missed", value = missed.toString(), highlightError = missed > 0)
                }
            }
        }

        // Favorite Contacts Strip
        if (favorites.isNotEmpty()) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        text = if (isBn) "পছন্দের পরিচিতি" else "Favorite Contacts",
                        style = MaterialTheme.typography.titleMedium
                    )
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        items(favorites, key = { it.id }) { contact ->
                            val target = contact.sipUris.firstOrNull() ?: contact.phoneNumbers.firstOrNull() ?: ""
                            Surface(
                                onClick = { if (target.isNotEmpty()) onDialTarget(target) },
                                shape = RoundedCornerShape(16.dp),
                                color = MaterialTheme.colorScheme.surfaceContainer,
                                modifier = Modifier.width(126.dp)
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Star,
                                        contentDescription = null,
                                        tint = KothonAccentGold,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Text(
                                        text = contact.displayName,
                                        style = MaterialTheme.typography.labelLarge,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = target,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Recent & Missed Calls Section
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = if (isBn) "সাম্প্রতিক ও মিসড কল" else "Recent & Missed Calls",
                    style = MaterialTheme.typography.titleMedium
                )
                if (recentCalls.isEmpty()) {
                    KothonGlassCard(contentPadding = 16.dp) {
                        Text(
                            text = if (isBn) {
                                "এখনো কোনো SIP কল রেকর্ড হয়নি। শুরু করতে একটি SIP অ্যাকাউন্ট যুক্ত করুন।"
                            } else {
                                "No SIP calls recorded yet. Configure a SIP account and place your first call."
                            },
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                } else {
                    recentCalls.forEach { call ->
                        val dateText = SimpleDateFormat("MMM dd, HH:mm", Locale.getDefault())
                            .format(Date(call.timestampMillis))
                        Surface(
                            onClick = { onDialTarget(call.remoteNumber) },
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surfaceContainer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Icon(
                                    imageVector = if (call.direction == CallDirection.MISSED) {
                                        Icons.Rounded.PhoneMissed
                                    } else {
                                        Icons.Rounded.Call
                                    },
                                    contentDescription = null,
                                    tint = if (call.direction == CallDirection.MISSED) {
                                        KothonError
                                    } else {
                                        MaterialTheme.colorScheme.primary
                                    }
                                )
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = call.remoteName.ifBlank { call.remoteNumber },
                                        style = MaterialTheme.typography.titleMedium,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = "${call.accountLabel} · $dateText",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Text(
                                    text = "${call.durationSec}s",
                                    style = MaterialTheme.typography.labelMedium
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StatCell(
    label: String,
    value: String,
    highlightError: Boolean = false
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
            text = value,
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
            color = if (highlightError) KothonError else MaterialTheme.colorScheme.onSurface
        )
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
