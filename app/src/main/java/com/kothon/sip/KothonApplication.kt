package com.kothon.sip

import android.app.Application
import com.kothon.sip.di.AppContainer
import com.kothon.sip.service.KothonCallService

class KothonApplication : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        KothonCallService.ensureNotificationChannels(this)
        container = AppContainer(this)
    }
}
