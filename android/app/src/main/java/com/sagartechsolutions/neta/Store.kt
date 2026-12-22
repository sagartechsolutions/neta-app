package com.sagartechsolutions.neta

import android.content.Context
import android.webkit.CookieManager
import androidx.core.content.edit
import androidx.core.graphics.toColorInt
import org.json.JSONObject

/** What the Android side remembers on this phone. Only the choices stay after logging out; the rest belongs to the person signed in. */
class Store(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences("neta", Context.MODE_PRIVATE)

    private fun text(key: String, default: String = "") = prefs.getString(key, default) ?: default
    private fun set(key: String, value: String) = prefs.edit { putString(key, value) }

    // Told by the page (bridge.js, 'state')
    var lang: String
        get() = text("lang").ifEmpty { java.util.Locale.getDefault().language.takeIf { it == "mr" || it == "hi" } ?: "en" }
        set(v) = set("lang", v)
    var color: String get() = text("color", "#17736b"); set(v) = set("color", v)
    /** The office's colour, ready to draw with. */
    val paint: Int get() = runCatching { color.toColorInt() }.getOrDefault(0xFF17736B.toInt())
    var office: String get() = text("office"); set(v) = set("office", v)
    var uid: String get() = text("uid"); set(v) = set("uid", v)

    // Choices made in the app's own settings
    var brief: Boolean get() = prefs.getBoolean("brief", true); set(v) = prefs.edit { putBoolean("brief", v) }
    var events: Boolean get() = prefs.getBoolean("events", true); set(v) = prefs.edit { putBoolean("events", v) }
    var issues: Boolean get() = prefs.getBoolean("issues", true); set(v) = prefs.edit { putBoolean("issues", v) }
    /** Minutes after midnight, India time. */
    var briefAt: Int get() = prefs.getInt("briefAt", 8 * 60); set(v) = prefs.edit { putInt("briefAt", v) }
    var lock: Boolean get() = prefs.getBoolean("lock", false); set(v) = prefs.edit(commit = true) { putBoolean("lock", v) }
    var asked: Boolean get() = prefs.getBoolean("asked", false); set(v) = prefs.edit { putBoolean("asked", v) }

    // The last answer from the server for reminders and the widget (Sync.kt)
    var plan: JSONObject?
        get() = text("plan").ifEmpty { null }?.let { runCatching { JSONObject(it) }.getOrNull() }
        set(v) = set("plan", v?.toString() ?: "")
    /** The newest complaint from the public link that was already announced. */
    var seenIssue: String get() = text("seenIssue"); set(v) = set("seenIssue", v)
    var alarms: Set<String> get() = prefs.getStringSet("alarms", emptySet()).orEmpty(); set(v) = prefs.edit { putStringSet("alarms", v) }

    /** Entries made without network that still have to go up, and those that need the person (told by the page). */
    var waiting: Int get() = prefs.getInt("waiting", 0); set(v) = prefs.edit { putInt("waiting", v) }
    var stuck: Int get() = prefs.getInt("stuck", 0); set(v) = prefs.edit { putInt("stuck", v) }

    /** The day the person was last told that the phone is almost full. */
    var fullSaid: String get() = text("fullSaid"); set(v) = set("fullSaid", v)

    fun forgetPerson() = prefs.edit { for (k in listOf("office", "uid", "plan", "seenIssue", "waiting", "stuck")) remove(k) }

    companion object {
        /** The website's log-in on this phone, or null when nobody is signed in. */
        fun session(): String? = CookieManager.getInstance().getCookie(Site.URL)?.takeIf { c -> c.split(';').any { it.trim().startsWith("neta_sid=") } }
    }
}
