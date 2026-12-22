package com.sagartechsolutions.neta

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.browser.customtabs.CustomTabColorSchemeParams
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.net.toUri

/** Links that leave the website: calls, WhatsApp, UPI apps, government sites. */
object Links {
    private val WHATSAPP = setOf("wa.me", "api.whatsapp.com", "chat.whatsapp.com")

    fun open(activity: MainActivity, uri: Uri) {
        try {
            when (uri.scheme?.lowercase()) {
                "http", "https" -> if (uri.host in WHATSAPP || uri.host == "play.google.com") view(activity, uri) else tab(activity, uri)
                "tel" -> activity.startActivity(Intent(Intent.ACTION_DIAL, uri))
                "mailto", "sms", "smsto" -> activity.startActivity(Intent(Intent.ACTION_SENDTO, uri))
                "intent" -> activity.startActivity(Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME).apply {
                    // Only screens other apps open to web pages, never a chosen one.
                    addCategory(Intent.CATEGORY_BROWSABLE)
                    component = null
                    selector = null
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                })
                null, "file", "content", "javascript", "data", "about", "blob" -> Unit
                else -> view(activity, uri)
            }
        } catch (_: ActivityNotFoundException) {
            activity.say(W.noApp)
        } catch (_: java.net.URISyntaxException) {
            activity.say(W.noApp)
        }
    }

    private fun view(activity: Activity, uri: Uri) = activity.startActivity(Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE))

    /** Other websites open over the app in the person's own browser, with a close button that comes back here. */
    private fun tab(activity: MainActivity, uri: Uri) {
        val color = activity.store.paint
        val tabs = CustomTabsIntent.Builder().setShowTitle(true)
            .setDefaultColorSchemeParams(CustomTabColorSchemeParams.Builder().setToolbarColor(color).build()).build()
        // Named, so that a page of our own website (the public page for citizens) opens in the browser and not in this app again.
        tabs.intent.setPackage(CustomTabsClient.getPackageName(activity, null) ?: browser(activity))
        tabs.launchUrl(activity, uri)
    }

    private fun browser(activity: Activity) = activity.packageManager
        .resolveActivity(Intent(Intent.ACTION_VIEW, "https://example.com".toUri()).addCategory(Intent.CATEGORY_BROWSABLE), 0)
        ?.activityInfo?.packageName?.takeIf { it != "android" && it != activity.packageName }

    fun appSettings(activity: Activity) = activity.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, "package:${activity.packageName}".toUri()))
}
