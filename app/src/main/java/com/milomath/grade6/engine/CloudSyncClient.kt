package com.milomath.grade6.engine

import com.milomath.grade6.BuildConfig
import com.milomath.grade6.model.BotRival
import com.milomath.grade6.model.UserProgressSnapshot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.BufferedReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

data class CloudUserProfile(
    val id: Int,
    val username: String,
    val displayName: String,
    val gradeLevel: String,
    val schoolId: String,
    val activeCourseId: String,
    val dailyGoalMinutes: Int
)

data class CloudAuthResult(
    val token: String,
    val user: CloudUserProfile,
    val progress: UserProgressSnapshot
)

object CloudSyncClient {

    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    fun isConfigured(): Boolean = BuildConfig.MILO_API_URL.isNotBlank()

    private fun baseUrl(): String = BuildConfig.MILO_API_URL.trimEnd('/')

    suspend fun register(
        username: String,
        password: String,
        displayName: String,
        gradeLevel: String,
        schoolId: String,
        activeCourseId: String,
        dailyGoalMinutes: Int,
        seedProgress: UserProgressSnapshot
    ): Result<CloudAuthResult> = withContext(Dispatchers.IO) {
        runCatching {
            val compactSnap = seedProgress.copy(savedDrawings = emptyList(), authToken = null)
            val snapObj = json.parseToJsonElement(json.encodeToString(compactSnap)).jsonObject
            val body = """
                {
                  "username": ${jsonString(username)},
                  "password": ${jsonString(password)},
                  "displayName": ${jsonString(displayName)},
                  "gradeLevel": ${jsonString(gradeLevel)},
                  "schoolId": ${jsonString(schoolId)},
                  "activeCourseId": ${jsonString(activeCourseId)},
                  "dailyGoalMinutes": $dailyGoalMinutes,
                  "initialProgress": $snapObj
                }
            """.trimIndent()
            val raw = requestJson("POST", "/api/auth/register", body, token = null)
            parseAuthResult(raw, seedProgress)
        }
    }

    suspend fun login(
        username: String,
        password: String,
        fallbackSnapshot: UserProgressSnapshot
    ): Result<CloudAuthResult> = withContext(Dispatchers.IO) {
        runCatching {
            val body = """{"username":${jsonString(username)},"password":${jsonString(password)}}"""
            val raw = requestJson("POST", "/api/auth/login", body, token = null)
            parseAuthResult(raw, fallbackSnapshot)
        }
    }

    suspend fun fetchMe(
        token: String,
        fallbackSnapshot: UserProgressSnapshot
    ): Result<CloudAuthResult> = withContext(Dispatchers.IO) {
        runCatching {
            val raw = requestJson("GET", "/api/auth/me", body = null, token = token)
            val root = json.parseToJsonElement(raw).jsonObject
            val userObj = root["user"]?.jsonObject ?: error("Missing user")
            val user = parseUser(userObj)
            val progEl = root["progress"]
            val parsedProg = if (progEl != null) {
                runCatching { json.decodeFromString<UserProgressSnapshot>(progEl.toString()) }
                    .getOrDefault(fallbackSnapshot)
            } else {
                fallbackSnapshot
            }
            CloudAuthResult(
                token = token,
                user = user,
                progress = mergeUserMeta(parsedProg, user, token, fallbackSnapshot.savedDrawings)
            )
        }
    }

    suspend fun pushProgress(
        token: String,
        snapshot: UserProgressSnapshot
    ): Result<UserProgressSnapshot> = withContext(Dispatchers.IO) {
        runCatching {
            val compactSnap = snapshot.copy(savedDrawings = emptyList(), authToken = null)
            val snapJson = json.encodeToString(compactSnap)
            val body = """
                {
                  "progress": $snapJson,
                  "profile": {
                    "displayName": ${jsonString(snapshot.displayName)},
                    "gradeLevel": ${jsonString(snapshot.gradeLevelLabel)},
                    "schoolId": ${jsonString(snapshot.selectedSchoolId)},
                    "activeCourseId": ${jsonString(snapshot.activeCourseId)},
                    "dailyGoalMinutes": ${snapshot.dailyGoalMinutes}
                  }
                }
            """.trimIndent()
            val raw = requestJson("PUT", "/api/progress", body, token = token)
            val root = json.parseToJsonElement(raw).jsonObject
            val userObj = root["user"]?.jsonObject
            val user = userObj?.let(::parseUser)
            val progEl = root["progress"]
            val decoded = if (progEl != null) {
                runCatching { json.decodeFromString<UserProgressSnapshot>(progEl.toString()) }
                    .getOrDefault(snapshot)
            } else {
                snapshot
            }
            if (user != null) {
                mergeUserMeta(decoded, user, token, snapshot.savedDrawings)
            } else {
                decoded.copy(authToken = token, savedDrawings = snapshot.savedDrawings)
            }
        }
    }

