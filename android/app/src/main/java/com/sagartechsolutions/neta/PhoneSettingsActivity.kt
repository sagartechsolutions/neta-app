package com.sagartechsolutions.neta

import android.Manifest
import android.app.TimePickerDialog
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Toast
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.widget.SwitchCompat
import androidx.core.graphics.toColorInt
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.util.Locale

/** The app's own settings, for what only the phone can do: reminders, the lock, the widget. Everything else is in the website's Settings. */
class PhoneSettingsActivity : AppCompatActivity() {
    private lateinit var store: Store
    private lateinit var list: LinearLayout
    private var color = 0
    private fun dp(v: Int) = Ui.dp(this, v)
    private fun w(words: Words) = words.of(store.lang)

    private val notify = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) changed() else openNotifySettings() // refused before: only the phone's settings can turn it on
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        store = Store(this)
        color = store.paint

        val back = ImageView(this).apply {
            setImageResource(R.drawable.ic_back)
            scaleType = ImageView.ScaleType.CENTER
            contentDescription = w(W.back)
            setOnClickListener { finish() }
        }
        val bar = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(this@PhoneSettingsActivity.color)
            addView(back, LinearLayout.LayoutParams(dp(56), dp(56)))
            addView(Ui.text(context, w(W.setTitle), 18f, Color.WHITE, bold = true))
        }
        list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val scroll = ScrollView(this).apply { addView(list); clipToPadding = false }
        setContentView(LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Ui.PAGE)
            addView(bar, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))
            addView(scroll, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
            ViewCompat.setOnApplyWindowInsetsListener(this) { _, insets ->
                val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                bar.setPadding(b.left, b.top, b.right, 0)
                list.setPadding(b.left + dp(16), dp(16), b.right + dp(16), b.bottom + dp(24))
                insets
            }
        })
    }

    override fun onResume() { super.onResume(); draw() }

    private fun changed() { Reminders.schedule(this); Reminders.sync(this); draw() }

    private fun draw() {
        list.removeAllViews()
        val allowed = Notices.allowed(this)
        card(W.setReminders) {
            if (!allowed) row(w(W.setBlocked), null, null) { askNotify() }
            switch(W.setBrief, W.setBriefSub.of(store.lang).format(clock()), store.brief && allowed) { on -> store.brief = on; if (on && !allowed) askNotify() else changed() }
            if (store.brief && allowed) row(w(W.setBriefTime), null, clock()) {
                TimePickerDialog(this@PhoneSettingsActivity, { _, h, m -> store.briefAt = h * 60 + m; changed() }, store.briefAt / 60, store.briefAt % 60, false).show()
            }
            switch(W.setEvents, w(W.setEventsSub), store.events && allowed) { on -> store.events = on; if (on && !allowed) askNotify() else changed() }
            switch(W.setIssues, w(W.setIssuesSub), store.issues && allowed) { on -> store.issues = on; if (on && !allowed) askNotify() else changed() }
        }
        card(W.setSafety) {
            switch(W.setLock, w(W.setLockSub), store.lock) { on -> lock(on) }
        }
        if (getSystemService(AppWidgetManager::class.java)?.isRequestPinAppWidgetSupported == true) card(W.setWidget) {
            row(w(W.setWidgetSub), null, w(W.setAdd)) {
                getSystemService(AppWidgetManager::class.java).requestPinAppWidget(ComponentName(this@PhoneSettingsActivity, TodayWidget::class.java), null, null)
            }
        }
        list.addView(Ui.text(this, w(W.setVersion).format(BuildConfig.VERSION_NAME), 13f, Ui.SOFT).apply { gravity = Gravity.CENTER; setPadding(0, dp(8), 0, 0) })
    }

    private fun clock() = LocalTime.of(store.briefAt / 60, store.briefAt % 60).format(DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH))

    /** Turning the lock on or off both need the phone's lock, so nobody else can switch it off. */
    private fun lock(on: Boolean) {
        if (!AppLock.possible(this)) {
            if (!on) store.lock = false else Toast.makeText(this, w(W.lockNone), Toast.LENGTH_LONG).show()
            draw()
            return
        }
        AppLock.prompt(this, w(W.setLock)) { ok -> if (ok) store.lock = on; TodayWidget.update(this); draw() }
    }

    private fun askNotify() {
        if (Build.VERSION.SDK_INT >= 33 && !Notices.allowed(this)) notify.launch(Manifest.permission.POST_NOTIFICATIONS) else openNotifySettings()
    }

    private fun openNotifySettings() {
        startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName))
        draw()
    }

    // ---------- Cards and rows ----------
    private fun card(title: Words, rows: LinearLayout.() -> Unit) {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = Ui.shape(context, Color.WHITE, 16, Ui.LINE)
            setPadding(dp(16), dp(14), dp(16), dp(8))
            addView(Ui.text(context, w(title), 16f, bold = true).apply { ViewCompat.setAccessibilityHeading(this, true) })
            rows()
        }
        list.addView(box, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { bottomMargin = dp(16) })
    }

    private fun LinearLayout.line(title: String, sub: String?, end: View?): LinearLayout {
        val words = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            addView(Ui.text(context, title, 15f))
            if (!sub.isNullOrEmpty()) addView(Ui.text(context, sub, 13f, Ui.SOFT))
        }
        val row = LinearLayout(context).apply {
            gravity = Gravity.CENTER_VERTICAL
            minimumHeight = dp(56)
            setPadding(0, dp(8), 0, dp(8))
            addView(words, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f).apply { marginEnd = dp(12) })
            if (end != null) addView(end)
        }
        addView(row, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        return row
    }

    private fun LinearLayout.row(title: String, sub: String?, value: String?, onClick: () -> Unit) {
        line(title, sub, value?.let { Ui.text(context, it, 15f, color, bold = true) }).setOnClickListener { onClick() }
    }

    private fun LinearLayout.switch(title: Words, sub: String, on: Boolean, onChange: (Boolean) -> Unit) {
        val both = arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf())
        val s = SwitchCompat(context).apply {
            isChecked = on
            contentDescription = w(title)
            thumbTintList = ColorStateList(both, intArrayOf(color, Color.WHITE))
            trackTintList = ColorStateList(both, intArrayOf(color and 0x00FFFFFF or 0x66000000, "#94a3b8".toColorInt()))
            setOnCheckedChangeListener { _, v -> onChange(v) }
        }
        line(w(title), sub, s).setOnClickListener { s.toggle() }
    }
}
