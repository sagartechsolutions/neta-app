package com.sagartechsolutions.neta

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.getSystemService
import androidx.core.net.toUri

/** The phone's notifications. Names and details stay hidden on the lock screen when the phone hides private notifications. */
object Notices {
    const val BRIEF = "brief"
    const val EVENTS = "events"
    const val ISSUES = "issues"
    const val UPLOADS = "uploads"

    fun channels(context: Context) {
        val l = Store(context).lang
        context.getSystemService<NotificationManager>()?.createNotificationChannels(listOf(
            NotificationChannel(BRIEF, W.chBrief.of(l), NotificationManager.IMPORTANCE_DEFAULT),
            NotificationChannel(EVENTS, W.chEvents.of(l), NotificationManager.IMPORTANCE_HIGH),
            NotificationChannel(ISSUES, W.chIssues.of(l), NotificationManager.IMPORTANCE_DEFAULT),
            NotificationChannel(UPLOADS, W.chUploads.of(l), NotificationManager.IMPORTANCE_DEFAULT),
        ))
    }

    fun allowed(context: Context) = NotificationManagerCompat.from(context).areNotificationsEnabled() &&
        (Build.VERSION.SDK_INT < 33 || context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

    @SuppressLint("MissingPermission") // checked in allowed()
    fun show(context: Context, channel: String, id: String, title: String, text: String, more: String, path: String, silent: Boolean = false) {
        if (!allowed(context)) return
        val store = Store(context)
        val color = store.paint
        // The address makes each notification's link its own; the app reads only the path.
        val open = PendingIntent.getActivity(context, 0, MainActivity.intent(context, path).setData("neta:$channel/$id".toUri()), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val hidden = NotificationCompat.Builder(context, channel).setSmallIcon(R.drawable.ic_note).setColor(color)
            .setContentTitle(context.getString(R.string.app_name)).setContentText(W.nPrivate.of(store.lang)).build()
        val note = NotificationCompat.Builder(context, channel).setSmallIcon(R.drawable.ic_note).setColor(color)
            .setContentTitle(title).setContentText(text).setStyle(NotificationCompat.BigTextStyle().bigText(more.ifEmpty { text }))
            .setContentIntent(open).setAutoCancel(true).setSilent(silent).setVisibility(NotificationCompat.VISIBILITY_PRIVATE).setPublicVersion(hidden)
            .setCategory(if (channel == EVENTS) NotificationCompat.CATEGORY_EVENT else NotificationCompat.CATEGORY_REMINDER).build()
        NotificationManagerCompat.from(context).notify(channel, id.hashCode(), note)
    }
}
