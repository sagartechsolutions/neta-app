package com.sagartechsolutions.neta

import android.Manifest
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.getSystemService
import androidx.core.net.toUri
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.util.concurrent.TimeUnit

/** When the phone reminds: a morning summary, one hour before a programme, and new complaints from the public link. */
object Reminders {
    val INDIA: ZoneId = ZoneId.of("Asia/Kolkata")
    private const val REGULAR = "sync"
    private const val NOW = "sync-now"
    private const val BEFORE = 60 * 60_000L
    private const val WINDOW = 10 * 60_000L

    private val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()

    /** Asks the server now, and again every two hours while somebody is signed in. */
    fun sync(context: Context) {
        val store = Store(context)
        val work = WorkManager.getInstance(context)
        if (store.uid.isEmpty() || store.office.isEmpty()) { work.cancelUniqueWork(REGULAR); return }
        work.enqueueUniquePeriodicWork(REGULAR, ExistingPeriodicWorkPolicy.KEEP, PeriodicWorkRequestBuilder<SyncWorker>(2, TimeUnit.HOURS).setConstraints(online).build())
        // Each time the app is left: not more than once in ten minutes for the same office.
        val fresh = store.plan?.let { it.optString("officeId") == store.office && System.currentTimeMillis() - it.optLong("at") < 10 * 60_000 } == true
        if (fresh) schedule(context) else work.enqueueUniqueWork(NOW, ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<SyncWorker>().setConstraints(online).build())
    }

    /** Someone logged out, or another person logged in: nothing of the first one stays or rings. */
    fun forget(context: Context) {
        WorkManager.getInstance(context).apply { cancelUniqueWork(REGULAR); cancelUniqueWork(NOW) }
        clearAlarms(context)
        Uploads.forget(context)
        Store(context).forgetPerson()
        NotificationManagerCompat.from(context).cancelAll()
        TodayWidget.update(context)
    }

    /** Sets the phone's alarms from the last answer of the server. They may ring a few minutes late. */
    fun schedule(context: Context) {
        clearAlarms(context)
        val store = Store(context)
        val plan = store.plan ?: return
        if (!Notices.allowed(context)) return
        val now = System.currentTimeMillis()
        val set = mutableSetOf<String>()
        if (store.brief) {
            val time = LocalTime.of(store.briefAt / 60, store.briefAt % 60)
            val today = LocalDate.now(INDIA).atTime(time).atZone(INDIA)
            val next = (if (today.toInstant().toEpochMilli() > now) today else today.plusDays(1)).toInstant().toEpochMilli()
            set += alarm(context, "brief", next)
        }
        if (store.events) for (e in Plan(plan).events) {
            val at = e.at - BEFORE
            if (at > now) set += alarm(context, "event/${e.id}", at)
        }
        store.alarms = set
    }

    private fun ring(context: Context, key: String, asleep: Boolean) = PendingIntent.getBroadcast(
        context, 0, Intent(context, AlarmReceiver::class.java).setData("neta:$key".toUri()).setAction(if (asleep) "asleep" else null),
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )

    /**
     * Two alarms for one reminder. The first rings within ten minutes, but not while the phone is in deep sleep; the second
     * rings then too, but Android may hold it back for up to an hour. Whichever comes first cancels the other.
     */
    private fun alarm(context: Context, key: String, at: Long): String {
        context.getSystemService<AlarmManager>()?.run {
            setWindow(AlarmManager.RTC_WAKEUP, at, WINDOW, ring(context, key, asleep = false))
            setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, ring(context, key, asleep = true))
        }
        return key
    }

    fun cancel(context: Context, key: String) {
        context.getSystemService<AlarmManager>()?.run { cancel(ring(context, key, asleep = false)); cancel(ring(context, key, asleep = true)) }
    }

    private fun clearAlarms(context: Context) {
        val store = Store(context)
        for (k in store.alarms) cancel(context, k)
        store.alarms = emptySet()
    }

    /** Asks for the phone's permission to notify, then starts. */
    fun turnOn(activity: MainActivity, then: (Boolean) -> Unit) {
        val go = { ok: Boolean -> then(ok); if (ok) schedule(activity); sync(activity) }
        if (Build.VERSION.SDK_INT >= 33) activity.allow(Manifest.permission.POST_NOTIFICATIONS, go) else go(true)
    }

    fun brief(context: Context) {
        val store = Store(context)
        val plan = Plan(store.plan ?: return)
        val l = store.lang
        val today = plan.today()
        val parts = listOfNotNull(
            today.size.takeIf { it > 0 }?.let { W.programmes(it, l) }, plan.follow.takeIf { it > 0 }?.let { W.followUps(it, l) }, plan.late.takeIf { it > 0 }?.let { W.late(it, l) },
        )
        if (parts.isEmpty()) return // a quiet morning needs no notification
        val more = buildString {
            append(parts.joinToString(" · "))
            for (e in today.take(5)) append("\n").append(e.time()).append("  ").append(e.title)
            for (t in plan.followTitles.take(5)) append("\n• ").append(t)
        }
        Notices.show(context, Notices.BRIEF, "brief", W.nBrief.of(l), parts.joinToString(" · "), more, "/o/${store.office}")
    }

    fun event(context: Context, id: String) {
        val store = Store(context)
        val e = Plan(store.plan ?: return).events.firstOrNull { it.id == id } ?: return
        Notices.show(context, Notices.EVENTS, id, e.title, listOf(e.time(), e.place).filter { it.isNotEmpty() }.joinToString(" · "), "", "/o/${store.office}/events?open=$id")
    }

    /** The morning summary asks the server first, so it does not show yesterday's numbers; without network the last ones are used. */
    fun startBrief(context: Context) {
        WorkManager.getInstance(context).enqueueUniqueWork("brief", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<SyncWorker>().setInputData(workDataOf("brief" to true)).build())
    }
}

class SyncWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
    override fun doWork(): Result {
        val brief = inputData.getBoolean("brief", false)
        val ok = runCatching { Sync.run(applicationContext) }.getOrDefault(false)
        if (brief && Store(applicationContext).brief) Reminders.brief(applicationContext)
        Reminders.schedule(applicationContext)
        return if (ok || brief || runAttemptCount >= 3) Result.success() else Result.retry()
    }
}

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val what = intent.data?.schemeSpecificPart ?: return
        Reminders.cancel(context, what) // the other alarm of this reminder
        if (what == "brief") Reminders.startBrief(context) else if (what.startsWith("event/")) Reminders.event(context, what.removePrefix("event/"))
    }
}

/** Alarms are lost when the phone restarts or its clock changes, and an upload may be when the app is updated: set them again. */
class RestartReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) { Reminders.schedule(context); Uploads.left(context); TodayWidget.update(context) }
}
