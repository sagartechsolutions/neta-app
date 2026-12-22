package com.sagartechsolutions.neta

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.ClipData
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.IntentSender
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.webkit.MimeTypeMap
import androidx.annotation.RequiresApi
import androidx.core.content.FileProvider
import java.io.File
import java.io.FileOutputStream
import java.io.IOException

/** Files the page hands over, kept in the app's own temporary folder until they are saved, opened or shared. */
class Outbox(private val context: Context) {
    class Item(val file: File, val name: String, val type: String)

    private val folder = File(context.cacheDir, "out")
    private val items = HashMap<String, Item>()
    private var next = 0

    init {
        // Files of earlier days; the apps they were shared with have read them by now.
        val old = System.currentTimeMillis() - 24 * 3600_000L
        folder.listFiles()?.filter { it.lastModified() < old }?.forEach { it.deleteRecursively() }
    }

    fun begin(name: String, type: String): String {
        val token = "${System.currentTimeMillis()}-${next++}"
        val clean = name.replace(Regex("[\\\\/:*?\"<>|\\p{Cntrl}]+"), " ").trim().trimStart('.').takeLast(120).ifEmpty { "file" }
        val mime = type.substringBefore(';').trim()
        val known = MimeTypeMap.getSingleton()
        val full = if ('.' in clean || mime.isEmpty()) clean else known.getExtensionFromMimeType(mime)?.let { "$clean.$it" } ?: clean
        val kind = mime.ifEmpty { known.getMimeTypeFromExtension(full.substringAfterLast('.', "").lowercase()) ?: "application/octet-stream" }
        val dir = File(folder, token).apply { mkdirs() }
        items[token] = Item(File(dir, full).apply { createNewFile() }, full, kind)
        return token
    }

    fun add(token: String, bytes: ByteArray) = FileOutputStream(items.getValue(token).file, true).use { it.write(bytes) }

    fun take(token: String): Item = items.remove(token) ?: throw IOException("No such file")

    /** An address other apps may read while they have it open. */
    fun address(item: Item): Uri = FileProvider.getUriForFile(context, "${context.packageName}.files", item.file)

    fun saveToDownloads(item: Item): Uri = if (Build.VERSION.SDK_INT >= 29) saveInStore(item) else saveInFolder(item)

    @RequiresApi(29)
    private fun saveInStore(item: Item): Uri {
        val resolver = context.contentResolver
        val values = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, item.name)
            put(MediaStore.Downloads.MIME_TYPE, item.type)
            put(MediaStore.Downloads.IS_PENDING, 1)
        }
        val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: throw IOException("No Downloads folder")
        try {
            (resolver.openOutputStream(uri) ?: throw IOException("Cannot write")).use { out -> item.file.inputStream().use { it.copyTo(out) } }
        } catch (e: IOException) {
            resolver.delete(uri, null, null)
            throw e
        }
        resolver.update(uri, ContentValues().apply { put(MediaStore.Downloads.IS_PENDING, 0) }, null, null)
        return uri
    }

    @Suppress("DEPRECATION")
    private fun saveInFolder(item: Item): Uri {
        val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS).apply { mkdirs() }
        val stem = item.name.substringBeforeLast('.')
        val ending = item.name.substring(stem.length)
        val to = generateSequence(0) { it + 1 }.map { File(dir, if (it == 0) item.name else "$stem ($it)$ending") }.first { !it.exists() }
        item.file.copyTo(to)
        MediaScannerConnection.scanFile(context, arrayOf(to.path), arrayOf(item.type), null)
        return address(item)
    }

    companion object {
        /** WhatsApp or WhatsApp Business, whichever is on this phone. */
        fun whatsapp(context: Context): String? = listOf("com.whatsapp", "com.whatsapp.w4b").firstOrNull {
            Intent(Intent.ACTION_SEND).setType("application/pdf").setPackage(it).resolveActivity(context.packageManager) != null
        }

        fun sendIntent(uris: List<Uri>, types: List<String>, text: String, title: String): Intent {
            val type = when {
                types.isEmpty() -> "text/plain"
                types.distinct().size == 1 -> types[0]
                types.map { it.substringBefore('/') }.distinct().size == 1 -> types[0].substringBefore('/') + "/*"
                else -> "*/*"
            }
            val send = Intent(if (uris.size > 1) Intent.ACTION_SEND_MULTIPLE else Intent.ACTION_SEND).setType(type)
            if (text.isNotEmpty()) send.putExtra(Intent.EXTRA_TEXT, text)
            if (title.isNotEmpty()) send.putExtra(Intent.EXTRA_SUBJECT, title).putExtra(Intent.EXTRA_TITLE, title)
            if (uris.size > 1) send.putParcelableArrayListExtra(Intent.EXTRA_STREAM, ArrayList(uris)) else uris.firstOrNull()?.let { send.putExtra(Intent.EXTRA_STREAM, it) }
            if (uris.isNotEmpty()) {
                send.clipData = ClipData.newRawUri(null, uris[0]).apply { for (u in uris.drop(1)) addItem(ClipData.Item(u)) }
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            return send
        }
    }
}

/** Android tells which app was picked in the share list; nothing told means the list was closed. */
class ShareChoice : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) { chosen = true }

    companion object {
        @Volatile var chosen = false
        fun sender(context: Context): IntentSender = PendingIntent.getBroadcast(
            context, 1, Intent(context, ShareChoice::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0,
        ).intentSender
    }
}
