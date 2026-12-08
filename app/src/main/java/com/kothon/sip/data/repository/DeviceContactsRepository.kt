package com.kothon.sip.data.repository

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.provider.ContactsContract
import androidx.core.content.ContextCompat
import com.kothon.sip.domain.model.DeviceContact
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Reads local Android contacts strictly on-device when READ_CONTACTS is granted.
 * Contacts are never uploaded or transmitted outside SIP dialing actions initiated by the user.
 */
class DeviceContactsRepository(
    private val context: Context
) {
    fun hasContactsPermission(): Boolean =
        ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.READ_CONTACTS
        ) == PackageManager.PERMISSION_GRANTED

    suspend fun loadContacts(): List<DeviceContact> = withContext(Dispatchers.IO) {
        if (!hasContactsPermission()) return@withContext emptyList()

        val contactMap = linkedMapOf<String, MutableContactBuilder>()
        val resolver = context.contentResolver

        val phoneProjection = arrayOf(
            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME_PRIMARY,
            ContactsContract.CommonDataKinds.Phone.NUMBER,
            ContactsContract.CommonDataKinds.Phone.STARRED
        )

        resolver.query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            phoneProjection,
            null,
            null,
            "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME_PRIMARY} ASC"
        )?.use { cursor ->
            val idIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.CONTACT_ID)
            val nameIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME_PRIMARY)
            val numIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.NUMBER)
            val starIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.Phone.STARRED)

            while (cursor.moveToNext()) {
                val id = cursor.getString(idIdx) ?: continue
                val name = cursor.getString(nameIdx) ?: "Unknown"
                val number = cursor.getString(numIdx)?.trim().orEmpty()
                val starred = cursor.getInt(starIdx) == 1

                val entry = contactMap.getOrPut(id) { MutableContactBuilder(id, name, starred) }
                if (number.isNotEmpty() && !entry.phones.contains(number)) {
                    entry.phones.add(number)
                }
            }
        }

        val sipProjection = arrayOf(
            ContactsContract.CommonDataKinds.SipAddress.CONTACT_ID,
            ContactsContract.CommonDataKinds.SipAddress.DISPLAY_NAME_PRIMARY,
            ContactsContract.CommonDataKinds.SipAddress.SIP_ADDRESS,
            ContactsContract.CommonDataKinds.SipAddress.STARRED
        )

        resolver.query(
            ContactsContract.Data.CONTENT_URI,
            sipProjection,
            "${ContactsContract.Data.MIMETYPE} = ?",
            arrayOf(ContactsContract.CommonDataKinds.SipAddress.CONTENT_ITEM_TYPE),
            null
        )?.use { cursor ->
            val idIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.SipAddress.CONTACT_ID)
            val nameIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.SipAddress.DISPLAY_NAME_PRIMARY)
            val sipIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.SipAddress.SIP_ADDRESS)
            val starIdx = cursor.getColumnIndexOrThrow(ContactsContract.CommonDataKinds.SipAddress.STARRED)

            while (cursor.moveToNext()) {
                val id = cursor.getString(idIdx) ?: continue
                val name = cursor.getString(nameIdx) ?: "SIP Contact"
                val sipUri = cursor.getString(sipIdx)?.trim().orEmpty()
                val starred = cursor.getInt(starIdx) == 1

                val entry = contactMap.getOrPut(id) { MutableContactBuilder(id, name, starred) }
                if (sipUri.isNotEmpty() && !entry.sipUris.contains(sipUri)) {
                    entry.sipUris.add(sipUri)
                }
            }
        }

        contactMap.values.map {
            DeviceContact(
                id = it.id,
                displayName = it.name,
                phoneNumbers = it.phones,
                sipUris = it.sipUris,
                isFavorite = it.isFavorite
            )
        }
    }

    private class MutableContactBuilder(
        val id: String,
        val name: String,
        val isFavorite: Boolean,
        val phones: MutableList<String> = mutableListOf(),
        val sipUris: MutableList<String> = mutableListOf()
    )
}
