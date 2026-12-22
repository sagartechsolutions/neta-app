package com.sagartechsolutions.neta

import android.annotation.SuppressLint
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.getSystemService
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.cancelChildren
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONArray
import org.json.JSONTokener
import kotlin.coroutines.resume

/**
 * Entries made without network wait in the website's own storage on this phone, and the website uploads them. When the app is
 * closed before the network is back, the phone opens the website out of sight as soon as there is network, so they still go.
 *
 * This is Android's own job and not WorkManager (Reminders.kt): after the app was swiped away, WorkManager plans its work anew
 * in the moment the phone starts it, and the upload then ran without the phone knowing and was put to sleep.
 */
object Uploads {
    const val JOB = 1_700_000_001 // far from the numbers WorkManager counts up from 0
    private const val NOTE = "done"
    private const val MINUTE = 60_000L

    /** The page told how many entries wait. While the app is open the page uploads them itself. */
    fun changed(context: Context, waiting: Int) {
        val store = Store(context)
        if (store.waiting == waiting) return
        store.waiting = waiting
        val jobs = context.getSystemService<JobScheduler>() ?: return
        if (waiting == 0) jobs.cancel(JOB) else if (jobs.getPendingJob(JOB) == null) plan(context)
    }

    /** The app was left: from now on the phone looks after what waits, also after it was restarted. */
    fun left(context: Context) { if (Store(context).waiting > 0) plan(context) }

    fun forget(context: Context) {
        context.getSystemService<JobScheduler>()?.cancel(JOB)
        Store(context).waiting = 0
    }

    private fun plan(context: Context) {
        val job = JobInfo.Builder(JOB, ComponentName(context, UploadJob::class.java))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setMinimumLatency(MINUTE / 3) // the person often comes straight back
            .setBackoffCriteria(2 * MINUTE, JobInfo.BACKOFF_POLICY_LINEAR)
            .setPersisted(true)
            .build()
        context.getSystemService<JobScheduler>()?.schedule(job)
    }

    /** Uploads what waits and tells the person. True: something is left that can go later. */
    suspend fun run(context: Context): Boolean {
        val store = Store(context)
        val before = store.waiting
        if (before == 0 || store.uid.isEmpty() || Store.session() == null) return false
        if (MainActivity.inFront) return true // the open page is uploading them
        val left = HiddenPage(context).upload() ?: return true
        if (left.signedOut) { // the log-in ended: they stay on the phone and go up after the next log-in
            store.waiting = 0
            Notices.show(context, Notices.UPLOADS, NOTE, W.nLogin.of(store.lang), W.waiting(before, store.lang), "", "/")
            return false
        }
        store.waiting = left.waiting
        tell(context, (before - left.waiting - left.stuck).coerceAtLeast(0), left.stuck)
        return left.waiting > 0
    }

    /** Only numbers: what the entries say is for the app, not for the notification. */
    fun tell(context: Context, sent: Int, stuck: Int) {
        val store = Store(context)
        val l = store.lang
        val path = "/o/${store.office}"
        if (stuck > 0) Notices.show(context, Notices.UPLOADS, NOTE, W.stuck(stuck, l), W.nStuckText.of(l), "", path)
        else if (sent > 0) Notices.show(context, Notices.UPLOADS, NOTE, W.sent(sent, l), W.nSentText.of(l), "", path, silent = true)
    }

    fun seen(context: Context) = NotificationManagerCompat.from(context).cancel(Notices.UPLOADS, NOTE.hashCode())
}

class UploadJob : JobService() {
    private val scope = MainScope()

    override fun onStartJob(job: JobParameters): Boolean {
        scope.launch { jobFinished(job, Uploads.run(applicationContext)) }
        return true
    }

    /** The network went away again, or the phone needs the time for something else. */
    override fun onStopJob(job: JobParameters): Boolean {
        scope.coroutineContext.cancelChildren()
        return Store(this).waiting > 0
    }

    override fun onDestroy() { scope.cancel(); super.onDestroy() }
}

/** The website, opened without showing it. */
private class HiddenPage(private val context: Context) {
    class Left(val waiting: Int, val stuck: Int, val signedOut: Boolean = false)

    /** Opens the website without showing it, and waits as long as entries keep going up. Null when it could not be opened. */
    @SuppressLint("SetJavaScriptEnabled")
    suspend fun upload(): Left? {
        val web = runCatching { WebView(context) }.getOrNull() ?: return null
        var gone = false
        try {
            SiteWebView.basics(web)
            CookieManager.getInstance().setAcceptCookie(true)
            web.webViewClient = object : WebViewClient() {
                override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean { gone = true; return true }
            }
            web.loadUrl(Site.at("/?sync=1"))
            val stuckBefore = Store(context).stuck
            var last: Left? = null
            var quiet = 0
            // Android gives a job ten minutes at most. Three minutes without any entry going up (a big file on a weak network): later.
            repeat(MOST / STEP) {
                delay(STEP * 1000L)
                if (gone) return last
                val now = read(web) ?: Left(-1, 0)
                quiet = if (last?.waiting == now.waiting || now.waiting < 0) quiet + STEP else 0
                if (now.waiting >= 0) last = now
                if (now.signedOut) return now
                if (now.waiting == 0 || quiet >= QUIET) { CookieManager.getInstance().flush(); return last?.let { Left(it.waiting, (it.stuck - stuckBefore).coerceAtLeast(0)) } }
            }
            return last?.let { Left(it.waiting, 0) }
        } finally {
            web.stopLoading()
            web.destroy()
        }
    }

    private suspend fun read(web: WebView): Left? = withTimeoutOrNull(10_000) {
        suspendCancellableCoroutine { next ->
            web.evaluateJavascript(READ) { text ->
                val told = runCatching { (JSONTokener(text).nextValue() as JSONArray).let { Left(it.getInt(0), it.getInt(1), it.getInt(2) == 0) } }.getOrNull()
                if (next.isActive) next.resume(told)
            }
        }
    }

    private companion object {
        const val STEP = 3
        const val QUIET = 180
        const val MOST = 8 * 60
        const val READ = "[Number(localStorage.getItem('neta:waiting')||0), Number(localStorage.getItem('neta:stuck')||0), localStorage.getItem('neta:uid')?1:0]"
    }
}
