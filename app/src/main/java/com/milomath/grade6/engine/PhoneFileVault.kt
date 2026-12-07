package com.milomath.grade6.engine

import android.content.ContentUris
import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import com.milomath.grade6.model.UserProgressSnapshot
import kotlinx.serialization.encodeToString
import java.io.File

/**
 * Worry-Free Triple-Redundant Phone File Vault.
 *
 * Writes every real progress update atomically across 3 independent phone locations:
 * 1. Internal atomic JSON file: `filesDir/milomath_vault/milomath_progress.json` (+ `.bak`)
 * 2. External app vault file: `getExternalFilesDir("vault")/milomath_progress.json` (+ `.bak`)
 * 3. Shared Phone `Documents/MiloMath/milomath_progress_vault.json` via Android `MediaStore.Files`
 *    (survives even full app uninstall / reinstall!).
 */
object PhoneFileVault {

    const val VAULT_PATH_LABEL = "Documents/MiloMath/milomath_progress_vault.json"
    private const val INTERNAL_DIR_NAME = "milomath_vault"
    private const val FILE_NAME = "milomath_progress.json"
    private const val MEDIASTORE_DISPLAY_NAME = "milomath_progress_vault.json"

    fun progressScore(snapshot: UserProgressSnapshot): Long =
        snapshot.completedLessonStars.size * 10_000L +
            snapshot.testedOutUnits.size * 50_000L +
            snapshot.totalXp.toLong() +
            snapshot.longestStreak * 500L

    fun selectHighestWaterMark(candidates: List<UserProgressSnapshot>): UserProgressSnapshot =
        candidates.maxWithOrNull(
            compareBy<UserProgressSnapshot> { progressScore(it) }
                .thenBy { it.saveRevision }
                .thenBy { it.lastSavedEpochMillis }
                .thenBy { it.gems }
        ) ?: UserProgressSnapshot()

    fun writeAllMirrors(context: Context, snapshot: UserProgressSnapshot) {
        val encoded = runCatching {
            ProgressStore.jsonCodec.encodeToString(snapshot)
        }.getOrNull() ?: return

        // 1. Internal app filesDir vault
        runCatching {
            val internalDir = File(context.filesDir, INTERNAL_DIR_NAME)
            writeAtomicFileWithBackup(File(internalDir, FILE_NAME), encoded)
        }

        // 2. External app files vault (`/sdcard/Android/data/com.milomath.grade6/files/vault/milomath_progress.json`)
        runCatching {
            val extDir = context.getExternalFilesDir("vault")
            if (extDir != null) {
                writeAtomicFileWithBackup(File(extDir, FILE_NAME), encoded)
            }
        }

        // 3. Shared Phone `Documents/MiloMath/milomath_progress_vault.json` via MediaStore.Files
        runCatching {
            writeMediaStoreDocumentsVault(context, encoded)
        }
    }

    fun readAllMirrors(context: Context): List<UserProgressSnapshot> {
        val results = mutableListOf<UserProgressSnapshot>()

        // 1. Internal vault + .bak
        runCatching {
            val internalPrimary = File(File(context.filesDir, INTERNAL_DIR_NAME), FILE_NAME)
            readAtomicFileOrBackup(internalPrimary)?.let { results += it }
        }

        // 2. External app vault + .bak
        runCatching {
            val extDir = context.getExternalFilesDir("vault")
            if (extDir != null) {
                readAtomicFileOrBackup(File(extDir, FILE_NAME))?.let { results += it }
            }
        }

        // 3. Shared Documents/MiloMath MediaStore vault
        runCatching {
            results += readMediaStoreDocumentsVault(context)
        }

        return results
    }

    internal fun writeAtomicFileWithBackup(targetFile: File, jsonContent: String) {
        val parent = targetFile.parentFile
        if (parent != null && !parent.exists()) {
            parent.mkdirs()
        }
        val backupFile = File(targetFile.absolutePath + ".bak")
        val tempFile = File(targetFile.absolutePath + ".tmp")

        if (targetFile.exists() && targetFile.length() > 2L) {
            runCatching { targetFile.copyTo(backupFile, overwrite = true) }
        }

        tempFile.writeText(jsonContent, Charsets.UTF_8)
        if (!tempFile.renameTo(targetFile)) {
            targetFile.writeText(jsonContent, Charsets.UTF_8)
            runCatching { tempFile.delete() }
        }
    }

