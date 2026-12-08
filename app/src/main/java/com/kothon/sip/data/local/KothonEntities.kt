package com.kothon.sip.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "sip_accounts")
data class AccountEntity(
    @PrimaryKey val id: String,
    val displayName: String,
    val username: String,
    val authUsername: String,
    val encryptedPassword: String,
    val domain: String,
    val port: Int,
    val transport: String,
    val outboundProxy: String,
    val stunServer: String,
    val turnServer: String,
    val registrationExpirySec: Int,
    val isEnabled: Boolean,
    val isDefault: Boolean
)

@Entity(tableName = "call_history")
data class CallHistoryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val accountId: String,
    val accountLabel: String,
    val remoteName: String,
    val remoteNumber: String,
    val direction: String,
    val timestampMillis: Long,
    val durationSec: Long,
    val codecUsed: String,
    val wasHdVoice: Boolean
)

@Entity(tableName = "recordings")
data class RecordingEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val fileName: String,
    val filePath: String,
    val remoteNumber: String,
    val remoteName: String,
    val createdAtMillis: Long,
    val durationSec: Long,
    val isEncrypted: Boolean
)
