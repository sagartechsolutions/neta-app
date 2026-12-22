package com.sagartechsolutions.neta

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import androidx.core.content.IntentCompat
import org.json.JSONObject
import java.io.File
import java.io.RandomAccessFile

/** Photos and PDFs shared into the app from WhatsApp, the gallery or a file manager. Copied at once: the sender's permission is short. */
class SharedFiles private constructor(private val files: List<Entry>, val tooBig: Boolean) {
    private class Entry(val token: String, val file: File, val name: String, val type: String)

    val allPhotos = files.isNotEmpty() && files.all { it.type.startsWith("image/") }

    /** What the page is told: the register takes one file, the scan screen takes many. */
    fun offer(to: String): JSONObject = JSONObject().put("to", to).put("files", (if (to == "scan") files else files.take(1)).map {
        JSONObject().put("token", it.token).put("name", it.name).put("type", it.type).put("size", it.file.length())
    }.json())

    fun read(token: String, at: Int, length: Int): ByteArray = RandomAccessFile(files.first { it.token == token }.file, "r").use { f ->
        f.seek(at.toLong())
        ByteArray(minOf(length.toLong(), f.length() - at).toInt()).also { f.readFully(it) }
    }

    companion object {
        private const val LIMIT = 25L * 1024 * 1024
        private const val MOST = 30

        fun from(context: Context, intent: Intent): SharedFiles? {
            val uris = if (intent.action == Intent.ACTION_SEND_MULTIPLE) IntentCompat.getParcelableArrayListExtra(intent, Intent.EXTRA_STREAM, Uri::class.java).orEmpty()
            else listOfNotNull(IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri::class.java))
            val dir = File(context.cacheDir, "shared")
            dir.deleteRecursively()
            dir.mkdirs()
            var big = false
            val files = uris.filter { it.scheme == "content" }.take(MOST).mapIndexedNotNull { i, uri ->
                val type = context.contentResolver.getType(uri) ?: intent.type.orEmpty()
                if (!type.startsWith("image/") && type != "application/pdf") return@mapIndexedNotNull null
                val to = File(dir, "$i")
                val whole = runCatching { copy(context, uri, to) }.getOrElse { return@mapIndexedNotNull null }
                if (!whole) { big = true; return@mapIndexedNotNull null }
                Entry("$i", to, name(context, uri) ?: if (type == "application/pdf") "document.pdf" else "photo.${type.substringAfter('/')}", type)
            }
            return if (files.isEmpty() && !big) null else SharedFiles(files, big && files.isEmpty())
        }

        /** False when the file is larger than the app takes. */
        private fun copy(context: Context, uri: Uri, to: File): Boolean {
            val input = context.contentResolver.openInputStream(uri) ?: throw java.io.IOException("Cannot read")
            input.use { from ->
                to.outputStream().use { out ->
                    val buffer = ByteArray(64 * 1024)
                    var total = 0L
                    while (true) {
                        val n = from.read(buffer)
                        if (n < 0) return true
                        total += n
                        if (total > LIMIT) return false
                        out.write(buffer, 0, n)
                    }
                }
            }
        }

        private fun name(context: Context, uri: Uri): String? = runCatching {
            context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null }
        }.getOrNull()?.takeIf { it.isNotBlank() }
    }
}
