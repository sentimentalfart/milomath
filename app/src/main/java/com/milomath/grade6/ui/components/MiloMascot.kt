package com.milomath.grade6.ui.components

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.milomath.grade6.R
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.ui.theme.MiloTheme

/**
 * Maps every MiloMood to its corresponding high-craft Duolingo-style illustrated PNG asset.
 */
@DrawableRes
fun miloArtResForMood(mood: MiloMood): Int = when (mood) {
    MiloMood.CELEBRATING -> R.drawable.milo_art_happy
    MiloMood.HYPED -> R.drawable.milo_art_happy
    MiloMood.TEACHING -> R.drawable.milo_art_coach
    MiloMood.THINKING -> R.drawable.milo_art_coach
    MiloMood.PLEADING -> R.drawable.milo_art_guilt
    MiloMood.SAVAGE -> R.drawable.milo_art_savage
    MiloMood.FROZEN -> R.drawable.milo_art_frozen
    MiloMood.TRIP -> R.drawable.milo_art_trip
}

/**
 * Expressive Duolingo-style illustrated Milo avatar supporting all 8 MiloMood states
 * (HYPED, TEACHING, CELEBRATING, THINKING, PLEADING, FROZEN, SAVAGE, TRIP)
 * plus optional speech bubble with crisp pointer tail!
 */
@Composable
fun MiloMascot(
    mood: MiloMood,
    modifier: Modifier = Modifier,
    size: Dp = 76.dp,
    speechBubble: String? = null,
    speechTitle: String? = null
) {
    val infiniteTransition = rememberInfiniteTransition(label = "miloIdle")
    val bobOffset by infiniteTransition.animateFloat(
        initialValue = if (mood == MiloMood.FROZEN) 0f else -2.2f,
        targetValue = if (mood == MiloMood.FROZEN) 0f else 2.2f,
        animationSpec = infiniteRepeatable(
            animation = tween(
                durationMillis = when (mood) {
                    MiloMood.CELEBRATING -> 720
                    MiloMood.HYPED -> 1050
                    else -> 1650
                },
                easing = FastOutSlowInEasing
            ),
            repeatMode = RepeatMode.Reverse
        ),
        label = "miloBob"
    )

    if (speechBubble.isNullOrBlank()) {
        MiloIllustratedFrame(
            mood = mood,
            bobOffsetDp = bobOffset,
            modifier = modifier.size(size)
        )
    } else {
        Row(
            modifier = modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Start
        ) {
            MiloIllustratedFrame(
                mood = mood,
                bobOffsetDp = bobOffset,
                modifier = Modifier.size(size)
            )
            Spacer(modifier = Modifier.width(6.dp))
            MiloSpeechBubble(
                text = speechBubble,
                mood = mood,
                title = speechTitle,
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun MiloIllustratedFrame(
    mood: MiloMood,
    bobOffsetDp: Float,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val rimColor = when (mood) {
        MiloMood.FROZEN -> palette.iceCyan
        MiloMood.SAVAGE -> palette.coral
        MiloMood.PLEADING -> palette.amber
        MiloMood.TRIP -> palette.purple
        MiloMood.CELEBRATING -> palette.emerald
        MiloMood.TEACHING, MiloMood.THINKING -> palette.cobalt
        MiloMood.HYPED -> palette.cobalt
    }

    val shape = RoundedCornerShape(20.dp)
    Box(
        modifier = modifier
            .offset(y = bobOffsetDp.dp)
            .clip(shape)
            .background(palette.subtleSurface)
            .border(2.dp, rimColor.copy(alpha = 0.72f), shape)
            .semantics { contentDescription = "Milo the Fox (${mood.name.lowercase()})" },
        contentAlignment = Alignment.Center
    ) {
        Image(
            painter = painterResource(id = miloArtResForMood(mood)),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
    }
}

/**
 * Duolingo-style Coach Speech Bubble with geometric pointer tail and crisp high-contrast border.
 */
@Composable
fun MiloSpeechBubble(
    text: String,
    mood: MiloMood = MiloMood.TEACHING,
    title: String? = null,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val accentBorder = when (mood) {
        MiloMood.CELEBRATING -> palette.emerald
        MiloMood.PLEADING -> palette.amber
        MiloMood.SAVAGE -> palette.coral
        MiloMood.FROZEN -> palette.iceCyan
        MiloMood.TRIP -> palette.purple
        MiloMood.TEACHING -> palette.cobalt
        MiloMood.THINKING -> palette.purple
        MiloMood.HYPED -> palette.cobalt
    }
    val titleColor = when (mood) {
        MiloMood.CELEBRATING -> palette.emeraldText
        MiloMood.PLEADING -> palette.amberText
        MiloMood.SAVAGE -> palette.coralText
        MiloMood.FROZEN -> palette.iceCyan
        MiloMood.TRIP -> palette.purpleText
        else -> palette.cobaltText
    }

    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Crisp speech pointer triangle
        Canvas(modifier = Modifier.size(width = 8.dp, height = 14.dp)) {
            val p = Path().apply {
                moveTo(size.width, 0f)
                lineTo(0f, size.height / 2f)
                lineTo(size.width, size.height)
                close()
            }
            drawPath(p, accentBorder.copy(alpha = 0.75f))
        }

        Surface(
            modifier = Modifier.weight(1f),
            shape = RoundedCornerShape(16.dp),
            color = palette.cardSurface,
            border = BorderStroke(2.dp, accentBorder.copy(alpha = 0.65f)),
            shadowElevation = 0.dp
        ) {
            Column(
                modifier = Modifier
                    .background(palette.cardSurface)
                    .padding(horizontal = 14.dp, vertical = 10.dp)
            ) {
                if (!title.isNullOrBlank()) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.labelSmall,
                        color = titleColor,
                        fontWeight = FontWeight.ExtraBold
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                }
                Text(
                    text = text,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = palette.textPrimary
                )
            }
        }
    }
}
