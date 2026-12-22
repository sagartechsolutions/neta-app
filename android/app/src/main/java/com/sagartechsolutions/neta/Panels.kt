package com.sagartechsolutions.neta

import android.content.res.ColorStateList
import android.graphics.Color
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import androidx.core.graphics.toColorInt
import androidx.core.view.isVisible

/** What Android itself draws over the page: the start screen, "no network", the lock, and short notices at the bottom. */
class Panels(private val content: FrameLayout, private val store: Store) {
    private val context = content.context
    private fun dp(v: Int) = Ui.dp(context, v)
    var color: Int = store.paint

    private var splash: View? = null
    private var message: View? = null
    private var lock: View? = null
    private var notice: View? = null

    val offline get() = message != null

    // ---------- Start screen: the app's symbol until the page has drawn something ----------
    fun start() {
        val ring = ProgressBar(context).apply { isVisible = false; indeterminateTintList = ColorStateList.valueOf(color) }
        val view = FrameLayout(context).apply {
            setBackgroundColor(Ui.PAGE)
            isClickable = true
            addView(ImageView(context).apply { setImageResource(R.drawable.symbol_tile) }, FrameLayout.LayoutParams(dp(96), dp(96), Gravity.CENTER))
            addView(ring, FrameLayout.LayoutParams(dp(32), dp(32), Gravity.CENTER).apply { topMargin = dp(96) })
        }
        splash?.let { content.removeView(it) }
        splash = view
        content.addView(view, 1, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        view.postDelayed({ ring.isVisible = true }, 2_500) // a slow phone: still working
        view.postDelayed({ if (splash === view) ready() }, 60_000) // the page says when it has drawn; this is only in case it never does
    }

    fun ready() {
        val view = splash ?: return
        splash = null
        view.animate().alpha(0f).setDuration(150).withEndAction { content.removeView(view) }.start()
    }

    // ---------- Full-screen messages ----------
    private fun card(title: Words, text: Words, action: Words, icon: Int, onAction: () -> Unit) = FrameLayout(context).apply {
        setBackgroundColor(Ui.PAGE)
        isClickable = true // nothing behind it can be tapped
        val l = store.lang
        val box = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(24), dp(28), dp(24), dp(28))
            background = Ui.shape(context, Color.WHITE, 16, Ui.LINE)
            addView(ImageView(context).apply { setImageResource(icon) }, LinearLayout.LayoutParams(dp(56), dp(56)))
            addView(Ui.text(context, title.of(l), 20f, bold = true).apply { gravity = Gravity.CENTER }, LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = dp(16) })
            addView(Ui.text(context, text.of(l), 15f, Ui.SOFT).apply { gravity = Gravity.CENTER; setLineSpacing(0f, 1.2f) }, LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = dp(8) })
            addView(Ui.button(context, action.of(l), color, onAction), LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = dp(20) })
        }
        addView(box, FrameLayout.LayoutParams(minOf(dp(420), resources.displayMetrics.widthPixels - dp(40)), WRAP_CONTENT, Gravity.CENTER))
    }

    fun message(title: Words, text: Words, action: Words, onAction: () -> Unit) {
        online()
        message = card(title, text, action, R.drawable.symbol_tile, onAction).also { content.addView(it, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)) }
        lock?.bringToFront()
    }

    /** The website could not open. [full]: the phone has no space left, and then not even the copy on the phone opens. */
    fun offline(full: Boolean, again: () -> Unit) {
        if (message == null) message(if (full) W.fullTitle else W.offlineTitle, if (full) W.fullText else W.offlineText, W.tryAgain, again)
        ready()
    }
    fun online() { message?.let { content.removeView(it) }; message = null }

    // ---------- App lock ----------
    fun locked(ask: () -> Unit) {
        if (lock != null) return
        content.getChildAt(0)?.isVisible = false // the page is not even read out by a screen reader
        lock = card(W.lockTitle, W.lockText, W.unlock, R.drawable.ic_lock, ask).also { content.addView(it, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)) }
        notice?.let { content.removeView(it) }
        notice = null
    }

    fun unlocked() {
        content.getChildAt(0)?.isVisible = true
        lock?.let { content.removeView(it) }
        lock = null
    }

    // ---------- Short notices, like the website's own ----------
    fun notice(text: String, action: String?, onAction: () -> Unit) {
        notice?.let { content.removeView(it) }
        val view = LinearLayout(context).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(4), dp(if (action == null) 16 else 4), dp(4))
            background = Ui.shape(context, Ui.INK, 12)
            elevation = dp(6).toFloat()
            addView(Ui.text(context, text, 14f, Color.WHITE, bold = true).apply { setPadding(0, dp(8), 0, dp(8)) }, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        }
        val close = { if (notice === view) { content.removeView(view); notice = null } }
        if (action != null) view.addView(Ui.text(context, action, 14f, "#acd9d4".toColorInt(), bold = true).apply {
            gravity = Gravity.CENTER
            minHeight = dp(48)
            setPadding(dp(16), 0, dp(12), 0)
            setOnClickListener { close(); onAction() }
        })
        notice = view
        // Above the website's bottom bar.
        content.addView(view, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.BOTTOM).apply { setMargins(dp(16), 0, dp(16), dp(84)) })
        view.announceForAccessibility(text)
        view.postDelayed(close, if (action == null) 4500 else 8000)
    }
}
