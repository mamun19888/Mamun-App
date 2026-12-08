package com.kothon.sip.data.repository

import com.kothon.sip.data.local.AccountDao
import com.kothon.sip.data.local.AccountEntity
import com.kothon.sip.domain.model.RegistrationStatus
import com.kothon.sip.domain.model.SipAccount
import com.kothon.sip.domain.model.SipAccountForm
import com.kothon.sip.domain.model.SipTransport
import com.kothon.sip.security.KeystoreCryptoManager
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.util.UUID

class SipAccountRepository(
    private val accountDao: AccountDao,
    private val cryptoManager: KeystoreCryptoManager
) {
    fun observeAccounts(): Flow<List<SipAccount>> =
        accountDao.observeAll().map { entities -> entities.map { it.toDomain() } }

    suspend fun saveAccount(form: SipAccountForm): SipAccount {
        val accountId = form.id ?: UUID.randomUUID().toString()
        val existing = form.id?.let { accountDao.getById(it) }
        val encryptedPassword = when {
            form.password.isNotEmpty() -> cryptoManager.encrypt(form.password)
            existing != null -> existing.encryptedPassword
            else -> ""
        }

        if (form.isDefault) {
            accountDao.setDefaultAccount(accountId)
        }

        val entity = AccountEntity(
            id = accountId,
            displayName = form.displayName.trim().ifBlank { form.username.trim() },
            username = form.username.trim(),
            authUsername = form.authUsername.trim().ifBlank { form.username.trim() },
            encryptedPassword = encryptedPassword,
            domain = form.domain.trim(),
            port = form.port,
            transport = form.transport.name,
            outboundProxy = form.outboundProxy.trim(),
            stunServer = form.stunServer.trim(),
            turnServer = form.turnServer.trim(),
            registrationExpirySec = form.registrationExpirySec.coerceIn(60, 3600),
            isEnabled = form.isEnabled,
            isDefault = form.isDefault
        )
        accountDao.upsert(entity)
        return entity.toDomain()
    }

    suspend fun getDecryptedPassword(accountId: String): String {
        val entity = accountDao.getById(accountId) ?: return ""
        return cryptoManager.decrypt(entity.encryptedPassword)
    }

    suspend fun setDefaultAccount(accountId: String) {
        accountDao.setDefaultAccount(accountId)
    }

    suspend fun setAccountEnabled(accountId: String, enabled: Boolean) {
        accountDao.setEnabled(accountId, enabled)
    }

    suspend fun deleteAccount(accountId: String) {
        accountDao.deleteById(accountId)
    }

    private fun AccountEntity.toDomain(): SipAccount {
        val parsedTransport = SipTransport.entries.find { it.name == transport } ?: SipTransport.UDP
        return SipAccount(
            id = id,
            displayName = displayName,
            username = username,
            authUsername = authUsername,
            domain = domain,
            port = port,
            transport = parsedTransport,
            outboundProxy = outboundProxy,
            stunServer = stunServer,
            turnServer = turnServer,
            registrationExpirySec = registrationExpirySec,
            isEnabled = isEnabled,
            isDefault = isDefault,
            registrationStatus = RegistrationStatus.DISCONNECTED,
            statusDetail = if (isEnabled) "Ready to register" else "Disabled"
        )
    }
}
