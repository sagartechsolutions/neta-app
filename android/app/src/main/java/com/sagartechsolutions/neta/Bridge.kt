package com.sagartechsolutions.neta

import android.Manifest
import android.annotation.SuppressLint
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.ContactsContract.CommonDataKinds.Phone
import android.util.Base64
import android.util.Log
import android.webkit.WebView
import androidx.core.content.getSystemService
import androidx.core.net.toUri
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors

/**
 * The phone's side of assets/bridge.js. The page sends { id, call, args } and gets { id, value } or { id, error } back;
 * the phone can also send { event, data }. Only the website's own address can reach this, not the pages inside its frames.
 */
class Bridge(private val activity: MainActivity, private val web: WebView) {
    private val io = Executors.newSingleThreadExecutor()
    private val outbox = Outbox(activity)
    private val hearing by lazy { Hearing(activity) { event("listen", it) } }
    private val speaking = Speaking(activity, { event("speak", it) }, { event("voices", it) })
    private var page: JavaScriptReplyProxy? = null
    private val whenReady = ArrayDeque<() -> Unit>()

    /** Files shared from another app that the page may read now. */
    var shared: SharedFiles? = null

    private class Refused(val name: String, message: String) : Exception(message)

    @SuppressLint("RequiresFeature") // checked in SiteWebView.supported
    fun connect() {
        val rules = setOf(Site.URL)
        val caps = JSONObject()
            .put("version", BuildConfig.VERSION_NAME)
            .put("mic", activity.packageManager.hasSystemFeature(PackageManager.FEATURE_MICROPHONE))
            .put("listen", Hearing.available(activity))
            .put("speak", true).put("contacts", true).put("pay", BuildConfig.PLAN_IN_APP)
            .put("whatsapp", Outbox.whatsapp(activity) != null)
        val script = activity.assets.open("bridge.js").bufferedReader().use { it.readText() }
        WebViewCompat.addWebMessageListener(web, "NetaNative", rules) { _, message, origin, isMainFrame, reply ->
            if (isMainFrame && Site.isOurs(origin)) message.data?.let { receive(it, reply) }
        }
        WebViewCompat.addDocumentStartJavaScript(web, "window.__NETA_ANDROID__ = $caps;\n$script", rules)
    }

    fun event(name: String, data: Any) = post(page, JSONObject().put("event", name).put("data", data))
    fun save(url: String) = event("save", JSONObject().put("url", url))
    fun open(url: String) = event("open", JSONObject().put("url", url))

    /** Runs when the next page has started (the page asked for just after this). */
    fun whenReady(then: () -> Unit) { whenReady.addLast(then) }

    fun close() {
        speaking.close()
        hearing.cancel()
        io.shutdown()
    }

    @SuppressLint("RequiresFeature")
    private fun post(to: JavaScriptReplyProxy?, message: JSONObject) {
        activity.runOnUiThread { runCatching { to?.postMessage(message.toString()) } } // the page may have gone meanwhile
    }

    private fun receive(text: String, reply: JavaScriptReplyProxy) {
        val m = JSONObject(text)
        val id = m.optInt("id")
        val answer = { value: Any? -> if (id > 0) post(reply, JSONObject().put("id", id).put("value", value ?: JSONObject.NULL)) }
        val refuse = { e: Throwable ->
            if (e !is Refused) Log.w("Neta", "${m.optString("call")} failed", e)
            if (id > 0) post(reply, JSONObject().put("id", id).put("error", JSONObject().put("name", (e as? Refused)?.name ?: "OperationError").put("message", e.message.orEmpty())))
        }
        try {
            handle(m.getString("call"), m.optJSONObject("args") ?: JSONObject(), reply, answer, refuse)
        } catch (e: Exception) {
            refuse(e)
        }
    }

