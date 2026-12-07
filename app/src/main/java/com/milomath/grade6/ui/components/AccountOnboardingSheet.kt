package com.milomath.grade6.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.milomath.grade6.model.CourseSpec
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.SchoolProfile
import com.milomath.grade6.ui.theme.MiloTheme

private val GRADE_LEVELS = listOf(
    "Kindergarten",
    "1st–2nd Grade",
    "3rd–4th Grade",
    "5th Grade",
    "6th Grade",
    "7th Grade",
    "8th Grade",
    "9th–12th HS",
    "College / Pure"
)

@Composable
fun AccountOnboardingDialog(
    courses: List<CourseSpec>,
    schools: List<SchoolProfile>,
    initialCourseId: String,
    initialSchoolId: String,
    authBusy: Boolean,
    authError: String?,
    onLogin: (username: String, password: String) -> Unit,
    onRegister: (
        username: String,
        password: String,
        displayName: String,
        gradeLevel: String,
        schoolId: String,
        courseId: String,
        dailyGoalMinutes: Int
    ) -> Unit,
    onContinueOfflineProfile: (
        displayName: String,
        gradeLevel: String,
        schoolId: String,
        courseId: String,
        dailyGoalMinutes: Int
    ) -> Unit,
    onEnterDemoMode: () -> Unit,
    onDismiss: () -> Unit
) {
    val palette = MiloTheme.colors
    var mode by remember { mutableStateOf("register") }
    var username by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var displayName by remember { mutableStateOf("") }
    var gradeLevel by remember { mutableStateOf("7th Grade") }
    var schoolId by remember { mutableStateOf(initialSchoolId) }
    var courseId by remember { mutableStateOf(initialCourseId) }
    var dailyGoalMinutes by remember { mutableIntStateOf(10) }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 24.dp),
            shape = RoundedCornerShape(26.dp),
            color = palette.cardSurface,
            border = BorderStroke(1.5.dp, palette.cobalt)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                MiloMascot(
                    mood = MiloMood.HYPED,
                    size = 62.dp,
                    speechTitle = "MILOMATH ACCOUNTS",
                    speechBubble = if (mode == "register") {
                        "Tell Milo about yourself! Sign up to save your streak & progress across phone and web."
                    } else {
                        "Welcome back! Sign in to sync your courses, streaks & gems."
                    }
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf("register" to "Create Account", "login" to "Sign In").forEach { (id, label) ->
                        val selected = mode == id
                        Surface(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .clickable { mode = id },
                            shape = RoundedCornerShape(12.dp),
                            color = if (selected) palette.cobalt else palette.subtleSurface,
                            border = BorderStroke(1.dp, if (selected) palette.cobalt else palette.cardBorder)
                        ) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.ExtraBold,
                                color = if (selected) Color.White else palette.textPrimary,
                                modifier = Modifier.padding(vertical = 10.dp).fillMaxWidth(),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center
                            )
                        }
                    }
                }

                if (!authError.isNullOrBlank()) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = palette.coralSoft,
                        border = BorderStroke(1.dp, palette.coral)
                    ) {
                        Text(
                            text = authError,
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.Bold,
                            color = palette.coralText,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }

                OutlinedTextField(
                    value = username,
                    onValueChange = { username = it },
                    label = { Text("Username") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password (6+ characters)") },
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth()
                )

                if (mode == "register") {
                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text("Your Name / Nickname") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Text(
                        text = "Your Grade Level",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        GRADE_LEVELS.chunked(3).forEach { row ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                row.forEach { g ->
                                    val sel = gradeLevel == g
                                    Surface(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(10.dp))
                                            .clickable {
                                                gradeLevel = g
                                                courseId = when (g) {
                                                    "Kindergarten" -> "kindergarten"
                                                    "1st–2nd Grade" -> "grade_1_2"
                                                    "3rd–4th Grade" -> "grade_3_4"
                                                    "5th Grade" -> "grade_5"
                                                    "6th Grade" -> "grade_6"
                                                    "7th Grade" -> if (schoolId == "ecms") "math_7_8" else "grade_7"
                                                    "8th Grade" -> if (schoolId == "ecms") "math_7_8" else "grade_8"
                                                    "9th–12th HS" -> "wheeler_geometry"
                                                    else -> "college_linear_alg"
                                                }
                                            },
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (sel) palette.cobaltSoft else palette.subtleSurface,
                                        border = BorderStroke(1.dp, if (sel) palette.cobalt else palette.cardBorder)
                                    ) {
                                        Text(
                                            text = g,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = if (sel) palette.cobaltText else palette.textPrimary,
                                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 7.dp),
                                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Text(
                        text = "Local School",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        schools.take(4).forEach { s ->
                            val sel = schoolId == s.id
                            Surface(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .clickable { schoolId = s.id },
                                shape = RoundedCornerShape(10.dp),
                                color = if (sel) palette.emeraldSoft else palette.subtleSurface,
                                border = BorderStroke(1.dp, if (sel) palette.emerald else palette.cardBorder)
                            ) {
                                Text(
                                    text = "${s.name} (${s.shortCode})",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = palette.textPrimary,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                                )
                            }
                        }
                    }

                    Text(
                        text = "Course Track (${courses.firstOrNull { it.id == courseId }?.shortTitle ?: courseId})",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    val quickCourses = courses.filter {
                        it.id in setOf(
                            "grade_6", "grade_7", "grade_8", "math_6_7", "math_7_8",
                            "enhanced_algebra", "wheeler_geometry", "college_linear_alg"
                        )
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        quickCourses.chunked(2).forEach { row ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                row.forEach { c ->
                                    val sel = courseId == c.id
                                    Surface(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(10.dp))
                                            .clickable { courseId = c.id },
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (sel) palette.emeraldSoft else palette.subtleSurface,
                                        border = BorderStroke(1.dp, if (sel) palette.emerald else palette.cardBorder)
                                    ) {
                                        Text(
                                            text = c.shortTitle,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = if (sel) palette.emeraldText else palette.textPrimary,
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 7.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Daily Goal:",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.textSecondary
                        )
                        listOf(5, 10, 15, 20).forEach { mins ->
                            val sel = dailyGoalMinutes == mins
                            Surface(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .clickable { dailyGoalMinutes = mins },
                                shape = CircleShape,
                                color = if (sel) palette.amberSoft else palette.subtleSurface,
                                border = BorderStroke(1.dp, if (sel) palette.amber else palette.cardBorder)
                            ) {
                                Text(
                                    text = "${mins}m",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = if (sel) palette.amberText else palette.textPrimary,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                )
                            }
                        }
                    }
                }

                TactileButton(
                    text = if (authBusy) {
                        "Connecting to Server..."
                    } else if (mode == "register") {
                        "Create Account & Sync"
                    } else {
                        "Sign In & Sync Progress"
                    },
                    enabled = !authBusy && username.trim().length >= 3 && password.length >= 6,
                    containerColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    cornerRadius = 14.dp,
                    modifier = Modifier.fillMaxWidth(),
                    onClick = {
                        if (mode == "register") {
                            onRegister(
                                username.trim(),
                                password,
                                displayName.trim().ifBlank { username.trim() },
                                gradeLevel,
                                schoolId,
                                courseId,
                                dailyGoalMinutes
                            )
                        } else {
                            onLogin(username.trim(), password)
                        }
                    }
                )

                if (mode == "register") {
                    TactileButton(
                        text = "Use Local Profile Only (Offline)",
                        containerColor = palette.subtleSurface,
                        lipColor = palette.cardLip,
                        borderColor = palette.cardBorder,
                        contentColor = palette.textPrimary,
                        cornerRadius = 13.dp,
                        contentPadding = PaddingValues(vertical = 10.dp),
                        modifier = Modifier.fillMaxWidth(),
                        onClick = {
                            onContinueOfflineProfile(
                                displayName.trim().ifBlank { "Milo Scholar" },
                                gradeLevel,
                                schoolId,
                                courseId,
                                dailyGoalMinutes
                            )
                        }
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Try Demo Mode (Guest)",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.amberText,
                        modifier = Modifier.clickable { onEnterDemoMode() }
                    )
                    Text(
                        text = "Close",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textMuted,
                        modifier = Modifier.clickable { onDismiss() }
                    )
                }
                Spacer(modifier = Modifier.height(2.dp))
            }
        }
    }
}
