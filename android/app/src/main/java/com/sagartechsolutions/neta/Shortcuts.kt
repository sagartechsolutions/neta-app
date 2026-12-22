package com.sagartechsolutions.neta

import android.content.Context
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.graphics.drawable.IconCompat

/** Long press on the app's icon: the same shortcuts the website installs, in the person's language. */
object Shortcuts {
    fun update(context: Context) {
        val l = Store(context).lang
        val list = listOf(
            Triple("issues-new", W.sIssue, R.drawable.short_issue), Triple("darbar", W.sDarbar, R.drawable.short_darbar),
            Triple("tasks", W.sTasks, R.drawable.short_tasks), Triple("scan", W.sScan, R.drawable.short_scan),
        ).mapIndexed { i, (go, words, icon) ->
            ShortcutInfoCompat.Builder(context, go).setShortLabel(words.of(l)).setIcon(IconCompat.createWithResource(context, icon)).setRank(i)
                .setIntent(MainActivity.intent(context, "/?go=$go")).build()
        }
        runCatching { ShortcutManagerCompat.setDynamicShortcuts(context, list) }
    }
}
