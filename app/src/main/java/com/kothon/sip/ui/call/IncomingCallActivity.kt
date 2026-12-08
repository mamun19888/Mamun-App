package com.kothon.sip.ui.call

import android.app.KeyguardManager
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.CallEnd
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.kothon.sip.KothonApplication
import com.kothon.sip.ui.theme.KothonPrimaryBackground
import com.kothon.sip.ui.theme.KothonSecondaryBackground
import com.kothon.sip.ui.theme.KothonSuccess
import com.kothon.sip.ui.theme.KothonTheme

class IncomingCallActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        enableEdgeToEdge()
        val callerName = intent.getStringExtra(EXTRA_CALLER_NAME) ?: "Incoming SIP Caller"
        val callerUri = intent.getStringExtra(EXTRA_CALLER_URI) ?: ""
        val callId = intent.getIntExtra(EXTRA_CALL_ID, -1)
        val app = application as KothonApplication

        setContent {
            KothonTheme(darkTheme = true) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                listOf(KothonPrimaryBackground, KothonSecondaryBackground)
                            )
                        )
                        .padding(32.dp)
                ) {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.padding(top = 48.dp)
                        ) {
                            Text(
                                text = "KOTHON · Incoming SIP Call",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            Text(
                                text = callerName,
                                style = MaterialTheme.typography.headlineLarge,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = callerUri,
                                style = MaterialTheme.typography.bodyLarge,
                                color = Color(0xFFC7D2E0)
                            )
                        }

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(bottom = 36.dp),
                            horizontalArrangement = Arrangement.SpaceEvenly
                        ) {
                            FilledIconButton(
                                onClick = {
                                    if (callId >= 0) app.container.viewModel.rejectIncomingCall(callId)
                                    finish()
                                },
                                shape = CircleShape,
                                colors = IconButtonDefaults.filledIconButtonColors(
                                    containerColor = MaterialTheme.colorScheme.error,
                                    contentColor = Color.White
                                ),
                                modifier = Modifier.size(72.dp)
                            ) {
                                Icon(Icons.Rounded.CallEnd, contentDescription = "Reject")
                            }

                            FilledIconButton(
                                onClick = {
                                    getSystemService(KeyguardManager::class.java)
                                        ?.requestDismissKeyguard(this@IncomingCallActivity, null)
                                    if (callId >= 0) app.container.viewModel.acceptIncomingCall(callId, holdCurrent = true)
                                    finish()
                                },
                                shape = CircleShape,
                                colors = IconButtonDefaults.filledIconButtonColors(
                                    containerColor = KothonSuccess,
                                    contentColor = Color.White
                                ),
                                modifier = Modifier.size(72.dp)
                            ) {
                                Icon(Icons.Rounded.Call, contentDescription = "Accept")
                            }
                        }
                    }
                }
            }
        }
    }

    companion object {
        const val EXTRA_CALLER_NAME = "caller_name"
        const val EXTRA_CALLER_URI = "caller_uri"
        const val EXTRA_CALL_ID = "call_id"
    }
}
