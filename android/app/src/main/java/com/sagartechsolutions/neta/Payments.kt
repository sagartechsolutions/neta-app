package com.sagartechsolutions.neta

import com.razorpay.Checkout
import com.razorpay.PaymentData
import org.json.JSONObject

/**
 * Razorpay's own Android payment screen. The order comes from our server and the answer goes back to the page, which has the
 * server check it, exactly as with the payment window on the website. If the app is closed in between, the server still hears
 * from Razorpay by itself (webhook).
 */
class Payments(private val activity: MainActivity) {
    private var then: ((JSONObject) -> Unit)? = null

    private fun answer(value: JSONObject) { val t = then; then = null; t?.invoke(value) }

    fun open(options: JSONObject, then: (JSONObject) -> Unit) {
        answer(JSONObject().put("ok", false).put("cancelled", true))
        this.then = then
        try {
            Checkout().apply { setKeyID(options.getString("key")) }.open(activity, JSONObject(options.toString()).apply { remove("key") })
        } catch (e: Exception) {
            answer(JSONObject().put("ok", false).put("message", e.message.orEmpty()))
        }
    }

    fun paid(id: String?, data: PaymentData?) = answer(JSONObject().put("ok", true).put("payment", data?.paymentId ?: id).put("order", data?.orderId).put("signature", data?.signature))

    fun failed(code: Int, message: String?) {
        // The message is often JSON: { "error": { "description": "..." } }
        val text = runCatching { JSONObject(message.orEmpty()).getJSONObject("error").optString("description") }.getOrDefault(message.orEmpty())
        answer(JSONObject().put("ok", false).put("cancelled", code == Checkout.PAYMENT_CANCELED).put("message", if (text == "undefined" || text == "null") "" else text))
    }
}
