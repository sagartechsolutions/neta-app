package com.sagartechsolutions.neta

import android.app.Application
import android.util.Log
import androidx.work.Configuration

class NetaApp : Application(), Configuration.Provider {
    override fun onCreate() {
        super.onCreate()
        Notices.channels(this)
    }

    /** On a phone without any free space WorkManager cannot open its list, and by itself it would then stop the whole app. */
    override val workManagerConfiguration: Configuration
        get() = Configuration.Builder().setInitializationExceptionHandler { Log.w("Neta", "No reminders for now", it) }.build()
}
