package com.sagartechsolutions.neta

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.media.AudioManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
import android.provider.Settings
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.getSystemService
import androidx.core.graphics.ColorUtils
import androidx.core.graphics.Insets
import androidx.core.net.toUri
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.isVisible
import androidx.core.view.updateLayoutParams
import com.razorpay.PaymentData
import com.razorpay.PaymentResultWithDataListener
import org.json.JSONObject
import java.time.LocalDate

/**
 * The one screen of the app: the website in a web view, with the phone's status bar in the office's colour.
 * Everything the web view cannot do by itself is offered to the page through [Bridge] (assets/bridge.js).
 */
class MainActivity : AppCompatActivity(), PaymentResultWithDataListener {
    lateinit var store: Store
        private set
    lateinit var web: WebView
        private set
    private lateinit var bridge: Bridge
    private lateinit var panels: Panels
    private lateinit var lock: AppLock
    private lateinit var content: FrameLayout
    private lateinit var topBar: View
    private lateinit var payments: Payments
    private var shared: SharedFiles? = null
    private var started = false

    // ---------- Asking the phone's other apps and the person ----------
    private var onResult: ((resultCode: Int, data: Intent?) -> Unit)? = null
    private val screens = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val then = onResult
        onResult = null
        then?.invoke(r.resultCode, r.data)
    }
    private var onAnswer: ((Boolean) -> Unit)? = null
    private val permission = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        val then = onAnswer
        onAnswer = null
        then?.invoke(ok)
    }

    /** Opens another app's screen and waits for its answer. The app lock does not ask again when the person comes back from it. */
    fun openForResult(intent: Intent, then: (Int, Intent?) -> Unit) {
        onResult?.invoke(Activity.RESULT_CANCELED, null)
        onResult = then
        try {
            screens.launch(intent)
            lock.away()
        } catch (_: ActivityNotFoundException) {
            onResult = null
            then(Activity.RESULT_CANCELED, null)
            say(W.noApp)
        }
    }

    fun allow(name: String, then: (Boolean) -> Unit) {
        if (checkSelfPermission(name) == PackageManager.PERMISSION_GRANTED) { then(true); return }
        onAnswer?.invoke(false)
        onAnswer = then
        permission.launch(name)
    }

    fun say(text: Words, action: Words? = null, onAction: () -> Unit = {}) = panels.notice(text.of(store.lang), action?.of(store.lang), onAction)
    fun say(text: String, action: Words? = null, onAction: () -> Unit = {}) = panels.notice(text, action?.of(store.lang), onAction)

    // ---------- Starting ----------
    override fun onCreate(savedInstanceState: Bundle?) {
        setTheme(R.style.Theme_Neta)
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        store = Store(this)
        lock = AppLock(this, store)
        payments = Payments(this)
        volumeControlStream = AudioManager.STREAM_MUSIC

        val root = FrameLayout(this).apply { setBackgroundColor(Color.WHITE) }
        topBar = View(this)
        content = FrameLayout(this)
        root.addView(topBar, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0))
        root.addView(content, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        setContentView(root)
        panels = Panels(content, store)
        paintTop()
        fitBetweenBars(root)

        if (!SiteWebView.supported(this)) {
            panels.message(W.oldWebTitle, W.oldWebText, W.update) { Links.open(this, WEB_VIEW_UPDATE.toUri()) }
            return
        }
        startWeb(savedInstanceState)
        lock.attach(panels)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                // The website keeps its open dialogs and pages in the browser history, so Back works as it does in Chrome.
                if (!lock.closed && !panels.offline && web.canGoBack()) web.goBack() else moveTaskToBack(true)
            }
        })
    }

    private fun startWeb(saved: Bundle?) {
        web = WebView(this)
        content.addView(web, 0, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        panels.start()
        bridge = Bridge(this, web)
        SiteWebView.setUp(this, web, bridge)
        started = true
        val first = saved?.getString("url")?.takeIf { Site.isOurs(it.toUri()) }
        if (saved == null) take(intent, first = true) else web.loadUrl(first ?: Site.at(null))
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (started) take(intent, first = false)
    }

    /** What the app was opened for: a link, a notification, a shortcut, or files shared from another app. */
    private fun take(intent: Intent, first: Boolean) {
        val again = intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0 // reopened from the list of open apps: already done
        if (!again && (intent.action == Intent.ACTION_SEND || intent.action == Intent.ACTION_SEND_MULTIPLE)) {
            if (first) web.loadUrl(Site.at(null))
            takeShared(SharedFiles.from(this, intent))
            return
        }
        val link = intent.data?.takeIf { intent.action == Intent.ACTION_VIEW && Site.isOurs(it) }?.toString()
        val path = intent.getStringExtra(EXTRA_PATH).takeUnless { again }
        when {
            link != null -> web.loadUrl(link)
            path != null -> web.loadUrl(Site.at(path))
            first -> web.loadUrl(Site.at(null))
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        if (started) outState.putString("url", web.url)
    }

    // ---------- Between the status bar and the buttons at the bottom ----------
    private fun fitBetweenBars(root: View) {
        val bars = WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
        val keyboard = WindowInsetsCompat.Type.ime()
        ViewCompat.setOnApplyWindowInsetsListener(root) { _, insets ->
            val b = insets.getInsets(bars)
            // The page gets smaller above the keyboard, so the field being typed in stays in view.
            content.setPadding(b.left, b.top, b.right, maxOf(b.bottom, insets.getInsets(keyboard).bottom))
            topBar.updateLayoutParams { height = b.top }
            WindowInsetsCompat.Builder(insets).setInsets(bars, Insets.NONE).setInsets(keyboard, Insets.NONE).build()
        }
    }

    /** The strip behind the clock takes the office's own colour, as it does for the website installed from Chrome. */
    private fun paintTop() {
        val c = store.paint
        topBar.setBackgroundColor(c)
        WindowCompat.getInsetsController(window, window.decorView).isAppearanceLightStatusBars = ColorUtils.calculateLuminance(c) > 0.5
        panels.color = c
    }

    // ---------- Told by the page ----------
    fun pageState(s: JSONObject) {
        val session = Store.session()
        val uid = if (session == null) "" else s.optString("uid")
        val color = s.optString("color")
        val newLang = s.optString("lang") != store.lang
        store.lang = s.optString("lang", "en")
        if (color.isNotEmpty()) { store.color = color; paintTop() }
        // The private vault cannot be photographed from the screen or seen in the list of open apps.
        lock.vault = VAULT.containsMatchIn(s.optString("path"))

        val office = s.optString("office")
        val changed = uid != store.uid || office != store.office
        if (changed) {
            if (uid != store.uid) Reminders.forget(this)
            store.uid = uid
            store.office = office
            Reminders.sync(this)
        }
        if (changed || newLang) { Shortcuts.update(this); TodayWidget.update(this) }
        if (newLang) Notices.channels(this)
        store.stuck = s.optInt("stuck")
        Uploads.changed(this, if (uid.isEmpty()) 0 else s.optInt("waiting"))
        if (uid.isNotEmpty() && office.isNotEmpty()) { askOnce(); warnFull(); giveShared() }
    }

    fun pageReady() = panels.ready()
    fun pageFailed() = panels.offline(full = filesDir.usableSpace < ROOM / 2) { web.loadUrl(web.url ?: Site.at(null)) }
    fun pageLoaded() = panels.online()

    /** The web view's page process was stopped by the phone (low memory): start again on the same page. */
    fun pageGone() {
        val url = web.url
        val now = SystemClock.elapsedRealtime()
        stops = if (now - lastStop < 60_000) stops + 1 else 1
        lastStop = now
        content.removeView(web)
        web.destroy()
        val again = { startWeb(Bundle().apply { putString("url", url) }) }
        if (stops < 3) { again(); return }
        // It keeps stopping: do not go round in circles. A newer web view is what helps.
        started = false
        panels.message(W.oldWebTitle, W.oldWebText, W.update) { stops = 0; panels.online(); again(); Links.open(this, WEB_VIEW_UPDATE.toUri()) }
    }
    private var stops = 0
    private var lastStop = 0L

    /** Once, after the first log-in: may the app remind? */
    private fun askOnce() {
        if (store.asked || lock.closed || isFinishing) return
        store.asked = true
        val l = store.lang
        AlertDialog.Builder(this).setTitle(W.askTitle.of(l)).setMessage(W.askText.of(l))
            .setPositiveButton(W.askYes.of(l)) { _, _ -> Reminders.turnOn(this) { ok -> if (!ok) { store.brief = false; store.events = false; store.issues = false } } }
            .setNegativeButton(W.askNo.of(l)) { _, _ -> store.brief = false; store.events = false; store.issues = false; Reminders.sync(this) }
            .setCancelable(false).show()
    }

    /** What is entered without network is kept on this phone. Once a day while it is almost full: say so before it is too late. */
    private fun warnFull() {
        val today = LocalDate.now().toString()
        if (filesDir.usableSpace > ROOM || store.fullSaid == today || lock.closed || isFinishing) return
        store.fullSaid = today
        val l = store.lang
        AlertDialog.Builder(this).setTitle(W.almostFull.of(l)).setMessage(W.almostFullText.of(l))
            .setPositiveButton(W.makeRoom.of(l)) { _, _ -> runCatching { startActivity(Intent(Settings.ACTION_INTERNAL_STORAGE_SETTINGS)) } }
            .setNegativeButton(W.askNo.of(l), null).show()
    }

    // ---------- Files shared from other apps ----------
    private fun takeShared(files: SharedFiles?) {
        if (files == null) { say(W.shareKinds); return }
        if (files.tooBig) { say(W.shareBig); return }
        shared = files
        if (store.uid.isEmpty() || store.office.isEmpty()) say(W.shareLogin) else giveShared()
    }

    private fun giveShared() {
        val files = shared ?: return
        shared = null
        val l = store.lang
        val go = { to: String ->
            bridge.whenReady { bridge.event("shared", files.offer(to)) }
            web.loadUrl(Site.at("/o/${store.office}/" + if (to == "scan") "scan" else "documents?new=1"))
        }
        bridge.shared = files
        if (!files.allPhotos) { go("inward"); return }
        AlertDialog.Builder(this).setTitle(W.shareTitle.of(l))
            .setItems(arrayOf(W.shareScan.of(l), W.shareInward.of(l))) { _, i -> go(if (i == 0) "scan" else "inward") }
            .setNegativeButton(W.cancel.of(l), null).show()
    }

    // ---------- Payments ----------
    fun pay(options: JSONObject, then: (JSONObject) -> Unit) { lock.away(); payments.open(options, then) }
    override fun onPaymentSuccess(id: String?, data: PaymentData?) = payments.paid(id, data)
    override fun onPaymentError(code: Int, message: String?, data: PaymentData?) = payments.failed(code, message)

    // ---------- Choosing a file for the page ----------
    private var fileAnswer: ValueCallback<Array<Uri>>? = null
    fun chooseFile(answer: ValueCallback<Array<Uri>>, pick: FilePick): Boolean {
        fileAnswer?.onReceiveValue(null)
        fileAnswer = answer
        openForResult(pick.intent) { code, data ->
            fileAnswer?.onReceiveValue(if (code == Activity.RESULT_OK) pick.result(data) else null)
            fileAnswer = null
        }
        return true
    }

    // ---------- In front and behind ----------
    private val network = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) { runOnUiThread { if (started && panels.offline) web.loadUrl(web.url ?: Site.at(null)) } }
    }

    override fun onStart() {
        super.onStart()
        inFront = true
        Uploads.seen(this)
        getSystemService<ConnectivityManager>()?.registerDefaultNetworkCallback(network)
        // Back from updating the web view in the Play Store: open the website now, without having to close the app first.
        if (started) lock.front() else if (SiteWebView.supported(this)) recreate()
    }

    override fun onStop() {
        super.onStop()
        inFront = false
        getSystemService<ConnectivityManager>()?.unregisterNetworkCallback(network)
        // Without a usable web view nothing below exists, and asking for its cookies would stop the app.
        if (started) { lock.behind(); Reminders.sync(this); CookieManager.getInstance().flush(); Uploads.left(this) }
    }

    override fun onDestroy() {
        if (started) { bridge.close(); content.removeView(web); web.destroy() }
        super.onDestroy()
    }

    companion object {
        /** The app is on the screen: its own page uploads what waits. */
        @Volatile var inFront = false
            private set

        /** A place inside the website, starting with "/". */
        const val EXTRA_PATH = "path"
        private const val WEB_VIEW_UPDATE = "https://play.google.com/store/apps/details?id=com.google.android.webview"
        private const val ROOM = 300L * 1024 * 1024
        private val VAULT = Regex("^/o/[^/]+/tijori")
        fun intent(context: Context, path: String? = null): Intent = Intent(context, MainActivity::class.java)
            .setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP).apply { path?.let { putExtra(EXTRA_PATH, it) } }
    }
}
