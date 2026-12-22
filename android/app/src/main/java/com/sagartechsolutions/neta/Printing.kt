package com.sagartechsolutions.neta

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintManager
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.getSystemService

/** Printing, and saving as PDF, through the phone's own print screen. */
object Printing {
    /** Prints what the page has prepared for paper (its print styles hide the screen itself). */
    fun page(activity: Activity, web: WebView, title: String, done: () -> Unit) = start(activity, web, title, done)

    /** Prints a receipt the page wrote by itself, from a web view that is never shown. */
    fun html(activity: Activity, html: String, title: String, done: () -> Unit) {
        val web = WebView(activity)
        web.settings.textZoom = 100
        web.webViewClient = object : WebViewClient() {
            private var printed = false
            override fun onPageFinished(view: WebView, url: String?) {
                if (printed) return
                printed = true
                start(activity, view, title) { done(); view.post { view.destroy() } }
            }
        }
        web.loadDataWithBaseURL(Site.at("/"), html, "text/html", "utf-8", null)
    }

    private fun start(activity: Activity, web: WebView, title: String, done: () -> Unit) {
        val name = title.replace(Regex("[\\\\/:*?\"<>|\\p{Cntrl}]+"), " ").trim().take(80).ifEmpty { "Neta" }
        val paper = PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build()
        val manager = activity.getSystemService<PrintManager>()
        if (manager == null) { done(); return }
        manager.print(name, Told(web, web.createPrintDocumentAdapter(name), done), paper)
    }

    /**
     * The web view's own adapter, which also tells when the print screen has closed. The web view paints its background colour
     * into the paper's margins, so that colour is white while the print screen is open.
     */
    private class Told(private val web: WebView, private val inner: PrintDocumentAdapter, private val done: () -> Unit) : PrintDocumentAdapter() {
        override fun onStart() { web.setBackgroundColor(Color.WHITE); inner.onStart() }
        override fun onLayout(old: PrintAttributes?, new: PrintAttributes?, cancel: CancellationSignal?, callback: LayoutResultCallback?, extras: Bundle?) = inner.onLayout(old, new, cancel, callback, extras)
        override fun onWrite(pages: Array<out PageRange>?, to: ParcelFileDescriptor?, cancel: CancellationSignal?, callback: WriteResultCallback?) = inner.onWrite(pages, to, cancel, callback)
        override fun onFinish() { inner.onFinish(); web.setBackgroundColor(Ui.PAGE); done() }
    }
}
