package com.sagartechsolutions.neta

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.MediaStore
import android.webkit.MimeTypeMap
import android.webkit.WebChromeClient.FileChooserParams
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts.PickMultipleVisualMedia
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia
import androidx.core.content.FileProvider
import java.io.File

/** Where the phone looks for the file the page asks for: the camera, the photos, or all files. */
class FilePick(val intent: Intent, val result: (Intent?) -> Array<Uri>?) {
    companion object {
        fun of(activity: Activity, params: FileChooserParams): FilePick {
            val kinds = params.acceptTypes.flatMap { it.split(',') }.map { it.trim().lowercase() }.filter { it.isNotEmpty() }
            val photos = kinds.isNotEmpty() && kinds.all { it.startsWith("image/") }
            val many = params.mode == FileChooserParams.MODE_OPEN_MULTIPLE
            return when {
                photos && params.isCaptureEnabled -> camera(activity)
                photos -> gallery(activity, many)
                else -> files(kinds, many)
            }
        }

        private fun camera(activity: Activity): FilePick {
            val dir = File(activity.cacheDir, "camera").apply { mkdirs() }
            val old = System.currentTimeMillis() - 24 * 3600_000L
            dir.listFiles()?.filter { it.lastModified() < old }?.forEach { it.delete() }
            val photo = File(dir, "photo-${System.currentTimeMillis()}.jpg")
            val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.files", photo)
            val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, uri)
                .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
            intent.clipData = android.content.ClipData.newRawUri(null, uri)
            return FilePick(intent) { if (photo.length() > 0) arrayOf(uri) else null }
        }

        private fun gallery(activity: Activity, many: Boolean): FilePick {
            val ask = PickVisualMediaRequest(PickVisualMedia.ImageOnly)
            if (many) {
                val pick = PickMultipleVisualMedia(30)
                return FilePick(pick.createIntent(activity, ask)) { data -> pick.parseResult(Activity.RESULT_OK, data).toTypedArray().takeIf { it.isNotEmpty() } }
            }
            val pick = PickVisualMedia()
            return FilePick(pick.createIntent(activity, ask)) { data -> pick.parseResult(Activity.RESULT_OK, data)?.let { arrayOf(it) } }
        }

        private fun files(kinds: List<String>, many: Boolean): FilePick {
            // Phones name Excel's CSV files in many ways, so for those every file can be chosen.
            val csv = kinds.any { "csv" in it }
            val types = kinds.mapNotNull { if (it.startsWith(".")) MimeTypeMap.getSingleton().getMimeTypeFromExtension(it.drop(1)) else it }.distinct()
            val intent = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, many)
            if (!csv && types.isNotEmpty()) intent.putExtra(Intent.EXTRA_MIME_TYPES, types.toTypedArray())
            return FilePick(intent) { data ->
                val clip = data?.clipData
                when {
                    clip != null && clip.itemCount > 0 -> Array(clip.itemCount) { clip.getItemAt(it).uri }
                    else -> data?.data?.let { arrayOf(it) }
                }
            }
        }
    }
}
