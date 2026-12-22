package com.sagartechsolutions.neta

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import org.json.JSONObject

/** Speech to text with the phone's own recogniser (Marathi, Hindi, English). Tells the page the same steps Chrome does. */
class Hearing(private val context: Context, private val tell: (JSONObject) -> Unit) {
    private var recognizer: SpeechRecognizer? = null
    private var key = 0

    private fun say(type: String, more: JSONObject.() -> Unit = {}) = tell(JSONObject().put("key", key).put("type", type).apply(more))
    private fun fail(error: String) { say("error") { put("error", error) }; end() }
    private fun end() { say("end"); release() }
    private fun release() { recognizer?.destroy(); recognizer = null; key = 0 }

    /**
     * The page wants to listen, and Android may first have to ask for the microphone. The page gives up when nothing starts
     * within some seconds, so it hears "start" already while the person is reading that question.
     */
    fun expect(newKey: Int) {
        release()
        key = newKey
        if (context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) say("start")
    }

    fun start(k: Int, lang: String, allowed: Boolean) {
        if (k != key) return // stopped by the person while the question was open
        if (!allowed) { fail("not-allowed"); return }
        if (!available(context)) { fail("service-not-allowed"); return }
        listen(lang, again = true)
    }

    private fun listen(lang: String, again: Boolean) {
        val r = SpeechRecognizer.createSpeechRecognizer(context)
        recognizer = r
        r.setRecognitionListener(object : RecognitionListener {
            private fun mine() = recognizer === r
            private fun words(b: Bundle?) = b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
            override fun onReadyForSpeech(params: Bundle?) { if (mine()) say("start") }
            override fun onBeginningOfSpeech() { if (mine()) say("speech") }
            override fun onPartialResults(partial: Bundle?) { val t = words(partial); if (mine() && t.isNotBlank()) say("result") { put("text", t).put("final", false) } }
            override fun onResults(results: Bundle?) {
                if (!mine()) return
                val t = words(results)
                if (t.isBlank()) { fail("no-speech"); return }
                say("result") { put("text", t).put("final", true) }
                end()
            }
            override fun onError(error: Int) {
                if (!mine()) return
                // The recogniser may still be closing the last sentence: try once more.
                if (error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY && again) { r.destroy(); listen(lang, again = false); return }
                fail(when (error) {
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "not-allowed"
                    SpeechRecognizer.ERROR_AUDIO -> "audio-capture"
                    SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "no-speech"
                    SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED, SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE -> "language-not-supported"
                    SpeechRecognizer.ERROR_CLIENT -> "aborted"
                    else -> "network"
                })
            }
            override fun onRmsChanged(rmsdB: Float) = Unit
            override fun onBufferReceived(buffer: ByteArray?) = Unit
            override fun onEndOfSpeech() = Unit
            override fun onEvent(eventType: Int, params: Bundle?) = Unit
        })
        r.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
            .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
            .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.packageName))
    }

    fun stop(k: Int) { if (k == key) recognizer?.stopListening() ?: end() }
    fun cancel(k: Int = key) { if (k == key) { recognizer?.cancel(); release() } }

    companion object {
        fun available(context: Context) = SpeechRecognizer.isRecognitionAvailable(context)
    }
}
