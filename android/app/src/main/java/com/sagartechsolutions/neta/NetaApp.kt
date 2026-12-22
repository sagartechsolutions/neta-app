package com.sagartechsolutions.neta

import android.app.Application

class NetaApp : Application() {
    override fun onCreate() {
        super.onCreate()
        Notices.channels(this)
    }
}
