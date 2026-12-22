package com.sagartechsolutions.neta

import android.content.Context
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.content.res.ColorStateList
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.widget.TextView
import androidx.core.graphics.toColorInt
import kotlin.math.roundToInt

/** The few Android views of the app, drawn like the website's cards and buttons (src/index.css). */
object Ui {
    val PAGE = "#f5f7fb".toColorInt()
    val INK = "#0f172a".toColorInt()
    val SOFT = "#64748b".toColorInt()
    val LINE = "#e2e8f0".toColorInt()

    fun dp(context: Context, value: Int) = (value * context.resources.displayMetrics.density).roundToInt()

    fun shape(context: Context, fill: Int, radius: Int, line: Int? = null) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = dp(context, radius).toFloat()
        if (line != null) setStroke(dp(context, 1), line)
    }

    fun text(context: Context, words: String, size: Float, color: Int = INK, bold: Boolean = false) = TextView(context).apply {
        text = words
        setTextSize(TypedValue.COMPLEX_UNIT_SP, size)
        setTextColor(color)
        if (bold) typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    }

    /** A filled button in the office's colour. */
    fun button(context: Context, words: String, color: Int, onClick: () -> Unit) = text(context, words, 15f, Color.WHITE, bold = true).apply {
        gravity = Gravity.CENTER
        minHeight = dp(context, 48)
        setPadding(dp(context, 22), dp(context, 10), dp(context, 22), dp(context, 10))
        background = RippleDrawable(ColorStateList.valueOf(0x33FFFFFF), shape(context, color, 10), null)
        isClickable = true
        isFocusable = true
        accessibilityDelegate = AsButton
        setOnClickListener { onClick() }
    }

    /** Screen readers say "button" for these. */
    private object AsButton : View.AccessibilityDelegate() {
        override fun onInitializeAccessibilityNodeInfo(host: View, info: android.view.accessibility.AccessibilityNodeInfo) {
            super.onInitializeAccessibilityNodeInfo(host, info)
            info.className = "android.widget.Button"
        }
    }
}