    suspend fun fetchLeaderboard(token: String): Result<List<BotRival>> = withContext(Dispatchers.IO) {
        runCatching {
            val raw = requestJson("GET", "/api/leaderboard", body = null, token = token)
            val root = json.parseToJsonElement(raw).jsonObject
            val arr = root["entries"] as? JsonArray ?: return@runCatching emptyList()
            arr.mapNotNull { el ->
                val obj = el as? JsonObject ?: return@mapNotNull null
                val charId = obj["equippedCharacterId"]?.jsonPrimitive?.content ?: "milo_classic"
                val emoji = when (charId) {
                    "milo_astronaut" -> "🚀"
                    "milo_snow_pro" -> "⛷️"
                    "milo_cyber" -> "⚡"
                    "milo_wizard" -> "✨"
                    "milo_golden" -> "👑"
                    else -> "🦊"
                }
                val isOnline = obj["isOnline"]?.jsonPrimitive?.booleanOrNull == true
                val basePers = obj["personality"]?.jsonPrimitive?.content ?: ""
                BotRival(
                    id = obj["id"]?.jsonPrimitive?.content ?: return@mapNotNull null,
                    name = obj["name"]?.jsonPrimitive?.content ?: "Scholar",
                    avatarEmoji = emoji,
                    weeklyXp = obj["weeklyXp"]?.jsonPrimitive?.intOrNull ?: 0,
                    isUser = obj["isUser"]?.jsonPrimitive?.booleanOrNull ?: false,
                    personality = if (isOnline) "LIVE • $basePers" else basePers
                )
            }
        }
    }

    private fun parseAuthResult(raw: String, fallback: UserProgressSnapshot): CloudAuthResult {
        val root = json.parseToJsonElement(raw).jsonObject
        val token = root["token"]?.jsonPrimitive?.content ?: error("Missing token")
        val user = parseUser(root["user"]?.jsonObject ?: error("Missing user"))
        val progEl = root["progress"]
        val parsedProg = if (progEl != null) {
            runCatching { json.decodeFromString<UserProgressSnapshot>(progEl.toString()) }
                .getOrDefault(fallback)
        } else {
            fallback
        }
        return CloudAuthResult(
            token = token,
            user = user,
            progress = mergeUserMeta(parsedProg, user, token, fallback.savedDrawings)
        )
    }

    private fun parseUser(obj: JsonObject): CloudUserProfile = CloudUserProfile(
        id = obj["id"]?.jsonPrimitive?.intOrNull ?: 0,
        username = obj["username"]?.jsonPrimitive?.content ?: "",
        displayName = obj["displayName"]?.jsonPrimitive?.content ?: "Milo Scholar",
        gradeLevel = obj["gradeLevel"]?.jsonPrimitive?.content ?: "7th Grade",
        schoolId = obj["schoolId"]?.jsonPrimitive?.content ?: "ecms",
        activeCourseId = obj["activeCourseId"]?.jsonPrimitive?.content ?: "math_7_8",
        dailyGoalMinutes = obj["dailyGoalMinutes"]?.jsonPrimitive?.intOrNull ?: 10
    )

    private fun mergeUserMeta(
        prog: UserProgressSnapshot,
        user: CloudUserProfile,
        token: String,
        localDrawings: List<com.milomath.grade6.model.SavedDrawingItem>
    ): UserProgressSnapshot = prog.copy(
        accountUsername = user.username,
        displayName = user.displayName,
        gradeLevelLabel = user.gradeLevel,
        selectedSchoolId = user.schoolId,
        activeCourseId = user.activeCourseId,
        dailyGoalMinutes = user.dailyGoalMinutes,
        hasCompletedOnboarding = true,
        authToken = token,
        savedDrawings = localDrawings.ifEmpty { prog.savedDrawings }
    )

    private fun requestJson(
        method: String,
        path: String,
        body: String?,
        token: String?
    ): String {
        val base = baseUrl()
        if (base.isBlank()) error("Cloud URL not configured")
        val conn = (URL("$base$path").openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 8000
            readTimeout = 8000
            setRequestProperty("Content-Type", "application/json")
            if (!token.isNullOrBlank()) {
                setRequestProperty("Authorization", "Bearer $token")
            }
            if (body != null) {
                doOutput = true
            }
        }
        if (body != null) {
            OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { it.write(body) }
        }
        val code = conn.responseCode
        val stream = if (code in 200..299) conn.inputStream else conn.errorStream
        val text = stream?.bufferedReader(Charsets.UTF_8)?.use(BufferedReader::readText).orEmpty()
        if (code !in 200..299) {
            val errMsg = runCatching {
                json.parseToJsonElement(text).jsonObject["error"]?.jsonPrimitive?.content
            }.getOrNull()
            error(errMsg ?: "Server error ($code)")
        }
        return text
    }

    private fun jsonString(value: String): String =
        json.encodeToString(value)
}
