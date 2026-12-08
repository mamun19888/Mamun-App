package com.kothon.sip.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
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
import com.kothon.sip.domain.model.DeviceContact
import com.kothon.sip.ui.components.KothonGlassCard
import com.kothon.sip.ui.theme.KothonAccentGold

@Composable
fun ContactsScreen(
    language: AppLanguage,
    hasPermission: Boolean,
    contacts: List<DeviceContact>,
    onPermissionResult: () -> Unit,
    onCallTarget: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val isBn = language == AppLanguage.BENGALI
    var query by remember { mutableStateOf("") }
    var selectedContact by remember { mutableStateOf<DeviceContact?>(null) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { onPermissionResult() }

    if (!hasPermission) {
        Column(
            modifier = modifier
                .fillMaxSize()
                .padding(20.dp),
            verticalArrangement = Arrangement.Center
        ) {
            KothonGlassCard {
                Text(
                    text = if (isBn) "ডিভাইস পরিচিতি সিঙ্ক" else "Android Contacts Integration",
                    style = MaterialTheme.typography.titleLarge
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = if (isBn) {
                        "আপনার সম্মতি ছাড়া কোনো পরিচিতি সার্ভারে আপলোড করা হয় না। সরাসরি SIP কল করার জন্য অনুগ্রহ করে পরিচিতি অনুমতি দিন।"
                    } else {
                        "Contacts stay strictly on your device and are never uploaded. Grant Contacts permission to view phone numbers and SIP URIs."
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = { permissionLauncher.launch(Manifest.permission.READ_CONTACTS) },
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text(if (isBn) "অনুমতি দিন" else "Allow Contacts Access")
                }
            }
        }
        return
    }

    val filtered = remember(contacts, query) {
        val q = query.trim()
        if (q.isEmpty()) contacts
        else contacts.filter { c ->
            c.displayName.contains(q, ignoreCase = true) ||
                c.phoneNumbers.any { it.contains(q) } ||
                c.sipUris.any { it.contains(q, ignoreCase = true) }
        }
    }

    Column(modifier = modifier.fillMaxSize()) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text(if (isBn) "নাম, নম্বর বা SIP URI খুঁজুন" else "Search name, number, or SIP URI") },
            leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp)
        )

        LazyColumn(
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(filtered, key = { it.id }) { contact ->
                val primaryTarget = contact.sipUris.firstOrNull()
                    ?: contact.phoneNumbers.firstOrNull().orEmpty()

                Surface(
                    onClick = { selectedContact = contact },
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    text = contact.displayName,
                                    style = MaterialTheme.typography.titleMedium
                                )
                                if (contact.isFavorite) {
                                    Icon(
                                        imageVector = Icons.Rounded.Star,
                                        contentDescription = "Favorite",
                                        tint = KothonAccentGold
                                    )
                                }
                            }
                            if (contact.phoneNumbers.isNotEmpty()) {
                                Text(
                                    text = contact.phoneNumbers.joinToString(" · "),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            if (contact.sipUris.isNotEmpty()) {
                                Text(
                                    text = contact.sipUris.joinToString(" · "),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }

                        if (primaryTarget.isNotEmpty()) {
                            IconButton(onClick = { onCallTarget(primaryTarget) }) {
                                Icon(
                                    imageVector = Icons.Rounded.Call,
                                    contentDescription = "Call ${contact.displayName}",
                                    tint = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    selectedContact?.let { contact ->
        val allTargets = contact.sipUris + contact.phoneNumbers
        AlertDialog(
            onDismissRequest = { selectedContact = null },
            title = { Text(contact.displayName) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    allTargets.forEach { target ->
                        Surface(
                            onClick = {
                                onCallTarget(target)
                                selectedContact = null
                            },
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surfaceContainer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(target, style = MaterialTheme.typography.bodyMedium)
                                Icon(Icons.Rounded.Call, contentDescription = "Call")
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { selectedContact = null }) {
                    Text(if (isBn) "বন্ধ করুন" else "Close")
                }
            }
        )
    }
}
