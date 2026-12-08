package com.kothon.sip.service

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.kothon.sip.MainActivity
import com.kothon.sip.R
import com.kothon.sip.ui.call.IncomingCallActivity

class KothonCallService : Service() {

    override fun onCreate() {
        super.onCreate()
        ensureNotificationChannels(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START_CALL -> {
                val remote = intent.getStringExtra(EXTRA_REMOTE_NAME) ?: "SIP Call"
                val notification = buildOngoingCallNotification(remote)
                val hasMicPermission = ContextCompat.checkSelfPermission(
                    this,
                    Manifest.permission.RECORD_AUDIO
                ) == PackageManager.PERMISSION_GRANTED

                when {
                    Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE -> {
                        val fgsType = if (hasMicPermission) {
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL or
                                ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
                        } else {
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL
                        }
                        startForeground(NOTIFICATION_ID_ONGOING, notification, fgsType)
                    }
                    Build.VERSION.SDK_INT >= Build.VERSION_CODES.R -> {
                        val fgsType = if (hasMicPermission) {
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL or
                                ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
                        } else {
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL
                        }
                        startForeground(NOTIFICATION_ID_ONGOING, notification, fgsType)
                    }
                    Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q -> {
                        startForeground(
                            NOTIFICATION_ID_ONGOING,
                            notification,
                            ServiceInfo.FOREGROUND_SERVICE_TYPE_PHONE_CALL
                        )
                    }
                    else -> {
                        startForeground(NOTIFICATION_ID_ONGOING, notification)
                    }
                }
            }
            ACTION_STOP_CALL -> {
                stopForeground(STOP_FOREGROUND_REMOVE)
                stopSelf()
            }
        }
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun buildOngoingCallNotification(remoteName: String): Notification {
        val openAppIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ACTIVE_CALL)
            .setSmallIcon(R.drawable.ic_stat_kothon_call)
            .setContentTitle("KOTHON · Active SIP Call")
            .setContentText(remoteName)
            .setOngoing(true)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(openAppIntent)
            .build()
    }

    companion object {
        const val CHANNEL_INCOMING_CALLS = "kothon_incoming_calls"
        const val CHANNEL_ACTIVE_CALL = "kothon_active_call"
        const val CHANNEL_SIP_STATUS = "kothon_sip_status"

        const val ACTION_START_CALL = "com.kothon.sip.ACTION_START_CALL"
        const val ACTION_STOP_CALL = "com.kothon.sip.ACTION_STOP_CALL"
        const val EXTRA_REMOTE_NAME = "extra_remote_name"

        private const val NOTIFICATION_ID_ONGOING = 1001
        private const val NOTIFICATION_ID_INCOMING = 1002

        fun ensureNotificationChannels(context: Context) {
            val manager = context.getSystemService(NotificationManager::class.java) ?: return

            val incoming = NotificationChannel(
                CHANNEL_INCOMING_CALLS,
                context.getString(R.string.channel_incoming_calls),
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Full-screen alerts for incoming SIP calls"
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            }

            val ongoing = NotificationChannel(
                CHANNEL_ACTIVE_CALL,
                context.getString(R.string.channel_active_call),
                NotificationManager.IMPORTANCE_LOW
            )

            val status = NotificationChannel(
                CHANNEL_SIP_STATUS,
                context.getString(R.string.channel_sip_status),
                NotificationManager.IMPORTANCE_MIN
            )

            manager.createNotificationChannels(listOf(incoming, ongoing, status))
        }

        fun showIncomingCallNotification(context: Context, callerName: String, callerUri: String) {
            ensureNotificationChannels(context)

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.POST_NOTIFICATIONS
                ) != PackageManager.PERMISSION_GRANTED
            ) {
                return
            }

            val fullScreenIntent = Intent(context, IncomingCallActivity::class.java).apply {
                putExtra(IncomingCallActivity.EXTRA_CALLER_NAME, callerName)
                putExtra(IncomingCallActivity.EXTRA_CALLER_URI, callerUri)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            }
            val pending = PendingIntent.getActivity(
                context,
                1,
                fullScreenIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val manager = context.getSystemService(NotificationManager::class.java) ?: return
            val canUseFullScreen = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
                manager.canUseFullScreenIntent()
            } else {
                true
            }

            val builder = NotificationCompat.Builder(context, CHANNEL_INCOMING_CALLS)
                .setSmallIcon(R.drawable.ic_stat_kothon_call)
                .setContentTitle("Incoming SIP Call")
                .setContentText("$callerName ($callerUri)")
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setContentIntent(pending)
                .setAutoCancel(true)

            if (canUseFullScreen) {
                builder.setFullScreenIntent(pending, true)
            }

            manager.notify(NOTIFICATION_ID_INCOMING, builder.build())
        }
    }
}