    private fun handle(call: String, a: JSONObject, reply: JavaScriptReplyProxy, answer: (Any?) -> Unit, refuse: (Throwable) -> Unit) {
        when (call) {
            "hello" -> page = reply
            "state" -> activity.pageState(a)
            "ready" -> { activity.pageReady(); while (whenReady.isNotEmpty()) whenReady.removeFirst()() }
            "settings" -> activity.startActivity(Intent(activity, PhoneSettingsActivity::class.java))
            "link" -> Links.open(activity, a.getString("url").toUri())

            // Files from the page, sent in pieces
            "file.begin" -> answer(outbox.begin(a.getString("name"), a.optString("type")))
            "file.chunk" -> work(refuse) { outbox.add(a.getString("token"), Base64.decode(a.getString("data"), Base64.DEFAULT)); answer(null) }
            "file.save" -> saveFile(outbox.take(a.getString("token")), answer, refuse)
            "file.open" -> { val f = outbox.take(a.getString("token")); work(refuse) { answer(null); activity.runOnUiThread { openFile(outbox.address(f), f.type) } } }
            "file.failed" -> activity.say(W.fileFailed)
            "share" -> share(a, answer, refuse)
            "whatsapp" -> { val f = outbox.take(a.getString("token")); work(refuse) { val uri = outbox.address(f); activity.runOnUiThread { sendWhatsapp(a, f, uri, answer, refuse) } } }

            "copy" -> { activity.getSystemService<ClipboardManager>()?.setPrimaryClip(ClipData.newPlainText("", a.getString("text"))); answer(null) }
            "print" -> Printing.page(activity, web, a.optString("title")) { answer(null) }
            "print.html" -> Printing.html(activity, a.getString("html"), a.optString("title")) { answer(null) }
            "contact" -> pickContact(answer)
            "pay" -> activity.pay(a.getJSONObject("options"), answer)

            "listen.start" -> { hearing.expect(a.getInt("key")); activity.allow(Manifest.permission.RECORD_AUDIO) { ok -> hearing.start(a.getInt("key"), a.getString("lang"), ok) } }
            "listen.stop" -> hearing.stop(a.getInt("key"))
            "listen.cancel" -> hearing.cancel(a.getInt("key"))
            "speak" -> speaking.say(a)
            "speak.cancel" -> speaking.stop()
            "speak.voices" -> speaking.voices()

            "shared.read" -> { val files = shared; work(refuse) { answer(Base64.encodeToString(files!!.read(a.getString("token"), a.getInt("at"), a.getInt("length")), Base64.NO_WRAP)) } }
            "shared.done" -> { shared = null; if (!a.optBoolean("ok")) activity.say(W.shareLost) }
            else -> throw Refused("NotSupportedError", call)
        }
    }

    private fun work(refuse: (Throwable) -> Unit, task: () -> Unit) = io.execute { try { task() } catch (e: Exception) { refuse(e) } }

    private fun saveFile(file: Outbox.Item, answer: (Any?) -> Unit, refuse: (Throwable) -> Unit) {
        val go = {
            work({ e -> refuse(e); activity.runOnUiThread { activity.say(W.notSaved) } }) {
                val uri = outbox.saveToDownloads(file)
                answer(null)
                activity.runOnUiThread { activity.say("${W.saved.of(activity.store.lang)}: ${file.name}", W.open) { openFile(uri, file.type) } }
            }
        }
        // Before Android 10 the Downloads folder needs the person's permission.
        if (android.os.Build.VERSION.SDK_INT >= 29) go()
        else activity.allow(Manifest.permission.WRITE_EXTERNAL_STORAGE) { ok -> if (ok) go() else { activity.say(W.notSaved); refuse(Refused("NotAllowedError", "")) } }
    }

    private fun openFile(uri: Uri, type: String) =
        activity.openForResult(Intent(Intent.ACTION_VIEW).setDataAndType(uri, type).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)) { _, _ -> }

    private fun share(a: JSONObject, answer: (Any?) -> Unit, refuse: (Throwable) -> Unit) {
        val files = a.getJSONArray("tokens").let { t -> List(t.length()) { outbox.take(t.getString(it)) } }
        work(refuse) {
            val uris = files.map { outbox.address(it) }
            activity.runOnUiThread {
                val send = Outbox.sendIntent(uris, files.map { it.type }, a.optString("text"), a.optString("title"))
                ShareChoice.chosen = false
                val chooser = Intent.createChooser(send, null, ShareChoice.sender(activity))
                    .putExtra(Intent.EXTRA_EXCLUDE_COMPONENTS, arrayOf(activity.componentName)) // this app itself takes shared files too
                activity.openForResult(chooser) { _, _ ->
                    if (ShareChoice.chosen) answer(null) else refuse(Refused("AbortError", "Share cancelled"))
                }
            }
        }
    }

    private fun sendWhatsapp(a: JSONObject, file: Outbox.Item, uri: Uri, answer: (Any?) -> Unit, refuse: (Throwable) -> Unit) {
        val app = Outbox.whatsapp(activity) ?: return refuse(Refused("NotSupportedError", "WhatsApp is not on this phone"))
        val send = Outbox.sendIntent(listOf(uri), listOf(file.type), a.optString("text"), "").setPackage(app)
        val digits = a.optString("phone").filter(Char::isDigit).takeLast(10)
        // With a number WhatsApp opens that chat; without one (or if it does not know the number) it shows its list of chats.
        if (digits.length == 10) send.putExtra("jid", "91$digits@s.whatsapp.net")
        activity.openForResult(send) { _, _ -> answer(null) }
    }

    /** The person picks one number in the phone's own contacts; the app never gets to read the rest of them. */
    private fun pickContact(answer: (Any?) -> Unit) {
        activity.openForResult(Intent(Intent.ACTION_PICK, Phone.CONTENT_URI)) { _, data ->
            val uri = data?.data ?: return@openForResult answer(null)
            val found = runCatching {
                activity.contentResolver.query(uri, arrayOf(Phone.DISPLAY_NAME, Phone.NUMBER), null, null, null)?.use { c ->
                    if (c.moveToFirst()) JSONObject().put("name", c.getString(0).orEmpty()).put("tel", c.getString(1).orEmpty()) else null
                }
            }.getOrNull()
            answer(found)
        }
    }
}

/** A JSON list from these objects. */
fun List<JSONObject>.json() = JSONArray(this)
