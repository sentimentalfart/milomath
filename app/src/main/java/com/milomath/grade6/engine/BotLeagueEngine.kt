package com.milomath.grade6.engine

import com.milomath.grade6.model.BotRival
import kotlin.math.roundToInt

/**
 * Offline Weekly Bot League Engine.
 *
 * Generates 14 friendly Grade 6 math rivals whose weekly XP grows deterministically across the
 * ISO week (day-of-week + hour-of-day + tier + weekly seed) with zero network or servers.
 */
object BotLeagueEngine {

    val LEAGUE_NAMES: List<String> = listOf(
        "Bronze League",
        "Silver League",
        "Gold League",
        "Emerald League",
        "Diamond League"
    )

    const val PROMOTION_ZONE_SIZE: Int = 5

    private data class BotArchetype(
        val id: String,
        val name: String,
        val avatarEmoji: String,
        val paceFactor: Float,
        val personality: String
    )

    private val BOT_ROSTER: List<BotArchetype> = listOf(
        BotArchetype("bot_maya", "Maya M.", "🦉", 1.28f, "Ratio & Rate Whiz"),
        BotArchetype("bot_leo", "Leo K.", "🐯", 1.18f, "Algebra Tile Pro"),
        BotArchetype("bot_zoe", "Zoe R.", "🐬", 1.10f, "Coordinate Explorer"),
        BotArchetype("bot_caleb", "Caleb T.", "🦅", 1.02f, "Steady Daily Streaker"),
        BotArchetype("bot_priya", "Priya S.", "🦋", 0.96f, "Fraction Bar Ninja"),
        BotArchetype("bot_owen", "Owen B.", "🐻", 0.90f, "Geometry Builder"),
        BotArchetype("bot_nia", "Nia W.", "🦄", 0.84f, "Data & Box Plot Ace"),
        BotArchetype("bot_sam", "Sam H.", "🐢", 0.78f, "Careful Step Solver"),
        BotArchetype("bot_elena", "Elena G.", "🦩", 0.72f, "Number Line Master"),
        BotArchetype("bot_miles", "Miles D.", "🐺", 0.66f, "Evening Streak Saver"),
        BotArchetype("bot_chloe", "Chloe P.", "🐝", 0.60f, "Percent Puzzle Fan"),
        BotArchetype("bot_jordan", "Jordan V.", "🦖", 0.54f, "Weekend Sprinter"),
        BotArchetype("bot_ruby", "Ruby L.", "🐰", 0.48f, "Warm-Up Champion"),
        BotArchetype("bot_noah", "Noah C.", "🐼", 0.42f, "Chill Math Explorer")
    )

    fun leagueNameForTier(leagueTierIndex: Int): String =
        LEAGUE_NAMES[leagueTierIndex.coerceIn(0, LEAGUE_NAMES.lastIndex)]

    fun buildLeaderboard(
        userWeeklyXp: Int,
        leagueTierIndex: Int,
        weeklyEpochWeek: Long,
        dayOfWeekIndex: Int,
        hourOfDay: Int
    ): List<BotRival> {
        val clampedTier = leagueTierIndex.coerceIn(0, LEAGUE_NAMES.lastIndex)
        val clampedDay = dayOfWeekIndex.coerceIn(0, 6)
        val clampedHour = hourOfDay.coerceIn(0, 23)

        // Smooth progression from Monday 00:00 (~6% of weekly pace) to Sunday 23:00 (100%).
        val elapsedHours = clampedDay * 24 + clampedHour
        val weekFraction = ((elapsedHours + 10).toFloat() / 177f).coerceIn(0.06f, 1.0f)

        // Full-week baseline XP scales moderately per league tier so 10-15m/day stays competitive.
        val tierWeeklyBase = 190f + clampedTier * 65f

        val bots = BOT_ROSTER.mapIndexed { index, bot ->
            val seedHash = mixSeed(weeklyEpochWeek, index, clampedTier)
            // Deterministic +/-14% weekly variance so different bots surge each week.
            val weeklyVariance = 0.86f + ((seedHash and 0xFFL).toFloat() / 255f) * 0.28f
            val rawXp = (tierWeeklyBase * bot.paceFactor * weeklyVariance * weekFraction)
                .roundToInt()
                .coerceAtLeast(5)
            // Round to nearest 5 XP for realistic lesson/question XP increments.
            val roundedXp = ((rawXp + 2) / 5) * 5
            BotRival(
                id = bot.id,
                name = bot.name,
                avatarEmoji = bot.avatarEmoji,
                weeklyXp = roundedXp,
                isUser = false,
                personality = bot.personality
            )
        }

        val userEntry = BotRival(
            id = "user_milo",
            name = "You",
            avatarEmoji = "🦊",
            weeklyXp = userWeeklyXp.coerceAtLeast(0),
            isUser = true,
            personality = leagueNameForTier(clampedTier)
        )

        return (bots + userEntry).sortedWith(
            compareByDescending<BotRival> { it.weeklyXp }
                .thenByDescending { it.isUser }
                .thenBy { it.name }
        )
    }

    fun isUserInPromotionZone(
        leaderboard: List<BotRival>,
        topN: Int = PROMOTION_ZONE_SIZE
    ): Boolean {
        val userIndex = leaderboard.indexOfFirst { it.isUser }
        return userIndex in 0 until topN
    }

    private fun mixSeed(week: Long, botIndex: Int, tier: Int): Long {
        var x = week * 6364136223846793005L + (botIndex + 1L) * 1442695040888963407L + tier * 2654435761L
        x = x xor (x ushr 33)
        x *= -49064778989728563L
        x = x xor (x ushr 33)
        return x
    }
}
