package com.kothon.sip.data.repository

import com.kothon.sip.data.local.CallHistoryDao
import com.kothon.sip.data.local.CallHistoryEntity
import com.kothon.sip.domain.model.CallDirection
import com.kothon.sip.domain.model.CallHistoryEntry
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class CallHistoryRepository(
    private val callHistoryDao: CallHistoryDao
) {
    fun observeHistory(): Flow<List<CallHistoryEntry>> =
        callHistoryDao.observeAll().map { rows -> rows.map { it.toDomain() } }

    suspend fun recordCall(entry: CallHistoryEntry): Long {
        return callHistoryDao.insert(
            CallHistoryEntity(
                accountId = entry.accountId,
                accountLabel = entry.accountLabel,
                remoteName = entry.remoteName,
                remoteNumber = entry.remoteNumber,
                direction = entry.direction.name,
                timestampMillis = entry.timestampMillis,
                durationSec = entry.durationSec,
                codecUsed = entry.codecUsed,
                wasHdVoice = entry.wasHdVoice
            )
        )
    }

    suspend fun deleteRecord(id: Long) {
        callHistoryDao.deleteById(id)
    }

    suspend fun clearAll() {
        callHistoryDao.clearAll()
    }

    private fun CallHistoryEntity.toDomain(): CallHistoryEntry {
        val parsedDirection = CallDirection.entries.find { it.name == direction }
            ?: CallDirection.OUTGOING
        return CallHistoryEntry(
            id = id,
            accountId = accountId,
            accountLabel = accountLabel,
            remoteName = remoteName,
            remoteNumber = remoteNumber,
            direction = parsedDirection,
            timestampMillis = timestampMillis,
            durationSec = durationSec,
            codecUsed = codecUsed,
            wasHdVoice = wasHdVoice
        )
    }
}
