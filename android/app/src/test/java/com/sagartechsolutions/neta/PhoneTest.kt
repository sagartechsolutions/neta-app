package com.sagartechsolutions.neta

import android.Manifest
import android.app.AlarmManager
import android.app.Application
import android.app.NotificationManager
import android.app.job.JobInfo
import android.app.job.JobScheduler
import android.content.Intent
import androidx.core.content.getSystemService
import androidx.core.net.toUri
import androidx.test.core.app.ApplicationProvider
import androidx.work.Configuration
import androidx.work.testing.WorkManagerTestInitHelper
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import java.time.Instant
import java.time.LocalTime

/** The parts that only the phone does: reminders, their links, and which addresses count as the website. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35], application = Application::class)
class PhoneTest {
    private val app = ApplicationProvider.getApplicationContext<Application>()
    private val store = Store(app)
    private val hour = 3_600_000L

    @Before fun start() {
        WorkManagerTestInitHelper.initializeTestWorkManager(app, Configuration.Builder().build())
        shadowOf(app).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
        Notices.channels(app)
        store.lang = "en"; store.uid = "u1"; store.office = "o1"
    }

    private fun event(id: String, title: String, at: Long) = JSONObject().put("id", id).put("title", title).put("place", "Hall").put("at", at)
    private fun plan(vararg events: JSONObject) {
        store.plan = JSONObject().put("at", System.currentTimeMillis()).put("officeId", "o1").put("office", "Test office")
            .put("follow", 2).put("followTitles", JSONArray(listOf("Road", "Water"))).put("late", 3).put("events", JSONArray(events.toList()))
    }

    private val alarms get() = shadowOf(app.getSystemService<AlarmManager>()).scheduledAlarms
    private val notes get() = shadowOf(app.getSystemService<NotificationManager>()).allNotifications

    @Test fun ringsOneHourBeforeAProgrammeAndEachMorning() {
        val now = System.currentTimeMillis()
        plan(event("e1", "Meeting", now + 3 * hour), event("e2", "Too close", now + hour / 2))
        Reminders.schedule(app)
        assertEquals(setOf("brief", "event/e1"), store.alarms)
        assertEquals(4, alarms.size) // each one twice: a punctual alarm, and one that also rings in deep sleep
        val times = alarms.map { it.triggerAtMs }.distinct()
        assertEquals(2, times.size)
        assertTrue(times.any { it == now + 2 * hour })
        val brief = times.first { it != now + 2 * hour }
        assertEquals(LocalTime.of(8, 0), Instant.ofEpochMilli(brief).atZone(Reminders.INDIA).toLocalTime())
        assertTrue(brief > now && brief <= now + 24 * hour)

        store.events = false
        Reminders.schedule(app)
        assertEquals(2, alarms.size) // the programme's alarms are gone
    }

    @Test fun aReminderRingsOnlyOnce() {
        plan(event("e1", "Meeting", System.currentTimeMillis() + 3 * hour))
        store.brief = false
        Reminders.schedule(app)
        assertEquals(2, alarms.size)
        AlarmReceiver().onReceive(app, Intent().setData("neta:event/e1".toUri()))
        assertTrue(alarms.isEmpty())
    }

    @Test fun nothingRingsWithoutPermissionOrAfterLoggingOut() {
        plan(event("e1", "Meeting", System.currentTimeMillis() + 3 * hour))
        Reminders.schedule(app)
        Reminders.forget(app)
        assertTrue(alarms.isEmpty())
        assertEquals("", store.uid)
        assertEquals(null, store.plan)

        shadowOf(app).denyPermissions(Manifest.permission.POST_NOTIFICATIONS)
        plan(event("e1", "Meeting", System.currentTimeMillis() + 3 * hour))
        Reminders.schedule(app)
        assertTrue(alarms.isEmpty())
    }

    @Test fun aNotificationOpensItsPlaceInTheApp() {
        plan(event("e1", "Meeting", System.currentTimeMillis() + hour))
        AlarmReceiver().onReceive(app, Intent().setData("neta:event/e1".toUri()))
        val note = notes.single()
        assertEquals("Meeting", shadowOf(note).contentTitle)
        assertTrue(shadowOf(note).contentText.toString().endsWith("Hall"))
        val opens = shadowOf(note.contentIntent).savedIntent
        assertEquals("/o/o1/events?open=e1", opens.getStringExtra(MainActivity.EXTRA_PATH))
        assertEquals(MainActivity::class.java.name, opens.component?.className)
        assertFalse(note.publicVersion.extras.toString().contains("Meeting")) // not on the lock screen
    }

    @Test fun theMorningSummaryCountsTheDay() {
        plan()
        Reminders.brief(app)
        assertTrue(shadowOf(notes.single()).contentText.toString().contains("2"))
        assertTrue(shadowOf(notes.single()).contentText.toString().contains("3"))
    }

    private fun upload() = app.getSystemService<JobScheduler>()?.getPendingJob(Uploads.JOB)

    @Test fun waitingEntriesAreUploadedByThePhoneAsSoonAsThereIsNetwork() {
        Uploads.left(app)
        assertEquals(null, upload()) // nothing waits: nothing to do
        Uploads.changed(app, 2)
        assertEquals(JobInfo.NETWORK_TYPE_ANY, upload()?.networkType)
        assertEquals(true, upload()?.isPersisted) // also after the phone was restarted
        Uploads.left(app)
        assertTrue(upload() != null)
        Uploads.changed(app, 0) // the open page has uploaded them
        assertEquals(null, upload())
        Uploads.changed(app, 1)
        Reminders.forget(app) // logged out, or another person
        assertEquals(null, upload())
        assertEquals(0, store.waiting)
    }

    @Test fun anUploadIsToldWithNumbersOnlyAndQuietly() {
        Uploads.tell(app, sent = 3, stuck = 0)
        assertEquals("3 entries uploaded", shadowOf(notes.single()).contentTitle)
        Uploads.tell(app, sent = 2, stuck = 1) // takes the place of the first one
        assertEquals("1 entry needs you", shadowOf(notes.single()).contentTitle)
        Uploads.seen(app)
        assertTrue(notes.isEmpty())
    }

    @Test fun onlyTheWebsitesOwnAddressIsOurs() {
        assertTrue(Site.isOurs("${Site.URL}/o/1".toUri()))
        for (other in listOf("https://example.com/", "https://${Site.host}.example.com/", "https://example.com/${Site.host}", "ftp://${Site.host}/", "https://${Site.host}:444/")) assertFalse(other, Site.isOurs(other.toUri()))
        assertEquals("${Site.URL}/o/1", Site.at("/o/1"))
        for (bad in listOf("//example.com", "https://example.com", "/\\example.com", null)) assertEquals("${Site.URL}/", Site.at(bad))
    }
}
