package com.kothon.sip.ui.screens

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.kothon.sip.BuildConfig
import com.kothon.sip.domain.model.AccentPreset
import com.kothon.sip.domain.model.AppLanguage
import com.kothon.sip.domain.model.KothonSettingsState
import com.kothon.sip.domain.model.RecordingEntry
import com.kothon.sip.domain.model.SipAccount
import com.kothon.sip.domain.model.SipAccountForm
import com.kothon.sip.domain.model.SipTransport
import com.kothon.sip.ui.components.KothonGlassCard
import com.kothon.sip.ui.theme.KothonError
import com.kothon.sip.ui.theme.KothonSuccess

@Composable
fun SettingsScreen(
    settings: KothonSettingsState,
    accounts: List<SipAccount>,
    recordings: List<RecordingEntry>,
    onUpdateSettings: ((KothonSettingsState) -> KothonSettingsState) -> Unit,
    onSaveAccount: (SipAccountForm) -> Unit,
    onDeleteAccount: (String) -> Unit,
    onSetDefaultAccount: (String) -> Unit,
    onSetAccountEnabled: (String, Boolean) -> Unit,
    onTestRegistration: (String) -> Unit,
    onDeleteRecording: (RecordingEntry) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val isBn = settings.language == AppLanguage.BENGALI
    var editingForm by remember { mutableStateOf<SipAccountForm?>(null) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // 1. SIP Accounts Manager
        item {
            KothonGlassCard {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (isBn) "১. SIP অ্যাকাউন্ট" else "1. SIP Accounts",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Button(
                        onClick = { editingForm = SipAccountForm(isDefault = accounts.isEmpty()) },
                        shape = RoundedCornerShape(12.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                    ) {
                        Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Text(if (isBn) " যোগ করুন" else " Add")
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))

                if (accounts.isEmpty()) {
                    Text(
                        text = if (isBn) {
                            "কোনো SIP অ্যাকাউন্ট নেই। পাসওয়ার্ড Android Keystore দিয়ে এনক্রিপ্ট করে সংরক্ষিত হয়।"
                        } else {
                            "No SIP accounts added. Passwords are encrypted with Android Keystore."
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                } else {
                    accounts.forEach { acc ->
                        Column(modifier = Modifier.padding(vertical = 8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = acc.displayName + if (acc.isDefault) " (Default)" else "",
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        text = "${acc.username}@${acc.domain}:${acc.port} · ${acc.transport.label}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                    Text(
                                        text = "${if (isBn) acc.registrationStatus.titleBn else acc.registrationStatus.titleEn} · ${acc.statusDetail}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                                Switch(
                                    checked = acc.isEnabled,
                                    onCheckedChange = { onSetAccountEnabled(acc.id, it) }
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                TextButton(onClick = { onTestRegistration(acc.id) }) {
                                    Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Text(if (isBn) " টেস্ট" else " Test")
                                }
                                if (!acc.isDefault) {
                                    TextButton(onClick = { onSetDefaultAccount(acc.id) }) {
                                        Text(if (isBn) "ডিফল্ট" else "Set Default")
                                    }
                                }
                                IconButton(onClick = {
                                    editingForm = SipAccountForm(
                                        id = acc.id,
                                        displayName = acc.displayName,
                                        username = acc.username,
                                        authUsername = acc.authUsername,
                                        domain = acc.domain,
                                        port = acc.port,
                                        transport = acc.transport,
                                        outboundProxy = acc.outboundProxy,
                                        stunServer = acc.stunServer,
                                        turnServer = acc.turnServer,
                                        registrationExpirySec = acc.registrationExpirySec,
                                        isEnabled = acc.isEnabled,
                                        isDefault = acc.isDefault
                                    )
                                }) {
                                    Icon(Icons.Rounded.Edit, contentDescription = "Edit account")
                                }
                                IconButton(onClick = { onDeleteAccount(acc.id) }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Delete account", tint = KothonError)
                                }
                            }
                            HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.35f))
                        }
                    }
                }
            }
        }

        // 2. Network Settings
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "২. নেটওয়ার্ক সেটিংস" else "2. Network Settings")
                ToggleRow(
                    title = if (isBn) "শুধু Wi-Fi VoIP" else "Wi-Fi Only SIP Calling",
                    subtitle = if (isBn) "সেলুলার ডেটায় SIP কল বন্ধ রাখুন" else "Restrict SIP calls to Wi-Fi networks",
                    checked = settings.wifiOnlyVoip,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(wifiOnlyVoip = v) } }
                )
                ToggleRow(
                    title = if (isBn) "নেটওয়ার্ক পরিবর্তনে পুনঃরেজিস্ট্রেশন" else "Auto Re-register on Network Change",
                    subtitle = if (isBn) "Wi-Fi ও মোবাইল ডেটার মধ্যে স্বয়ংক্রিয় রিকভারি" else "Recover SIP binding across Wi-Fi/Cellular handoff",
                    checked = settings.autoReregisterOnNetworkChange,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(autoReregisterOnNetworkChange = v) } }
                )
            }
        }

        // 3. Audio & 4. Codec Settings
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "৩ ও ৪. অডিও এবং কোডেক সেটিংস" else "3 & 4. Audio & Codec Settings")
                ToggleRow(
                    title = "Opus HD Codec (48 kHz)",
                    subtitle = if (isBn) "সমর্থিত হলে উচ্চমানের HD ভয়েস" else "Prefer wideband Opus when server & peer support it",
                    checked = settings.preferOpusCodec,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(preferOpusCodec = v) } }
                )
                ToggleRow(
                    title = "G.711 A-law (PCMA)",
                    subtitle = "Standard PSTN gateway compatibility",
                    checked = settings.allowG711Alaw,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(allowG711Alaw = v) } }
                )
                ToggleRow(
                    title = "G.711 μ-law (PCMU)",
                    subtitle = "North America / carrier fallback",
                    checked = settings.allowG711Ulaw,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(allowG711Ulaw = v) } }
                )
                ToggleRow(
                    title = if (isBn) "ইকো ক্যানসেলেশন ও নয়েজ সাপ্রেশন" else "Echo Cancellation & Noise Suppression",
                    subtitle = "PJSIP acoustic AEC + NS",
                    checked = settings.echoCancellation && settings.noiseSuppression,
                    onCheckedChange = { v ->
                        onUpdateSettings { it.copy(echoCancellation = v, noiseSuppression = v) }
                    }
                )
            }
        }

        // 5. Call Settings & 6. Call Waiting
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "৫ ও ৬. কল এবং কল ওয়েটিং" else "5 & 6. Call Settings & Call Waiting")
                ToggleRow(
                    title = if (isBn) "অ্যাপ চালুর সাথে রেজিস্ট্রেশন" else "Startup SIP Registration",
                    subtitle = if (isBn) "অ্যাপ খুললে স্বয়ংক্রিয়ভাবে রেজিস্টার শুরু করুন" else "User-controlled registration on launch",
                    checked = settings.startRegistrationOnLaunch,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(startRegistrationOnLaunch = v) } }
                )
                ToggleRow(
                    title = if (isBn) "SIP কল ওয়েটিং" else "Call Waiting",
                    subtitle = if (isBn) "চলমান কলে দ্বিতীয় আগত কল গ্রহণ করুন" else "Detect second incoming SIP call while active",
                    checked = settings.callWaitingEnabled,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(callWaitingEnabled = v) } }
                )
            }
        }

        // 7. Notifications & 9. Battery Optimization
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "৭ ও ৯. নোটিফিকেশন এবং ব্যাটারি" else "7 & 9. Notifications & Battery Optimization")
                ToggleRow(
                    title = if (isBn) "ব্যাটারি-বান্ধব কিপ-অ্যালাইভ" else "Battery-Conscious Keep-Alive",
                    subtitle = if (isBn) "ইভেন্ট-চালিত নেটওয়ার্ক মনিটরিং (পোলিং নয়)" else "Event-driven ConnectivityManager without continuous polling",
                    checked = settings.batterySaverMode,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(batterySaverMode = v) } }
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    OutlinedButton(
                        onClick = {
                            val intent = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                                putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                            }
                            runCatching { context.startActivity(intent) }
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(if (isBn) "নোটিফিকেশন" else "Notifications")
                    }
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                context.startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
                            }
                        },
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(if (isBn) "ব্যাটারি সেটিংস" else "Battery Settings")
                    }
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                    Spacer(modifier = Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = {
                            val intent = Intent(
                                Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                                Uri.parse("package:${context.packageName}")
                            )
                            runCatching { context.startActivity(intent) }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (isBn) "লক-স্ক্রিন ফুল-স্ক্রিন কল অনুমতি" else "Full-Screen Lockscreen Call Permission")
                    }
                }
            }
        }

        // 8. Call Recording (Compliance & Encrypted Storage)
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "৮. কল রেকর্ডিং" else "8. Call Recording")
                ToggleRow(
                    title = if (isBn) "আইনি সম্মতি নিশ্চিত" else "Recording Consent Acknowledged",
                    subtitle = if (isBn) "স্থানীয় আইন ও অংশগ্রহণকারীদের সম্মতি মেনে চলুন" else "Required before capturing SIP call audio",
                    checked = settings.recordingConsentAccepted,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(recordingConsentAccepted = v) } }
                )
                ToggleRow(
                    title = if (isBn) "স্বয়ংক্রিয় রেকর্ডিং" else "Automatic Recording",
                    subtitle = "Local AES-256 EncryptedFile storage",
                    checked = settings.autoCallRecordingEnabled,
                    onCheckedChange = { v ->
                        if (settings.recordingConsentAccepted) {
                            onUpdateSettings { it.copy(autoCallRecordingEnabled = v) }
                        }
                    }
                )
                Text(
                    text = "Saved encrypted recordings: ${recordings.size} · Native PJSIP AudioMediaRecorder requires on-device verification.",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                recordings.take(3).forEach { rec ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 6.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(rec.fileName, style = MaterialTheme.typography.bodySmall)
                        IconButton(onClick = { onDeleteRecording(rec) }) {
                            Icon(Icons.Rounded.Delete, contentDescription = "Delete recording")
                        }
                    }
                }
            }
        }

        // 10. Theme Customization & 11. Language
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "১০ ও ১১. থিম এবং ভাষা" else "10 & 11. Theme & Language")
                ToggleRow(
                    title = if (isBn) "ডার্ক মোড" else "Dark Theme",
                    subtitle = "#081426 Deep Space Navy",
                    checked = settings.isDarkTheme,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(isDarkTheme = v) } }
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = if (isBn) "অ্যাকসেন্ট রঙ" else "Custom Accent Color",
                    style = MaterialTheme.typography.labelMedium
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    AccentPreset.entries.forEach { preset ->
                        val selected = settings.accentPreset == preset
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(Color(preset.primaryHex))
                                .clickable { onUpdateSettings { it.copy(accentPreset = preset) } },
                            contentAlignment = Alignment.Center
                        ) {
                            if (selected) {
                                Icon(
                                    Icons.Rounded.Check,
                                    contentDescription = preset.label,
                                    tint = Color.Black,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    }
                }
                Spacer(modifier = Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    AppLanguage.entries.forEach { lang ->
                        FilterChip(
                            selected = settings.language == lang,
                            onClick = { onUpdateSettings { it.copy(language = lang) } },
                            label = { Text(lang.label) }
                        )
                    }
                }
            }
        }

        // 12. Privacy & Security, 13. Backup & Restore, 14. About KOTHON
        item {
            KothonGlassCard {
                SectionHeader(if (isBn) "১২, ১৩ ও ১৪. নিরাপত্তা, ব্যাকআপ এবং KOTHON পরিচিতি" else "12, 13 & 14. Security, Backup & About KOTHON")
                ToggleRow(
                    title = "SRTP Media Encryption",
                    subtitle = if (isBn) "সমর্থিত সার্ভারে মিডিয়া এনক্রিপশন ব্যবহার করুন" else "Enable SRTP media encryption where supported",
                    checked = settings.preferSrtp,
                    onCheckedChange = { v -> onUpdateSettings { it.copy(preferSrtp = v) } }
                )
                Text(
                    text = if (isBn) {
                        "• Android Keystore AES-256-GCM দ্বারা SIP পাসওয়ার্ড সুরক্ষিত।\n" +
                            "• ক্লাউড ব্যাকআপ থেকে ক্রেডেনশিয়াল বাদ দেওয়া হয়েছে।\n" +
                            "• KOTHON v${BuildConfig.VERSION_NAME} (Build ${BuildConfig.VERSION_CODE}) — কথা হোক সীমাহীন।"
                    } else {
                        "• SIP passwords protected via hardware-backed Android Keystore (AES-256-GCM).\n" +
                            "• Cloud backup rules exclude encrypted credentials and local call database.\n" +
                            "• KOTHON v${BuildConfig.VERSION_NAME} (Code ${BuildConfig.VERSION_CODE}) — CONNECT BEYOND LIMITS."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }

    editingForm?.let { initial ->
        SipAccountEditorDialog(
            initial = initial,
            isBn = isBn,
            onDismiss = { editingForm = null },
            onSave = { saved ->
                onSaveAccount(saved)
                editingForm = null
            }
        )
    }
}

@Composable
private fun SectionHeader(title: String) {
    Text(
        text = title,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.SemiBold
    )
    Spacer(modifier = Modifier.height(6.dp))
}

@Composable
private fun ToggleRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Medium)
            Text(
                subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}

@Composable
private fun SipAccountEditorDialog(
    initial: SipAccountForm,
    isBn: Boolean,
    onDismiss: () -> Unit,
    onSave: (SipAccountForm) -> Unit
) {
    var displayName by remember { mutableStateOf(initial.displayName) }
    var username by remember { mutableStateOf(initial.username) }
    var authUsername by remember { mutableStateOf(initial.authUsername) }
    var password by remember { mutableStateOf(initial.password) }
    var domain by remember { mutableStateOf(initial.domain) }
    var portText by remember { mutableStateOf(initial.port.toString()) }
    var transport by remember { mutableStateOf(initial.transport) }
    var outboundProxy by remember { mutableStateOf(initial.outboundProxy) }
    var stunServer by remember { mutableStateOf(initial.stunServer) }
    var turnServer by remember { mutableStateOf(initial.turnServer) }
    var expiryText by remember { mutableStateOf(initial.registrationExpirySec.toString()) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial.id == null) {
                    if (isBn) "নতুন SIP অ্যাকাউন্ট" else "Add SIP Account"
                } else {
                    if (isBn) "SIP অ্যাকাউন্ট সম্পাদনা" else "Edit SIP Account"
                }
            )
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(value = displayName, onValueChange = { displayName = it }, label = { Text("Display Name") }, singleLine = true)
                OutlinedTextField(value = username, onValueChange = { username = it }, label = { Text("SIP Username") }, singleLine = true)
                OutlinedTextField(value = authUsername, onValueChange = { authUsername = it }, label = { Text("Auth Username (optional)") }, singleLine = true)
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text(if (initial.id == null) "SIP Password" else "New Password (leave blank to keep)") },
                    visualTransformation = PasswordVisualTransformation(),
                    singleLine = true
                )
                OutlinedTextField(value = domain, onValueChange = { domain = it }, label = { Text("SIP Server / Domain") }, singleLine = true)
                OutlinedTextField(value = portText, onValueChange = { portText = it }, label = { Text("SIP Port") }, singleLine = true)

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    SipTransport.entries.forEach { t ->
                        FilterChip(
                            selected = transport == t,
                            onClick = {
                                transport = t
                                portText = t.defaultPort.toString()
                            },
                            label = { Text(t.label) }
                        )
                    }
                }

                OutlinedTextField(value = outboundProxy, onValueChange = { outboundProxy = it }, label = { Text("Outbound Proxy (optional)") }, singleLine = true)
                OutlinedTextField(value = stunServer, onValueChange = { stunServer = it }, label = { Text("STUN Server (optional)") }, singleLine = true)
                OutlinedTextField(value = turnServer, onValueChange = { turnServer = it }, label = { Text("TURN Server (optional)") }, singleLine = true)
                OutlinedTextField(value = expiryText, onValueChange = { expiryText = it }, label = { Text("Expiry (seconds)") }, singleLine = true)
            }
        },
        confirmButton = {
            Button(
                enabled = username.isNotBlank() && domain.isNotBlank(),
                onClick = {
                    onSave(
                        initial.copy(
                            displayName = displayName,
                            username = username,
                            authUsername = authUsername,
                            password = password,
                            domain = domain,
                            port = portText.toIntOrNull() ?: transport.defaultPort,
                            transport = transport,
                            outboundProxy = outboundProxy,
                            stunServer = stunServer,
                            turnServer = turnServer,
                            registrationExpirySec = expiryText.toIntOrNull() ?: 300
                        )
                    )
                }
            ) {
                Text(if (isBn) "সংরক্ষণ" else "Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(if (isBn) "বাতিল" else "Cancel")
            }
        }
    )
}
