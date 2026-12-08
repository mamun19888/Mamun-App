package com.kothon.sip.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        AccountEntity::class,
        CallHistoryEntity::class,
        RecordingEntity::class
    ],
    version = 1,
    exportSchema = true
)
abstract class KothonDatabase : RoomDatabase() {
    abstract fun accountDao(): AccountDao
    abstract fun callHistoryDao(): CallHistoryDao
    abstract fun recordingDao(): RecordingDao

    companion object {
        @Volatile
        private var instance: KothonDatabase? = null

        fun getInstance(context: Context): KothonDatabase {
            return instance ?: synchronized(this) {
                instance ?: Room.databaseBuilder(
                    context.applicationContext,
                    KothonDatabase::class.java,
                    "kothon_sip.db"
                ).build().also { instance = it }
            }
        }
    }
}