    internal fun readAtomicFileOrBackup(targetFile: File): UserProgressSnapshot? {
        val candidates = listOf(
            targetFile,
            File(targetFile.absolutePath + ".bak")
        )
        val parsed = candidates.mapNotNull { file ->
            if (!file.exists() || !file.isFile) return@mapNotNull null
            runCatching {
                val raw = file.readText(Charsets.UTF_8)
                if (raw.isBlank()) null
                else ProgressStore.jsonCodec.decodeFromString<UserProgressSnapshot>(raw)
            }.getOrNull()
        }
        return if (parsed.isEmpty()) null else selectHighestWaterMark(parsed)
    }

    private fun writeMediaStoreDocumentsVault(context: Context, jsonContent: String) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            val docsDir = File(
                Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS),
                "MiloMath"
            )
            writeAtomicFileWithBackup(File(docsDir, MEDIASTORE_DISPLAY_NAME), jsonContent)
            return
        }

        val resolver = context.contentResolver
        val collection: Uri = MediaStore.Files.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        val relPathNoSlash = "${Environment.DIRECTORY_DOCUMENTS}/MiloMath"
        val relPathSlash = "$relPathNoSlash/"

        var existingUri: Uri? = null
        resolver.query(
            collection,
            arrayOf(MediaStore.MediaColumns._ID),
            "${MediaStore.MediaColumns.DISPLAY_NAME} = ? AND (${MediaStore.MediaColumns.RELATIVE_PATH} = ? OR ${MediaStore.MediaColumns.RELATIVE_PATH} = ?)",
            arrayOf(MEDIASTORE_DISPLAY_NAME, relPathSlash, relPathNoSlash),
            "${MediaStore.MediaColumns.DATE_MODIFIED} DESC"
        )?.use { cursor ->
            if (cursor.moveToFirst()) {
                val id = cursor.getLong(0)
                existingUri = ContentUris.withAppendedId(collection, id)
            }
        }

        val bytes = jsonContent.toByteArray(Charsets.UTF_8)
        val targetUri = existingUri
        if (targetUri != null) {
            val wroteExisting = runCatching {
                resolver.openOutputStream(targetUri, "wt")?.use { out ->
                    out.write(bytes)
                    out.flush()
                } != null
            }.getOrDefault(false)
            if (wroteExisting) return
        }

        val values = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, MEDIASTORE_DISPLAY_NAME)
            put(MediaStore.MediaColumns.MIME_TYPE, "application/json")
            put(MediaStore.MediaColumns.RELATIVE_PATH, relPathSlash)
        }
        val insertedUri = resolver.insert(collection, values) ?: return
        resolver.openOutputStream(insertedUri, "wt")?.use { out ->
            out.write(bytes)
            out.flush()
        }
    }

    private fun readMediaStoreDocumentsVault(context: Context): List<UserProgressSnapshot> {
        val found = mutableListOf<UserProgressSnapshot>()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val resolver = context.contentResolver
            val collection = MediaStore.Files.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
            resolver.query(
                collection,
                arrayOf(MediaStore.MediaColumns._ID),
                "${MediaStore.MediaColumns.DISPLAY_NAME} LIKE ?",
                arrayOf("milomath_progress_vault%"),
                "${MediaStore.MediaColumns.DATE_MODIFIED} DESC"
            )?.use { cursor ->
                while (cursor.moveToNext()) {
                    val id = cursor.getLong(0)
                    val uri = ContentUris.withAppendedId(collection, id)
                    runCatching {
                        resolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use { reader ->
                            val raw = reader.readText()
                            if (raw.isNotBlank()) {
                                found += ProgressStore.jsonCodec.decodeFromString<UserProgressSnapshot>(raw)
                            }
                        }
                    }
                }
            }
        }

        // Also check direct public Documents path if readable
        runCatching {
            val directFile = File(
                Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOCUMENTS),
                "MiloMath/$MEDIASTORE_DISPLAY_NAME"
            )
            if (directFile.exists() && directFile.canRead()) {
                val raw = directFile.readText(Charsets.UTF_8)
                if (raw.isNotBlank()) {
                    found += ProgressStore.jsonCodec.decodeFromString<UserProgressSnapshot>(raw)
                }
            }
        }

        return found
    }
}
