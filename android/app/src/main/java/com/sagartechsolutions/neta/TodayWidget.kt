package com.sagartechsolutions.neta

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.view.View
import android.widget.RemoteViews
import androidx.core.net.toUri

/** Today's work on the home screen: programmes, follow-ups, late complaints, and two quick buttons. */
class TodayWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) { for (id in ids) manager.updateAppWidget(id, draw(context)) }

    companion object {
        private const val RED = 0xFFB91C1C.toInt()

        fun update(context: Context) {
            val manager = AppWidgetManager.getInstance(context) ?: return
            val me = ComponentName(context, TodayWidget::class.java)
            if (manager.getAppWidgetIds(me).isNotEmpty()) manager.updateAppWidget(me, draw(context))
        }

        private fun draw(context: Context): RemoteViews {
            val store = Store(context)
            val l = store.lang
            val plan = store.plan?.let { Plan(it) }
            val today = plan?.today().orEmpty()
            val next = today.firstOrNull { it.at > System.currentTimeMillis() }
            val home = "/o/${store.office}"
            val open = { path: String -> PendingIntent.getActivity(context, 0, MainActivity.intent(context, path).setData("neta:widget$path".toUri()), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT) }
            return RemoteViews(context.packageName, R.layout.widget_today).apply {
                setInt(R.id.head, "setBackgroundColor", store.paint)
                setTextViewText(R.id.title, W.wToday.of(l))
                setTextViewText(R.id.office, plan?.office.orEmpty())
                setTextViewText(R.id.events, "${today.size}")
                setTextViewText(R.id.follow, "${plan?.follow ?: 0}")
                setTextViewText(R.id.late, "${plan?.late ?: 0}")
                setTextColor(R.id.late, if ((plan?.late ?: 0) > 0) RED else Ui.INK)
                setTextViewText(R.id.events_label, W.wProgrammes.of(l))
                setTextViewText(R.id.follow_label, W.wFollow.of(l))
                setTextViewText(R.id.late_label, W.wLate.of(l))
                // With the app lock on, only numbers are shown here.
                setTextViewText(R.id.next, when {
                    plan == null -> W.wLogin.of(l)
                    next != null && !store.lock -> "${next.time()}  ${next.title}"
                    today.isEmpty() && plan.follow == 0 -> W.nBriefFree.of(l)
                    else -> ""
                })
                setViewVisibility(R.id.numbers, if (plan == null) View.GONE else View.VISIBLE)
                setTextViewText(R.id.add, W.sIssue.of(l))
                setTextViewText(R.id.scan, W.sScan.of(l))
                setOnClickPendingIntent(R.id.whole, open(if (plan == null) "/" else home))
                setOnClickPendingIntent(R.id.events_box, open(if (plan == null) "/" else "$home/events"))
                setOnClickPendingIntent(R.id.follow_box, open(if (plan == null) "/" else "$home/pending"))
                setOnClickPendingIntent(R.id.late_box, open(if (plan == null) "/" else "$home/issues?tab=overdue"))
                setOnClickPendingIntent(R.id.add, open("/?go=issues-new"))
                setOnClickPendingIntent(R.id.scan, open("/?go=scan"))
            }
        }
    }
}
