package com.milomath.grade6.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.TrendingUp
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.LocalFireDepartment
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.MilitaryTech
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.RocketLaunch
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Whatshot
import androidx.compose.material.icons.rounded.WorkspacePremium
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.milomath.grade6.model.BadgeSpec
import com.milomath.grade6.model.BotRival
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.theme.MiloTheme
import java.time.LocalDate

/**
 * Offline Weekly Bot League, Streak & Freeze Shield Calendar (max 2), and Badges Grid.
 */
@Composable
fun LeaderboardScreen(
    uiState: MiloUiState,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val progress = uiState.progress

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Gradient League Header
        item(key = "league_header") {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF1D4ED8), Color(0xFF2563EB))
                        )
                    )
                    .padding(horizontal = 20.dp, vertical = 20.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Rounded.EmojiEvents,
                        contentDescription = null,
                        tint = Color(0xFFFDE047),
                        modifier = Modifier.size(34.dp)
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = uiState.leagueName,
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "100% Private Offline Rivals • Top 5 Promote Weekly",
                        style = MaterialTheme.typography.bodySmall,
                        color = Color.White.copy(alpha = 0.90f)
                    )
                }
            }
        }

        // 2. Streak & Freeze Shield Calendar Card (Max 2 Shields!)
        item(key = "streak_calendar_card") {
            StreakAndFreezeCard(
                currentStreak = progress.currentStreak,
                longestStreak = progress.longestStreak,
                streakFreezes = progress.streakFreezes.coerceIn(0, 2),
                todayCompletedMinutes = progress.todayCompletedMinutes,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
        }

        // 3. Standings Section Title
        item(key = "standings_title") {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 2.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "WEEKLY STANDINGS (${uiState.leaderboard.size} RIVALS)",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.textSecondary
                )
                Text(
                    text = "Your Weekly XP: ${progress.weeklyXp}",
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText
                )
            }
        }

        // 4. Bot League Rivals + Top-5 Promotion Zone Banner
        item(key = "standings_list") {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                uiState.leaderboard.forEachIndexed { idx, rival ->
                    val rank = idx + 1
                    RivalStandingRow(
                        rank = rank,
                        rival = rival,
                        userStreak = progress.currentStreak
                    )
                    if (rank == 5 && progress.leagueTierIndex < 4) {
                        val nextLeague = when (progress.leagueTierIndex) {
                            0 -> "SILVER LEAGUE"
                            1 -> "GOLD LEAGUE"
                            2 -> "EMERALD LEAGUE"
                            else -> "DIAMOND LEAGUE"
                        }
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 2.dp),
                            shape = CircleShape,
                            color = palette.emeraldSoft
                        ) {
                            Text(
                                text = "▲ TOP 5 ADVANCE TO $nextLeague ▲",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.emeraldText,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.padding(vertical = 6.dp, horizontal = 12.dp)
                            )
                        }
                    }
                }
            }
        }

        // 5. Badges & Cobb County Mastery Achievements Grid
        item(key = "badges_section") {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 6.dp)
            ) {
                val unlockedCount = uiState.badges.count { it.unlocked }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "BADGES & ACHIEVEMENTS",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textSecondary
                    )
                    Text(
                        text = "$unlockedCount / ${uiState.badges.size} Unlocked",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.emeraldText
                    )
                }

                Spacer(modifier = Modifier.height(10.dp))

                val rows = uiState.badges.chunked(2)
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    rows.forEach { badgePair ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            badgePair.forEach { badge ->
                                BadgeAchievementCard(
                                    badge = badge,
                                    modifier = Modifier.weight(1f)
                                )
                            }
                            if (badgePair.size == 1) {
                                Spacer(modifier = Modifier.weight(1f))
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StreakAndFreezeCard(
    currentStreak: Int,
    longestStreak: Int,
    streakFreezes: Int,
    todayCompletedMinutes: Int,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val todayDowIndex = rememberTodayDowIndex()
    val dayLabels = listOf("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN")

    TactileCard(
        modifier = modifier.fillMaxWidth(),
        cornerRadius = 20.dp,
        contentPadding = PaddingValues(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "$currentStreak-Day Streak & Shield",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.textPrimary
                )
                Text(
                    text = "Longest: ${longestStreak}d • Shields Equipped: $streakFreezes / 2",
                    style = MaterialTheme.typography.bodySmall,
                    color = palette.textSecondary
                )
            }
            Surface(
                shape = CircleShape,
                color = palette.iceCyanSoft
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Shield,
                        contentDescription = null,
                        tint = palette.iceCyan,
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "$streakFreezes/2 Max",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.textPrimary
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            dayLabels.forEachIndexed { idx, day ->
                val daysAgo = todayDowIndex - idx
                val isToday = daysAgo == 0
                val isLit = when {
                    isToday -> todayCompletedMinutes > 0
                    daysAgo > 0 -> daysAgo <= currentStreak
                    else -> false
                }
                val cellBg = when {
                    isLit -> palette.amberSoft
                    isToday -> palette.cobaltSoft
                    else -> palette.subtleSurface
                }
                val cellBorder = when {
                    isLit -> palette.amber
                    isToday -> palette.cobalt
                    else -> palette.cardBorder
                }

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(cellBg)
                        .border(1.5.dp, cellBorder, RoundedCornerShape(12.dp))
                        .padding(vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = day,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 10.sp,
                        color = palette.textSecondary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Icon(
                        imageVector = when {
                            isLit -> Icons.Rounded.LocalFireDepartment
                            else -> Icons.Rounded.RadioButtonUnchecked
                        },
                        contentDescription = null,
                        tint = when {
                            isLit -> palette.amber
                            isToday -> palette.cobaltText
                            else -> palette.textMuted.copy(alpha = 0.45f)
                        },
                        modifier = Modifier.size(16.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun rememberTodayDowIndex(): Int {
    return try {
        LocalDate.now().dayOfWeek.value - 1
    } catch (_: Throwable) {
        0
    }
}

@Composable
private fun RivalStandingRow(
    rank: Int,
    rival: BotRival,
    userStreak: Int
) {
    val palette = MiloTheme.colors
    val isUser = rival.isUser

    TactileCard(
        containerColor = if (isUser) palette.cobaltSoft else palette.cardSurface,
        borderColor = if (isUser) palette.cobalt else palette.cardBorder,
        lipColor = if (isUser) palette.cobaltLip else palette.cardLip,
        cornerRadius = 14.dp,
        lipHeight = if (isUser) 4.dp else 3.dp,
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = rank.toString(),
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = when {
                        isUser -> palette.cobaltText
                        rank == 1 -> Color(0xFFF59E0B)
                        rank == 2 -> Color(0xFF94A3B8)
                        rank == 3 -> Color(0xFFD97706)
                        else -> palette.textSecondary
                    },
                    modifier = Modifier.width(24.dp)
                )

                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(if (isUser) palette.cobalt else palette.subtleSurface),
                    contentAlignment = Alignment.Center
                ) {
                    if (isUser) {
                        Icon(
                            imageVector = Icons.Rounded.Person,
                            contentDescription = null,
                            tint = Color.White,
                            modifier = Modifier.size(20.dp)
                        )
                    } else {
                        Text(
                            text = rival.name.take(2).uppercase(),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textPrimary
                        )
                    }
                }

                Spacer(modifier = Modifier.width(10.dp))

                Column {
                    Text(
                        text = if (isUser) "You & Milo" else rival.name,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = if (isUser) FontWeight.ExtraBold else FontWeight.Bold,
                        color = if (isUser) palette.textPrimary else palette.textPrimary
                    )
                    val sub = if (isUser) "$userStreak-Day Streak" else rival.personality
                    if (sub.isNotBlank()) {
                        Text(
                            text = sub,
                            style = MaterialTheme.typography.bodySmall,
                            fontSize = 11.sp,
                            color = palette.textSecondary
                        )
                    }
                }
            }

            Text(
                text = "${rival.weeklyXp} XP",
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
                color = when {
                    isUser -> palette.cobaltText
                    rank <= 5 -> palette.emeraldText
                    else -> palette.textSecondary
                }
            )
        }
    }
}

@Composable
private fun BadgeAchievementCard(
    badge: BadgeSpec,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val iconVec = when (badge.iconName) {
        "rocket_launch" -> Icons.Rounded.RocketLaunch
        "local_fire_department" -> Icons.Rounded.LocalFireDepartment
        "whatshot" -> Icons.Rounded.Whatshot
        "bolt" -> Icons.Rounded.Bolt
        "trending_up" -> Icons.AutoMirrored.Rounded.TrendingUp
        "workspace_premium" -> Icons.Rounded.WorkspacePremium
        "auto_awesome" -> Icons.Rounded.AutoAwesome
        "psychology" -> Icons.Rounded.Psychology
        "military_tech" -> Icons.Rounded.MilitaryTech
        "emoji_events" -> Icons.Rounded.EmojiEvents
        else -> Icons.Rounded.EmojiEvents
    }

    TactileCard(
        modifier = modifier.alpha(if (badge.unlocked) 1f else 0.58f),
        containerColor = if (badge.unlocked) palette.cardSurface else palette.subtleSurface,
        borderColor = if (badge.unlocked) palette.emerald else palette.cardBorder,
        lipColor = if (badge.unlocked) palette.emeraldLip else palette.cardLip,
        cornerRadius = 18.dp,
        lipHeight = if (badge.unlocked) 4.dp else 2.dp,
        contentPadding = PaddingValues(14.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .size(46.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(if (badge.unlocked) palette.emeraldSoft else palette.cardSurface)
                    .border(
                        width = 1.dp,
                        color = if (badge.unlocked) palette.emerald.copy(alpha = 0.5f) else palette.cardBorder,
                        shape = RoundedCornerShape(14.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (badge.unlocked) iconVec else Icons.Rounded.Lock,
                    contentDescription = null,
                    tint = if (badge.unlocked) palette.emeraldText else palette.textMuted,
                    modifier = Modifier.size(22.dp)
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = badge.title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textPrimary,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(3.dp))
            Text(
                text = badge.description,
                style = MaterialTheme.typography.bodySmall,
                fontSize = 11.5.sp,
                color = palette.textSecondary,
                textAlign = TextAlign.Center
            )
        }
    }
}
