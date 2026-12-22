package com.sagartechsolutions.neta

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

/** The day's work as the server last told it, kept for reminders and the widget. */
class Plan(private val json: JSONObject) {
    class Event(val id: String, val title: String, val place: String, val at: Long) {
        fun time(): String = Instant.ofEpochMilli(at).atZone(Reminders.INDIA).format(DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH))
    }

    val office: String get() = json.optString("office")
    val follow get() = json.optInt("follow")
    val late get() = json.optInt("late")
    val followTitles get() = json.optJSONArray("followTitles").strings()
    val events: List<Event> get() = json.optJSONArray("events").objects().map { Event(it.optString("id"), it.optString("title"), it.optString("place"), it.optLong("at")) }

    fun today(): List<Event> {
        val day = LocalDate.now(Reminders.INDIA)
        return events.filter { Instant.ofEpochMilli(it.at).atZone(Reminders.INDIA).toLocalDate() == day }.sortedBy { it.at }
    }
}

private fun JSONArray?.objects(): List<JSONObject> = if (this == null) emptyList() else List(length()) { getJSONObject(it) }
private fun JSONArray?.strings(): List<String> = if (this == null) emptyList() else List(length()) { getString(it) }
private fun JSONObject.text(key: String) = if (isNull(key)) "" else optString(key)

/** Reads the office's day from the same server addresses the website uses, with the website's own log-in on this phone. */
object Sync {
    private class Closed(val status: Int) : Exception("HTTP $status")

    private fun get(path: String, session: String): JSONObject {
        val c = URL(Site.URL + path).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 15_000
            c.readTimeout = 20_000
            c.setRequestProperty("Cookie", session)
            c.setRequestProperty("Accept", "application/json")
            c.setRequestProperty("User-Agent", "NetaAndroid/${BuildConfig.VERSION_NAME}")
            if (c.responseCode != 200) throw Closed(c.responseCode)
            return JSONObject(c.inputStream.bufferedReader().use { it.readText() })
        } finally {
            c.disconnect()
        }
    }

    /** False when the server could not be reached and it is worth trying again soon. */
    fun run(context: Context): Boolean {
        val store = Store(context)
        val uid = store.uid
        val office = store.office
        val session = Store.session()
        if (uid.isEmpty() || office.isEmpty()) return true
        if (session == null) { Reminders.forget(context); return true }

        val me = get("/api/auth/me", session)
        val here = me.optJSONArray("offices").objects().firstOrNull { it.optString("id") == office }
        if (me.optJSONObject("user")?.optString("id") != uid || here == null) { Reminders.forget(context); return true }
        // A list this person may not read (their role in the office) is simply left out.
        val list = { path: String -> try { get("/api/o/$office$path", session) } catch (e: Closed) { if (e.status in 400..499) JSONObject() else throw e } }

        val day = LocalDate.now(Reminders.INDIA)
        val due = list("/followups")
        val today = due.text("today").ifEmpty { day.toString() }
        val titles = due.optJSONArray("reminders").objects().map { it.text("title") } +
            due.optJSONArray("projects").objects().map { it.text("title") } +
            due.optJSONArray("letters").objects().map { it.text("subject") } +
            due.optJSONArray("rti").objects().filter { (it.optJSONObject("next")?.text("due") ?: "9") <= today }.map { it.text("subject") }
        val late = list("/r/issues?overdue=1&limit=1").optInt("total")
        // Times are kept in UTC, so a day more on each side is asked for.
        val events = list("/r/events?from=${day.minusDays(1)}&to=${day.plusDays(3)}&limit=60").optJSONArray("items").objects().mapNotNull { e ->
            time(e.text("starts_at"))?.let { JSONObject().put("id", e.text("id")).put("title", e.text("title")).put("place", e.text("place")).put("at", it) }
        }
        val new = list("/r/issues?source=citizen_portal&status=new&limit=20").optJSONArray("items").objects()

        // The person may have logged out while this was on its way.
        if (store.uid != uid || store.office != office) return true
        val first = store.plan?.optString("officeId") != office
        store.plan = JSONObject().put("at", System.currentTimeMillis()).put("officeId", office).put("office", here.text("name"))
            .put("follow", titles.size).put("followTitles", JSONArray(titles.filter { it.isNotEmpty() }.take(5))).put("late", late).put("events", events.json())
        announce(context, store, new, first)
        TodayWidget.update(context)
        return true
    }

    /** New complaints from the public link, once each. The first time on this phone only notes which are already there. */
    private fun announce(context: Context, store: Store, new: List<JSONObject>, first: Boolean) {
        val seen = store.seenIssue
        val fresh = if (first) emptyList() else new.filter { it.text("created_at") > seen }
        new.maxOfOrNull { it.text("created_at") }?.let { if (it > seen || first) store.seenIssue = it }
        if (fresh.isEmpty() || !store.issues) return
        val names = fresh.joinToString("\n") { it.text("title") }
        val path = "/o/${store.office}/issues" + if (fresh.size == 1) "/${fresh[0].text("id")}" else ""
        Notices.show(context, Notices.ISSUES, "new", W.newIssues(fresh.size, store.lang), fresh[0].text("title"), names, path)
    }

    /** "2026-12-22T10:30:00.000Z" as the app saves it; a time without a zone (from an Excel sheet) is India time. */
    private fun time(s: String): Long? = runCatching { Instant.parse(s).toEpochMilli() }.getOrNull()
        ?: runCatching { LocalDateTime.parse(s.replace(' ', 'T')).atZone(Reminders.INDIA).toInstant().toEpochMilli() }.getOrNull()
}
