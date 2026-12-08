package com.kothon.sip.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.CallMade
import androidx.compose.material.icons.automirrored.rounded.CallMissed
import androidx.compose.material.icons.automirrored.rounded.CallReceived
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.DeleteSweep
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.kothon.sip.domain.model.AppLanguage
import com.kothon.sip.domain.model.CallDirection
import com.kothon.sip.domain.model.CallHistoryEntry
import com.kothon.sip.ui.theme.KothonError
import com.kothon.sip.ui.theme.KothonSuccess
import com.kothon.sip.ui.theme.KothonWarning
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

enum class RecentsFilter(val labelEn: String, val labelBn: String) {
    ALL("All", "সব"),
    INCOMING("Incoming", "আগত"),
    OUTGOING("Outgoing", "বহিরাগমন"),
    MISSED("Missed", "মিসড"),
    REJECTED("Rejected", "প্রত্যাখ্যাত")
}

@Composable
fun RecentsScreen(
    language: AppLanguage,
    history: List<CallHistoryEntry>,
    onCallBack: (String) -> Unit,
    onDeleteRecord: (Long) -> Unit,
    onClearAll: () -> Unit,
    modifier: Modifier = Modifier
) {
    val isBn = language == AppLanguage.BENGALI
    var filter by remember { mutableStateOf(RecentsFilter.ALL) }
    var search by remember { mutableStateOf("") }
    var detailEntry by remember { mutableStateOf<CallHistoryEntry?>(null) }

    val filtered = remember(history, filter, search) {
        history.filter { entry ->
            val matchesFilter = when (filter) {
                RecentsFilter.ALL -> true
                RecentsFilter.INCOMING -> entry.direction == CallDirection.INCOMING
                RecentsFilter.OUTGOING -> entry.direction == CallDirection.OUTGOING
                RecentsFilter.MISSED -> entry.direction == CallDirection.MISSED
                RecentsFilter.REJECTED -> entry.direction == CallDirection.REJECTED
            }
            val q = search.trim()
            val matchesQuery = q.isEmpty() ||
                entry.remoteName.contains(q, ignoreCase = true) ||
                entry.remoteNumber.contains(q, ignoreCase = true) ||
                entry.accountLabel.contains(q, ignoreCase = true)
            matchesFilter && matchesQuery
        }
    }

    Column(modifier = modifier.fillMaxSize()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = search,
                onValueChange = { search = it },
                placeholder = { Text(if (isBn) "কল খুঁজুন" else "Search call history") },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.weight(1f)
            )
            if (history.isNotEmpty()) {
                IconButton(onClick = onClearAll) {
                    Icon(
                        imageVector = Icons.Rounded.DeleteSweep,
                        contentDescription = if (isBn) "সব মুছুন" else "Clear history",
                        tint = KothonError
                    )
                }
            }
        }

        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(RecentsFilter.entries) { f ->
                FilterChip(
                    selected = filter == f,
                    onClick = { filter = f },
                    label = { Text(if (isBn) f.labelBn else f.labelEn) }
                )
            }
        }

        if (filtered.isEmpty()) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(32.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = if (isBn) "কোনো কল ইতিহাস নেই" else "No call records found",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(filtered, key = { it.id }) { item ->
                    val dateStr = SimpleDateFormat("dd MMM, HH:mm", Locale.getDefault())
                        .format(Date(item.timestampMillis))
                    val (icon, tint) = when (item.direction) {
                        CallDirection.INCOMING -> Icons.AutoMirrored.Rounded.CallReceived to KothonSuccess
                        CallDirection.OUTGOING -> Icons.AutoMirrored.Rounded.CallMade to MaterialTheme.colorScheme.primary
                        CallDirection.MISSED -> Icons.AutoMirrored.Rounded.CallMissed to KothonError
                        CallDirection.REJECTED -> Icons.AutoMirrored.Rounded.CallMissed to KothonWarning
                    }

                    Surface(
                        onClick = { detailEntry = item },
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surfaceContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Icon(icon, contentDescription = item.direction.name, tint = tint)
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = item.remoteName.ifBlank { item.remoteNumber },
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    text = "${item.remoteNumber} · $dateStr",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = "${item.accountLabel} · ${item.durationSec}s" +
                                        if (item.wasHdVoice) " · HD (${item.codecUsed})" else "",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                            IconButton(onClick = { onCallBack(item.remoteNumber) }) {
                                Icon(Icons.Rounded.Call, contentDescription = "Call back")
                            }
                            IconButton(onClick = { onDeleteRecord(item.id) }) {
                                Icon(Icons.Rounded.Delete, contentDescription = "Delete record")
                            }
                        }
                    }
                }
            }
        }
    }

    detailEntry?.let { entry ->
        AlertDialog(
            onDismissRequest = { detailEntry = null },
            title = { Text(entry.remoteName.ifBlank { entry.remoteNumber }) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Number / URI: ${entry.remoteNumber}")
                    Text("Direction: ${entry.direction.name}")
                    Text("SIP Account: ${entry.accountLabel}")
                    Text("Duration: ${entry.durationSec}s")
                    Text("Codec: ${entry.codecUsed} ${if (entry.wasHdVoice) "(HD Voice)" else ""}")
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    onCallBack(entry.remoteNumber)
                    detailEntry = null
                }) {
                    Text(if (isBn) "কল করুন" else "Call Back")
                }
            },
            dismissButton = {
                TextButton(onClick = { detailEntry = null }) {
                    Text(if (isBn) "বন্ধ করুন" else "Close")
                }
            }
        )
    }
}
