package com.kothon.sip.recording

import android.content.Context
import androidx.security.crypto.EncryptedFile
import androidx.security.crypto.MasterKey
import com.kothon.sip.data.local.RecordingDao
import com.kothon.sip.data.local.RecordingEntity
import com.kothon.sip.domain.model.RecordingEntry
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.io.File

/**
 * Manages locally encrypted SIP call recording metadata and storage.
 *
 * Compliance & Verification Notice:
 * - Requires explicit user consent prior to capturing call audio.
 * - Actual media capture depends on native PJSIP AudioMediaRecorder verified on target Android hardware.
 */
class CallRecordingManager(
    private val context: Context,
    private val recordingDao: RecordingDao
) {
    val isNativeCaptureTestedOnDevice: Boolean = false

    fun observeRecordings(): Flow<List<RecordingEntry>> =
        recordingDao.observeAll().map { rows -> rows.map { it.toDomain() } }

    fun createEncryptedTargetFile(fileName: String): Pair<File, EncryptedFile> {
        val dir = File(context.filesDir, "encrypted_recordings").apply { mkdirs() }
        val target = File(dir, "$fileName.enc")
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()

        val encryptedFile = EncryptedFile.Builder(
            context,
            target,
            masterKey,
            EncryptedFile.FileEncryptionScheme.AES256_GCM_HKDF_4KB
        ).build()

        return target to encryptedFile
    }

    suspend fun renameRecording(entry: RecordingEntry, newName: String) {
        val cleanName = newName.trim().ifBlank { return }
        recordingDao.update(
            RecordingEntity(
                id = entry.id,
                fileName = cleanName,
                filePath = entry.filePath,
                remoteNumber = entry.remoteNumber,
                remoteName = entry.remoteName,
                createdAtMillis = entry.createdAtMillis,
                durationSec = entry.durationSec,
                isEncrypted = entry.isEncrypted
            )
        )
    }

    suspend fun deleteRecording(entry: RecordingEntry) {
        runCatching { File(entry.filePath).delete() }
        recordingDao.deleteById(entry.id)
    }

    private fun RecordingEntity.toDomain() = RecordingEntry(
        id = id,
        fileName = fileName,
        filePath = filePath,
        remoteNumber = remoteNumber,
        remoteName = remoteName,
        createdAtMillis = createdAtMillis,
        durationSec = durationSec,
        isEncrypted = isEncrypted
    )
}
