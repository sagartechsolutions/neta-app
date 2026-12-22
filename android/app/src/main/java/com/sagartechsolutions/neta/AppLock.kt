package com.sagartechsolutions.neta

import android.os.Build
import android.os.SystemClock
import android.view.WindowManager
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_WEAK
import androidx.biometric.BiometricManager.Authenticators.DEVICE_CREDENTIAL
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity

/** Fingerprint, face or phone lock before the office is shown. Off until the person turns it on in the app's settings. */
class AppLock(private val activity: MainActivity, private val store: Store) {
    private var panels: Panels? = null
    private var leftAt = 0L
    private var outside = false // the person went to a screen the app itself opened (camera, share list, payment)
    private var asking = false
    /** The private vault is on screen. */
    var vault = false
        set(v) { field = v; hide() }
    var closed = false
        private set

    fun attach(panels: Panels) {
        this.panels = panels
        if (store.lock) close()
        hide()
    }

    /** The app opens another app's screen: coming back from it soon does not ask again. */
    fun away() { outside = true }

    fun behind() { leftAt = SystemClock.elapsedRealtime() }

    fun front() {
        hide()
        val gone = if (leftAt == 0L) 0 else SystemClock.elapsedRealtime() - leftAt
        val allowed = if (outside) 10 * 60_000L else 60_000L
        outside = false
        if (store.lock && !closed && leftAt != 0L && gone > allowed) close()
        if (closed) ask()
    }

    private fun close() {
        closed = true
        panels?.locked { ask() }
    }

    private fun ask() {
        if (asking) return
        if (!store.lock || !possible(activity)) { open(); return } // the phone's screen lock was removed
        asking = true
        prompt(activity, W.lockTitle.of(store.lang)) { ok -> asking = false; if (ok) open() }
    }

    private fun open() {
        closed = false
        panels?.unlocked()
    }

    /** What must not be seen in the list of open apps: everything when the lock is on, and always the private vault. */
    private fun hide() {
        val window = activity.window
        if (Build.VERSION.SDK_INT >= 33) activity.setRecentsScreenshotEnabled(!store.lock)
        if (vault || (store.lock && Build.VERSION.SDK_INT < 33)) window.addFlags(WindowManager.LayoutParams.FLAG_SECURE) else window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }

    companion object {
        private const val WAYS = BIOMETRIC_WEAK or DEVICE_CREDENTIAL

        /** The phone has a screen lock or fingerprint set. */
        fun possible(activity: FragmentActivity) = BiometricManager.from(activity).canAuthenticate(WAYS) == BiometricManager.BIOMETRIC_SUCCESS

        fun prompt(activity: FragmentActivity, title: String, then: (Boolean) -> Unit) {
            BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) = then(true)
                override fun onAuthenticationError(code: Int, text: CharSequence) = then(false)
            }).authenticate(BiometricPrompt.PromptInfo.Builder().setTitle(title).setAllowedAuthenticators(WAYS).build())
        }
    }
}
