package com.sagartechsolutions.neta

import android.content.Context
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

/** Reads text aloud with the phone's own voices. */
class Speaking(private val context: Context, private val tell: (JSONObject) -> Unit, private val tellVoices: (JSONArray) -> Unit) {
    private var engine: TextToSpeech? = null
    private var ready = false
    private var known: List<Voice> = emptyList()

    /** Tells the page which voices the phone has; the first time this starts the phone's speech engine. */
    fun voices() {
        if (ready) { tellVoices(list()); return }
        if (engine != null) return
        engine = TextToSpeech(context.applicationContext) { status ->
            val e = engine
            if (status != TextToSpeech.SUCCESS || e == null) return@TextToSpeech
            ready = true
            e.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                private fun say(id: String?, type: String) { id?.toIntOrNull()?.let { tell(JSONObject().put("id", it).put("type", type)) } }
                override fun onStart(id: String?) = say(id, "start")
                override fun onDone(id: String?) = say(id, "end")
                @Deprecated("Older phones call this one") override fun onError(id: String?) = say(id, "error")
                override fun onError(id: String?, errorCode: Int) = say(id, "error")
            })
            tellVoices(list())
        }
    }

    private fun list(): JSONArray {
        val e = engine ?: return JSONArray()
        // Some speech engines fail when asked for their voices; then the page simply shows no "read aloud".
        known = runCatching { e.voices.orEmpty().filter { it.locale.language in LANGUAGES && TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in it.features.orEmpty() } }.getOrDefault(emptyList())
        val main = runCatching { e.defaultVoice?.name }.getOrNull()
        return known.map { JSONObject().put("name", it.name).put("lang", it.locale.toLanguageTag()).put("localService", !it.isNetworkConnectionRequired).put("default", it.name == main) }.json()
    }

    fun say(a: JSONObject) {
        val id = a.getInt("id")
        val e = engine
        if (e == null || !ready) { tell(JSONObject().put("id", id).put("type", "error")); return }
        val voice = known.firstOrNull { it.name == a.optString("voice") }
        if (voice != null) e.voice = voice else e.language = Locale.forLanguageTag(a.optString("lang", "en-IN"))
        e.setSpeechRate(a.optDouble("rate", 1.0).toFloat())
        e.setPitch(a.optDouble("pitch", 1.0).toFloat())
        val params = Bundle().apply { putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, a.optDouble("volume", 1.0).toFloat()) }
        if (e.speak(a.getString("text"), TextToSpeech.QUEUE_ADD, params, id.toString()) != TextToSpeech.SUCCESS) tell(JSONObject().put("id", id).put("type", "error"))
    }

    fun stop() { engine?.stop() }
    fun close() { engine?.shutdown(); engine = null; ready = false }

    private companion object { val LANGUAGES = setOf("mr", "hi", "en") }
}
