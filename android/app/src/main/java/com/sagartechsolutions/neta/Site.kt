package com.sagartechsolutions.neta

import android.net.Uri
import androidx.core.net.toUri

/** The website this app shows. The address is set in one place: `netaSite` in android/gradle.properties. */
object Site {
    const val URL = BuildConfig.SITE
    private val home: Uri = URL.toUri()
    val host: String = home.host.orEmpty()

    fun isOurs(uri: Uri?) = uri != null && uri.scheme == home.scheme && uri.host.equals(host, ignoreCase = true) && uri.port == home.port

    /** A place inside the website, from a notification, shortcut or link; anything else opens the first page. */
    fun at(path: String?): String = if (path != null && path.startsWith("/") && !path.startsWith("//") && !path.contains('\\')) URL + path else "$URL/"
}
