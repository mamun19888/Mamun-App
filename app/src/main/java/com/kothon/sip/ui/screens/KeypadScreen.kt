package com.kothon.sip.ui.screens

import android.media.AudioManager
import android.media.ToneGenerator
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.combinedClickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Backspace
import androidx.compose.material.icons.rounded.ArrowDropDown
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.History
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.kothon.sip.domain.model.AppLanguage
import com.kothon.sip.domain.model.CallHistoryEntry
import com.kothon.sip.domain.model.DeviceContact
import com.kothon.sip.domain.model.SipAccount
import com.kothon.sip.ui.theme.KothonSuccess

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun KeypadScreen(
    language: AppLanguage,
    accounts: List<SipAccount>,
    contacts: List<DeviceContact>,
    recentCalls: List<CallHistoryEntry>,
    initialTarget: String,
    onPlaceCall: (target: String, accountId: String?) -> Unit,
    onSelectDefaultAccount: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val isBn = language == AppLanguage.BENGALI
    val clipboardManager = LocalClipboardManager.current

    var dialInput by remember(initialTarget) { mutableStateOf(initialTarget) }
    var accountMenuOpen by remember { mutableStateOf(false) }

    val selectedAccount = accounts.firstOrNull { it.isDefault && it.isEnabled }
        ?: accounts.firstOrNull { it.isEnabled }
        ?: accounts.firstOrNull()

    val toneGenerator = remember {
        runCatching { ToneGenerator(AudioManager.STREAM_DTMF, 65) }.getOrNull()
    }

    DisposableEffect(Unit) {
        onDispose { toneGenerator?.release() }
    }

    val contactMatches = remember(dialInput, contacts) {
        val q = dialInput.trim()
        if (q.length < 2) emptyList()
        else contacts.filter { c ->
            c.displayName.contains(q, ignoreCase = true) ||
                c.phoneNumbers.any { it.contains(q) } ||
                c.sipUris.any { it.contains(q, ignoreCase = true) }
        }.take(4)
    }

    fun playDtmf(digit: Char) {
        val tone = when (digit) {
            '0' -> ToneGenerator.TONE_DTMF_0
            '1' -> ToneGenerator.TONE_DTMF_1
            '2' -> ToneGenerator.TONE_DTMF_2
            '3' -> ToneGenerator.TONE_DTMF_3
            '4' -> ToneGenerator.TONE_DTMF_4
            '5' -> ToneGenerator.TONE_DTMF_5
            '6' -> ToneGenerator.TONE_DTMF_6
            '7' -> ToneGenerator.TONE_DTMF_7
            '8' -> ToneGenerator.TONE_DTMF_8
            '9' -> ToneGenerator.TONE_DTMF_9
            '*' -> ToneGenerator.TONE_DTMF_S
            '#' -> ToneGenerator.TONE_DTMF_P
            else -> return
        }
        runCatching { toneGenerator?.startTone(tone, 110) }
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // Account Selector & Editable Number / SIP URI Field
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Box {
                Surface(
                    onClick = { accountMenuOpen = true },
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (isBn) "আউটগোয়িং SIP অ্যাকাউন্ট" else "Outgoing SIP Account",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = selectedAccount?.let {
                                    "${it.displayName} (${it.username}@${it.domain})"
                                } ?: if (isBn) "কোনো অ্যাকাউন্ট নেই" else "No account configured",
                                style = MaterialTheme.typography.labelLarge,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        Icon(Icons.Rounded.ArrowDropDown, contentDescription = "Select account")
                    }
                }

                DropdownMenu(
                    expanded = accountMenuOpen,
                    onDismissRequest = { accountMenuOpen = false }
                ) {
                    accounts.forEach { acc ->
                        DropdownMenuItem(
                            text = { Text("${acc.displayName} · ${acc.username}@${acc.domain}") },
                            onClick = {
                                onSelectDefaultAccount(acc.id)
                                accountMenuOpen = false
                            }
                        )
                    }
                }
            }

            OutlinedTextField(
                value = dialInput,
                onValueChange = { dialInput = it },
                placeholder = {
                    Text(
                        if (isBn) "নম্বর বা sip:user@domain লিখুন"
                        else "Enter number or sip:user@domain"
                    )
                },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                trailingIcon = {
                    Row {
                        IconButton(
                            onClick = {
                                val pasted = clipboardManager.getText()?.text.orEmpty()
                                if (pasted.isNotEmpty()) dialInput = pasted
                            }
                        ) {
                            Icon(Icons.Rounded.ContentPaste, contentDescription = "Paste")
                        }
                        IconButton(
                            enabled = dialInput.isNotEmpty(),
                            onClick = {
                                clipboardManager.setText(AnnotatedString(dialInput))
                            }
                        ) {
                            Icon(Icons.Rounded.ContentCopy, contentDescription = "Copy")
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth()
            )

            // Search matches & Quick Redial strip
            if (contactMatches.isNotEmpty()) {
                LazyColumn(
                    modifier = Modifier.height(92.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    items(contactMatches, key = { it.id }) { match ->
                        val target = match.sipUris.firstOrNull() ?: match.phoneNumbers.firstOrNull() ?: ""
                        Surface(
                            onClick = { dialInput = target },
                            shape = RoundedCornerShape(10.dp),
                            color = MaterialTheme.colorScheme.surfaceContainer
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 12.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(match.displayName, style = MaterialTheme.typography.labelLarge)
                                Text(
                                    target,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }
                }
            } else if (recentCalls.isNotEmpty()) {
                val lastDialed = recentCalls.first().remoteNumber
                Surface(
                    onClick = { dialInput = lastDialed },
                    shape = RoundedCornerShape(10.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.History,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                            tint = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = "${if (isBn) "পুনঃডায়াল" else "Quick Redial"}: $lastDialed",
                            style = MaterialTheme.typography.labelMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }

        // Numeric Keypad Grid
        val rows = listOf(
            listOf("1" to "", "2" to "ABC", "3" to "DEF"),
            listOf("4" to "GHI", "5" to "JKL", "6" to "MNO"),
            listOf("7" to "PQRS", "8" to "TUV", "9" to "WXYZ"),
            listOf("*" to "", "0" to "+", "#" to "")
        )

        Column(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxWidth()
        ) {
            rows.forEach { row ->
                Row(
                    horizontalArrangement = Arrangement.spacedBy(18.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    row.forEach { (digit, sub) ->
                        Surface(
                            shape = CircleShape,
                            color = MaterialTheme.colorScheme.surfaceContainer,
                            modifier = Modifier
                                .size(70.dp)
                                .clip(CircleShape)
                                .combinedClickable(
                                    onClick = {
                                        dialInput += digit
                                        playDtmf(digit.first())
                                    },
                                    onLongClick = {
                                        if (digit == "0") {
                                            dialInput += "+"
                                        }
                                    }
                                )
                        ) {
                            Column(
                                modifier = Modifier.fillMaxSize(),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Text(
                                    text = digit,
                                    style = MaterialTheme.typography.headlineMedium,
                                    fontWeight = FontWeight.SemiBold
                                )
                                if (sub.isNotEmpty()) {
                                    Text(
                                        text = sub,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(4.dp))

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(20.dp)
            ) {
                Spacer(modifier = Modifier.size(52.dp))

                Button(
                    onClick = { onPlaceCall(dialInput, selectedAccount?.id) },
                    enabled = dialInput.isNotBlank(),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = KothonSuccess,
                        contentColor = androidx.compose.ui.graphics.Color.White
                    ),
                    contentPadding = PaddingValues(0.dp),
                    modifier = Modifier.size(66.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Call,
                        contentDescription = if (isBn) "কল করুন" else "Place SIP Call",
                        modifier = Modifier.size(28.dp)
                    )
                }

                FilledTonalIconButton(
                    onClick = {
                        if (dialInput.isNotEmpty()) dialInput = dialInput.dropLast(1)
                    },
                    enabled = dialInput.isNotEmpty(),
                    modifier = Modifier.size(52.dp)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.Backspace,
                        contentDescription = "Backspace"
                    )
                }
            }
        }
    }
}
