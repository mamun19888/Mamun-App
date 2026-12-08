package com.kothon.sip.ui.call

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.BluetoothAudio
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.CallEnd
import androidx.compose.material.icons.rounded.Dialpad
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.HighQuality
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.MicOff
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.SwapCalls
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.kothon.sip.domain.model.ActiveCallSession
import com.kothon.sip.domain.model.AudioRoute
import com.kothon.sip.domain.model.CallSessionState
import com.kothon.sip.domain.model.ConferenceState
import com.kothon.sip.ui.components.KothonGlassCard
import com.kothon.sip.ui.theme.KothonError
import com.kothon.sip.ui.theme.KothonNeonCyan
import com.kothon.sip.ui.theme.KothonPrimaryBackground
import com.kothon.sip.ui.theme.KothonSecondaryBackground
import com.kothon.sip.ui.theme.KothonSuccess

@Composable
fun ActiveCallScreen(
    calls: List<ActiveCallSession>,
    waitingCall: ActiveCallSession?,
    conferenceState: ConferenceState,
    selectedAudioRoute: AudioRoute,
    onToggleMute: (ActiveCallSession) -> Unit,
    onSelectAudioRoute: (AudioRoute) -> Unit,
    onToggleHold: (ActiveCallSession) -> Unit,
    onSwapCalls: (activeId: Int, heldId: Int) -> Unit,
    onMergeConference: () -> Unit,
    onSendDtmf: (callId: Int, digit: String) -> Unit,
    onHangup: (Int) -> Unit,
    onAcceptWaiting: (callId: Int, holdCurrent: Boolean) -> Unit,
    onRejectWaiting: (callId: Int) -> Unit
) {
    val primaryCall = calls.firstOrNull { it.state == CallSessionState.ACTIVE } ?: calls.firstOrNull() ?: return
    val heldCall = calls.firstOrNull { it.callId != primaryCall.callId }
    var showDtmf by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(listOf(KothonPrimaryBackground, KothonSecondaryBackground))
            )
            .padding(20.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Top Identity & Negotiated Media Quality
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.padding(top = 24.dp)
            ) {
                Text(
                    text = primaryCall.accountLabel,
                    style = MaterialTheme.typography.labelMedium,
                    color = KothonNeonCyan
                )
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = primaryCall.remoteName.ifBlank { primaryCall.remoteUri },
                    style = MaterialTheme.typography.headlineMedium,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Text(
                    text = primaryCall.remoteUri,
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xFFC7D2E0)
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "${primaryCall.state.name} · ${formatDuration(primaryCall.durationSec)}",
                    style = MaterialTheme.typography.titleMedium,
                    color = Color.White
                )
                Spacer(modifier = Modifier.height(6.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (primaryCall.mediaInfo.isHdVoice) {
                        Icon(Icons.Rounded.HighQuality, contentDescription = "HD Voice", tint = KothonNeonCyan)
                    }
                    Text(
                        text = buildString {
                            append("Codec: ${primaryCall.mediaInfo.codecName}")
                            if (primaryCall.mediaInfo.isHdVoice) append(" · HD Voice")
                            if (primaryCall.mediaInfo.srtpEncrypted) append(" · SRTP")
                        },
                        style = MaterialTheme.typography.labelMedium,
                        color = Color(0xFFC7D2E0)
                    )
                }
            }

            // Call Waiting / Held Call / Conference Strip
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                waitingCall?.let { incoming ->
                    KothonGlassCard {
                        Text(
                            text = "Call Waiting: ${incoming.remoteName.ifBlank { incoming.remoteUri }}",
                            style = MaterialTheme.typography.titleSmall
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { onAcceptWaiting(incoming.callId, true) },
                                colors = ButtonDefaults.buttonColors(containerColor = KothonSuccess),
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Hold & Accept")
                            }
                            OutlinedButton(
                                onClick = { onRejectWaiting(incoming.callId) },
                                modifier = Modifier.weight(1f)
                            ) {
                                Text("Reject")
                            }
                        }
                    }
                }

                heldCall?.let { held ->
                    KothonGlassCard(contentPadding = 12.dp) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("On Hold: ${held.remoteName.ifBlank { held.remoteUri }}", style = MaterialTheme.typography.labelLarge)
                                Text(formatDuration(held.durationSec), style = MaterialTheme.typography.labelSmall)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                OutlinedButton(onClick = { onSwapCalls(primaryCall.callId, held.callId) }) {
                                    Icon(Icons.Rounded.SwapCalls, contentDescription = "Swap", modifier = Modifier.size(16.dp))
                                    Text(" Swap")
                                }
                                OutlinedButton(onClick = onMergeConference) {
                                    Icon(Icons.Rounded.Groups, contentDescription = "Merge", modifier = Modifier.size(16.dp))
                                    Text(" Merge")
                                }
                            }
                        }
                    }
                }

                if (conferenceState.isActive) {
                    KothonGlassCard(contentPadding = 12.dp) {
                        Text(
                            text = "Conference (${conferenceState.participants.size} participants)",
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }

                if (showDtmf) {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surfaceContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            listOf(
                                listOf("1", "2", "3"),
                                listOf("4", "5", "6"),
                                listOf("7", "8", "9"),
                                listOf("*", "0", "#")
                            ).forEach { row ->
                                Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                                    row.forEach { d ->
                                        OutlinedButton(onClick = { onSendDtmf(primaryCall.callId, d) }) {
                                            Text(d)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Bottom Call Controls
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(18.dp),
                modifier = Modifier.padding(bottom = 18.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly
                ) {
                    FilledTonalIconButton(
                        onClick = { onToggleMute(primaryCall) },
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(
                            if (primaryCall.isMuted) Icons.Rounded.MicOff else Icons.Rounded.Mic,
                            contentDescription = "Mute"
                        )
                    }
                    FilledTonalIconButton(
                        onClick = {
                            onSelectAudioRoute(
                                if (selectedAudioRoute == AudioRoute.SPEAKER) AudioRoute.EARPIECE else AudioRoute.SPEAKER
                            )
                        },
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(Icons.Rounded.VolumeUp, contentDescription = "Speaker")
                    }
                    FilledTonalIconButton(
                        onClick = { onSelectAudioRoute(AudioRoute.BLUETOOTH) },
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(Icons.Rounded.BluetoothAudio, contentDescription = "Bluetooth")
                    }
                    FilledTonalIconButton(
                        onClick = { onToggleHold(primaryCall) },
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(
                            if (primaryCall.state == CallSessionState.HOLDING) Icons.Rounded.PlayArrow else Icons.Rounded.Pause,
                            contentDescription = "Hold"
                        )
                    }
                    FilledTonalIconButton(
                        onClick = { showDtmf = !showDtmf },
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(Icons.Rounded.Dialpad, contentDescription = "DTMF Keypad")
                    }
                }

                FilledIconButton(
                    onClick = { onHangup(primaryCall.callId) },
                    shape = CircleShape,
                    colors = IconButtonDefaults.filledIconButtonColors(
                        containerColor = KothonError,
                        contentColor = Color.White
                    ),
                    modifier = Modifier.size(68.dp)
                ) {
                    Icon(Icons.Rounded.CallEnd, contentDescription = "Hang Up", modifier = Modifier.size(30.dp))
                }
            }
        }
    }
}

private fun formatDuration(sec: Long): String {
    val m = (sec / 60).toString().padStart(2, '0')
    val s = (sec % 60).toString().padStart(2, '0')
    return "$m:$s"
}
