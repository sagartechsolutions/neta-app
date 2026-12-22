package com.sagartechsolutions.neta

import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject

/** The Play Store edition sells nothing and has no payment code or payment permissions in it (see src/direct for the other one). */
abstract class PaymentScreen : AppCompatActivity() {
    protected fun openPayment(@Suppress("UNUSED_PARAMETER") options: JSONObject, then: (JSONObject) -> Unit) = then(JSONObject().put("ok", false).put("cancelled", true))
}
