package com.sagartechsolutions.neta

import android.Manifest
import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.net.Uri
import android.os.Message
import android.webkit.CookieManager
import android.webkit.JsPromptResult
import android.webkit.JsResult
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.EditText
import android.widget.FrameLayout
import androidx.appcompat.app.AlertDialog
import androidx.core.net.toUri
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

/** The web view set up so the website looks and works in it as it does in Chrome. */
object SiteWebView {
    /** The website's styles need Chrome 111 (its colours use color-mix). */
    private const val OLDEST = 111

    fun supported(activity: MainActivity): Boolean {
        val version = WebViewCompat.getCurrentWebViewPackage(activity)?.versionName?.substringBefore('.')?.toIntOrNull() ?: return false
        return version >= OLDEST && WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) && WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
    }

    /** What the website needs to run at all, seen or unseen (Uploads.kt). */
    @SuppressLint("SetJavaScriptEnabled")
    fun basics(web: WebView) = web.settings.run {
        javaScriptEnabled = true
        domStorageEnabled = true
        allowFileAccess = false
        mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        userAgentString = "$userAgentString NetaAndroid/${BuildConfig.VERSION_NAME}"
    }

    fun setUp(activity: MainActivity, web: WebView, bridge: Bridge) {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        web.setBackgroundColor(Ui.PAGE)
        web.isVerticalScrollBarEnabled = false
        basics(web)
        web.settings.apply {
            textZoom = 100 // the website has its own text sizes; the phone's would be added on top
            useWideViewPort = true
            loadWithOverviewMode = false
            setSupportMultipleWindows(true)
            javaScriptCanOpenWindowsAutomatically = true
            builtInZoomControls = true // pinch to zoom, as in Chrome
            displayZoomControls = false
            allowContentAccess = true // photos chosen for the page are content addresses
            mediaPlaybackRequiresUserGesture = false
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) WebSettingsCompat.setAlgorithmicDarkeningAllowed(web.settings, false)
        CookieManager.getInstance().setAcceptCookie(true)
        bridge.connect()
        web.webViewClient = Client(activity)
        web.webChromeClient = Chrome(activity, bridge)
        web.setDownloadListener { url, _, _, _, _ -> bridge.save(url) }
    }

    private class Client(private val activity: MainActivity) : WebViewClient() {
        private var failed = false

        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val uri = request.url
            val web = uri.scheme == "http" || uri.scheme == "https"
            if (!request.isForMainFrame && web) return false
            if (Site.isOurs(uri) || uri.scheme == "about" || uri.scheme == "blob") return false
            if (request.isForMainFrame || request.hasGesture()) Links.open(activity, uri)
            return true
        }

        override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) { failed = false }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            // Only when nothing can be shown: once opened, the website keeps itself on the phone and opens without network.
            if (request.isForMainFrame && !error.description.contains("ERR_ABORTED")) { failed = true; activity.pageFailed() }
        }

        override fun onPageFinished(view: WebView, url: String?) { if (!failed) activity.pageLoaded() }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean { activity.pageGone(); return true }
    }

    private class Chrome(private val activity: MainActivity, private val bridge: Bridge) : WebChromeClient() {
        private fun words() = activity.store.lang

        override fun onJsAlert(view: WebView, url: String?, message: String?, result: JsResult): Boolean {
            AlertDialog.Builder(activity).setMessage(message).setPositiveButton(W.ok.of(words())) { _, _ -> result.confirm() }
                .setOnCancelListener { result.cancel() }.show()
            return true
        }

        override fun onJsConfirm(view: WebView, url: String?, message: String?, result: JsResult): Boolean {
            AlertDialog.Builder(activity).setMessage(message).setPositiveButton(W.ok.of(words())) { _, _ -> result.confirm() }
                .setNegativeButton(W.cancel.of(words())) { _, _ -> result.cancel() }.setOnCancelListener { result.cancel() }.show()
            return true
        }

        override fun onJsPrompt(view: WebView, url: String?, message: String?, default: String?, result: JsPromptResult): Boolean {
            val pad = (20 * activity.resources.displayMetrics.density).toInt()
            val field = EditText(activity).apply { setText(default); setSelection(text.length) }
            val box = FrameLayout(activity).apply { setPadding(pad, 0, pad, 0); addView(field) }
            AlertDialog.Builder(activity).setMessage(message).setView(box).setPositiveButton(W.ok.of(words())) { _, _ -> result.confirm(field.text.toString()) }
                .setNegativeButton(W.cancel.of(words())) { _, _ -> result.cancel() }.setOnCancelListener { result.cancel() }.show()
            return true
        }

        override fun onShowFileChooser(view: WebView, answer: ValueCallback<Array<Uri>>, params: FileChooserParams) =
            activity.chooseFile(answer, FilePick.of(activity, params))

        override fun onPermissionRequest(request: PermissionRequest) {
            val mic = PermissionRequest.RESOURCE_AUDIO_CAPTURE
            if (!Site.isOurs(request.origin) || mic !in request.resources) { request.deny(); return }
            activity.allow(Manifest.permission.RECORD_AUDIO) { ok -> if (ok) request.grant(arrayOf(mic)) else { request.deny(); activity.say(W.micOff, W.settings) { Links.appSettings(activity) } } }
        }

        /** A link that opens a new tab on the website: the address is read from a throwaway web view and opened in its own app. */
        override fun onCreateWindow(view: WebView, isDialog: Boolean, isUserGesture: Boolean, result: Message): Boolean {
            if (!isUserGesture) return false
            val temp = WebView(activity)
            temp.webViewClient = object : WebViewClient() {
                private var taken = false
                private fun take(uri: Uri) {
                    if (taken) return
                    taken = true
                    if (Site.isOurs(uri) && uri.path.orEmpty().startsWith("/api/")) bridge.open(uri.toString()) else Links.open(activity, uri)
                    view.post { temp.destroy() }
                }
                override fun shouldOverrideUrlLoading(v: WebView, request: WebResourceRequest): Boolean { take(request.url); return true }
                override fun onPageStarted(v: WebView, url: String?, favicon: Bitmap?) { if (url != null && url != "about:blank") { v.stopLoading(); take(url.toUri()) } }
            }
            (result.obj as WebView.WebViewTransport).webView = temp
            result.sendToTarget()
            return true
        }
    }
}
