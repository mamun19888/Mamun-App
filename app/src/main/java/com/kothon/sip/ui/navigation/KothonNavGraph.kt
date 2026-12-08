package com.kothon.sip.ui.navigation

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextOverflow
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.kothon.sip.domain.model.AppLanguage
import com.kothon.sip.ui.call.ActiveCallScreen
import com.kothon.sip.ui.screens.ContactsScreen
import com.kothon.sip.ui.screens.HomeDashboardScreen
import com.kothon.sip.ui.screens.KeypadScreen
import com.kothon.sip.ui.screens.RecentsScreen
import com.kothon.sip.ui.screens.SettingsScreen
import com.kothon.sip.ui.viewmodel.KothonViewModel

@Composable
fun KothonApp(
    viewModel: KothonViewModel
) {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()

    val settings by viewModel.settings.collectAsStateWithLifecycle()
    val accounts by viewModel.accounts.collectAsStateWithLifecycle()
    val networkStatus by viewModel.networkStatus.collectAsStateWithLifecycle()
    val callHistory by viewModel.callHistory.collectAsStateWithLifecycle()
    val contacts by viewModel.contacts.collectAsStateWithLifecycle()
    val hasContactsPermission by viewModel.hasContactsPermission.collectAsStateWithLifecycle()
    val recordings by viewModel.recordings.collectAsStateWithLifecycle()
    val activeCalls by viewModel.activeCalls.collectAsStateWithLifecycle()
    val waitingCall by viewModel.incomingWaitingCall.collectAsStateWithLifecycle()
    val conferenceState by viewModel.conferenceState.collectAsStateWithLifecycle()
    val selectedAudioRoute by viewModel.selectedAudioRoute.collectAsStateWithLifecycle()
    val lastError by viewModel.lastError.collectAsStateWithLifecycle()

    var pendingDialTarget by remember { mutableStateOf("") }
    val isBn = settings.language == AppLanguage.BENGALI

    if (activeCalls.isNotEmpty()) {
        ActiveCallScreen(
            calls = activeCalls,
            waitingCall = waitingCall,
            conferenceState = conferenceState,
            selectedAudioRoute = selectedAudioRoute,
            onToggleMute = viewModel::toggleMute,
            onSelectAudioRoute = viewModel::setAudioRoute,
            onToggleHold = viewModel::toggleHold,
            onSwapCalls = viewModel::swapActiveAndHeldCalls,
            onMergeConference = viewModel::mergeConference,
            onSendDtmf = viewModel::sendDtmf,
            onHangup = viewModel::hangupCall,
            onAcceptWaiting = viewModel::acceptIncomingCall,
            onRejectWaiting = viewModel::rejectIncomingCall
        )
    } else {
        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            bottomBar = {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                    KothonDestination.entries.forEach { destination ->
                        val selected = navBackStackEntry?.destination?.hierarchy?.any {
                            it.route == destination.route
                        } == true

                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                navController.navigate(destination.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = {
                                Icon(
                                    imageVector = if (selected) destination.selectedIcon else destination.unselectedIcon,
                                    contentDescription = destination.labelEn
                                )
                            },
                            label = {
                                Text(
                                    text = if (isBn) destination.labelBn else destination.labelEn,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = MaterialTheme.colorScheme.primary,
                                selectedTextColor = MaterialTheme.colorScheme.primary,
                                indicatorColor = MaterialTheme.colorScheme.primaryContainer
                            )
                        )
                    }
                }
            }
        ) { innerPadding ->
            NavHost(
                navController = navController,
                startDestination = KothonDestination.HOME.route,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                composable(KothonDestination.HOME.route) {
                    HomeDashboardScreen(
                        language = settings.language,
                        accounts = accounts,
                        networkStatus = networkStatus,
                        callHistory = callHistory,
                        contacts = contacts,
                        isNativeSipLoaded = viewModel.isNativeSipReady,
                        onReconnectAccount = viewModel::registerAccount,
                        onOpenKeypad = {
                            navController.navigate(KothonDestination.KEYPAD.route) {
                                launchSingleTop = true
                            }
                        },
                        onOpenSettingsAccounts = {
                            navController.navigate(KothonDestination.SETTINGS.route) {
                                launchSingleTop = true
                            }
                        },
                        onDialTarget = { target ->
                            pendingDialTarget = target
                            navController.navigate(KothonDestination.KEYPAD.route) {
                                launchSingleTop = true
                            }
                        }
                    )
                }

                composable(KothonDestination.KEYPAD.route) {
                    KeypadScreen(
                        language = settings.language,
                        accounts = accounts,
                        contacts = contacts,
                        recentCalls = callHistory,
                        initialTarget = pendingDialTarget,
                        onPlaceCall = viewModel::placeSipCall,
                        onSelectDefaultAccount = viewModel::setDefaultAccount
                    )
                }

                composable(KothonDestination.RECENTS.route) {
                    RecentsScreen(
                        language = settings.language,
                        history = callHistory,
                        onCallBack = { target -> viewModel.placeSipCall(target) },
                        onDeleteRecord = viewModel::deleteCallHistoryItem,
                        onClearAll = viewModel::clearCallHistory
                    )
                }

                composable(KothonDestination.CONTACTS.route) {
                    ContactsScreen(
                        language = settings.language,
                        hasPermission = hasContactsPermission,
                        contacts = contacts,
                        onPermissionResult = viewModel::refreshContactsPermissionAndLoad,
                        onCallTarget = { target -> viewModel.placeSipCall(target) }
                    )
                }

                composable(KothonDestination.SETTINGS.route) {
                    SettingsScreen(
                        settings = settings,
                        accounts = accounts,
                        recordings = recordings,
                        onUpdateSettings = viewModel::updateSettings,
                        onSaveAccount = { form -> viewModel.saveAccount(form) },
                        onDeleteAccount = viewModel::deleteAccount,
                        onSetDefaultAccount = viewModel::setDefaultAccount,
                        onSetAccountEnabled = viewModel::setAccountEnabled,
                        onTestRegistration = viewModel::registerAccount,
                        onDeleteRecording = viewModel::deleteRecording
                    )
                }
            }
        }
    }

    lastError?.let { error ->
        AlertDialog(
            onDismissRequest = viewModel::dismissError,
            title = { Text(if (isBn) "SIP ত্রুটি" else "SIP Notice") },
            text = {
                Text("${error.messageEn}\n\n${error.messageBn}")
            },
            confirmButton = {
                TextButton(onClick = viewModel::dismissError) {
                    Text(if (isBn) "ঠিক আছে" else "OK")
                }
            }
        )
    }
}
