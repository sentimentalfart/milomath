package com.milomath.grade6.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.HelpOutline
import androidx.compose.material.icons.automirrored.rounded.OpenInNew
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Replay
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.milomath.grade6.curriculum.DynamicQuestionMutator
import com.milomath.grade6.engine.MiloViewModel
import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.MilestonesBand
import com.milomath.grade6.model.MiloMood
import com.milomath.grade6.model.MiloUiState
import com.milomath.grade6.model.PlacementOutcome
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.model.WatchExampleStep
import com.milomath.grade6.ui.components.ChoiceCardButton
import com.milomath.grade6.ui.components.ChoiceVisualState
import com.milomath.grade6.ui.components.ComboPill
import com.milomath.grade6.ui.components.LessonSegmentedBar
import com.milomath.grade6.ui.components.MathKeypad
import com.milomath.grade6.ui.components.MiloMascot
import com.milomath.grade6.ui.components.MiloSpeechBubble
import com.milomath.grade6.ui.components.StarRow
import com.milomath.grade6.ui.components.TactileButton
import com.milomath.grade6.ui.components.TactileCard
import com.milomath.grade6.ui.components.openIxlUrl
import com.milomath.grade6.ui.theme.MiloTheme
import com.milomath.grade6.ui.tools.ActiveWorkspacePanelHost
import com.milomath.grade6.ui.tools.WorkspaceToolbarRow
import com.milomath.grade6.ui.tools.rememberQuestionWorkspaceState
import com.milomath.grade6.ui.visuals.InteractiveMathVisual
import kotlinx.coroutines.delay
import kotlin.math.roundToInt

/**
 * All interactive learning, placement, weak-spot practice, unlimited, & assessment modes.
 */
sealed interface PlayerSession {
    data class PlacementTest(
        val questions: List<MathQuestion>,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class LessonQueue(
        val lessons: List<LessonSpec>,
        val isDailySession: Boolean,
        val isMilestonesRemediation: Boolean = false,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class WeakSpotPractice(
        val questions: List<MathQuestion>,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class UnlimitedMode(
        val unitFilter: Int?,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class UnitTestOut(
        val unit: UnitSpec,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class UnitMiniTest(
        val unit: UnitSpec,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class WeeklyCumulative(
        val questions: List<MathQuestion>,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession

    data class MilestonesExam(
        val questions: List<MathQuestion>,
        val isTargetedRetest: Boolean = false,
        val runId: Long = System.currentTimeMillis()
    ) : PlayerSession
}

private data class QueuedQuestionItem(
    val question: MathQuestion,
    val isGuided: Boolean,
    val isRequeuedRetry: Boolean = false
)

private enum class LessonStage {
    PRETEST_QUESTIONS,
    PRETEST_CHECKPOINT,
    WATCH_EXAMPLE,
    TEACH,
    PRACTICE
}

private enum class AnswerFeedback {
    NONE,
    CORRECT,
    WRONG
}

@Composable
fun LessonPlayerScreen(
    session: PlayerSession,
    uiState: MiloUiState,
    viewModel: MiloViewModel,
    onSwitchSession: (PlayerSession) -> Unit,
    onExit: () -> Unit,
    modifier: Modifier = Modifier
) {
    key(session) {
        when (session) {
            is PlayerSession.PlacementTest -> PlacementTestRunner(
                questions = session.questions,
                uiState = uiState,
                viewModel = viewModel,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.LessonQueue -> LessonQueueRunner(
                lessons = session.lessons,
                isDailySession = session.isDailySession,
                isMilestonesRemediation = session.isMilestonesRemediation,
                uiState = uiState,
                viewModel = viewModel,
                onSwitchSession = onSwitchSession,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.WeakSpotPractice -> AssessmentRunner(
                title = "Weak-Spot Smart Practice",
                badgeText = "WEAK-SPOT COACH",
                questions = session.questions,
                isAssessmentTest = false,
                isTestOut = false,
                testOutUnit = null,
                miniTestUnit = null,
                isWeeklyCumulative = false,
                isMilestonesExam = false,
                uiState = uiState,
                viewModel = viewModel,
                onSwitchSession = onSwitchSession,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.UnlimitedMode -> UnlimitedModeRunner(
                unitFilter = session.unitFilter,
                uiState = uiState,
                viewModel = viewModel,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.UnitTestOut -> AssessmentRunner(
                title = "Unit ${session.unit.id} Test-Out (${session.unit.testOutQuestions.size} Qs)",
                badgeText = "TEST OUT • PASS ≥ 80%",
                questions = session.unit.testOutQuestions,
                isAssessmentTest = true,
                isTestOut = true,
                testOutUnit = session.unit,
                miniTestUnit = null,
                isWeeklyCumulative = false,
                isMilestonesExam = false,
                uiState = uiState,
                viewModel = viewModel,
                onSwitchSession = onSwitchSession,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.UnitMiniTest -> AssessmentRunner(
                title = "Unit ${session.unit.id} Mini-Test",
                badgeText = "UNIT ${session.unit.id} MINI-TEST",
                questions = session.unit.miniTestQuestions,
                isAssessmentTest = true,
                isTestOut = false,
                testOutUnit = null,
                miniTestUnit = session.unit,
                isWeeklyCumulative = false,
                isMilestonesExam = false,
                uiState = uiState,
                viewModel = viewModel,
                onSwitchSession = onSwitchSession,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.WeeklyCumulative -> AssessmentRunner(
                title = "Weekly “Everything So Far” Quiz",
                badgeText = "SPACED SPIRAL QUIZ",
                questions = session.questions,
                isAssessmentTest = true,
                isTestOut = false,
                testOutUnit = null,
                miniTestUnit = null,
                isWeeklyCumulative = true,
                isMilestonesExam = false,
                uiState = uiState,
                viewModel = viewModel,
                onSwitchSession = onSwitchSession,
                onExit = onExit,
                modifier = modifier
            )
            is PlayerSession.MilestonesExam -> AssessmentRunner(
                title = if (session.isTargetedRetest) {
                    "Targeted Georgia Milestones Re-Test"
                } else {
                    "Georgia Milestones Practice Exam"
                },
                badgeText = if (session.isTargetedRetest) {
                    "TARGETED GMAS RE-TEST"
                } else {
                    "GMAS GRADE 6 SIMULATOR"
                },
                questions = session.questions,
                isAssessmentTest = true,
                isTestOut = false,
                testOutUnit = null,
                miniTestUnit = null,
                isWeeklyCumulative = false,
                isMilestonesExam = true,
                uiState = uiState,
                viewModel = viewModel,
                onSwitchSession = onSwitchSession,
                onExit = onExit,
                modifier = modifier
            )
        }
    }
}

// ============================================================================
// 0. 20-QUESTION INITIAL DIAGNOSTIC PLACEMENT TEST (isAssessmentTest = TRUE)
// ============================================================================
@Composable
private fun PlacementTestRunner(
    questions: List<MathQuestion>,
    uiState: MiloUiState,
    viewModel: MiloViewModel,
    onExit: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val haptic = LocalHapticFeedback.current

    if (questions.isEmpty()) {
        LaunchedEffect(Unit) { onExit() }
        return
    }

    val sessionQuestions = remember(questions) {
        DynamicQuestionMutator.randomizeSessionQuestions(questions, preserveIds = true)
    }
    var qIndex by remember { mutableIntStateOf(0) }
    val resultsByQuestionId = remember { mutableStateMapOf<String, Boolean>() }
    val startMillis = remember { System.currentTimeMillis() }

    var primaryInput by remember(qIndex) { mutableStateOf("") }
    var secondaryInput by remember(qIndex) { mutableStateOf("") }
    var activeMultipartTab by remember(qIndex) { mutableIntStateOf(0) }
    var feedback by remember(qIndex) { mutableStateOf(AnswerFeedback.NONE) }
    var completedOutcome by remember { mutableStateOf<PlacementOutcome?>(null) }

    val outcome = completedOutcome
    if (outcome != null) {
        PlacementCompletionSummary(
            outcome = outcome,
            units = uiState.units,
            onContinue = onExit,
            modifier = modifier
        )
        return
    }

    val currentQ = sessionQuestions[qIndex.coerceIn(0, sessionQuestions.lastIndex)]
    val matchingPlacementLesson = remember(currentQ.lessonId, uiState.units) {
        uiState.units.flatMap { it.lessons }.firstOrNull { it.id == currentQ.lessonId }
    }
    val placementAllowCalc = currentQ.allowCalculator && (matchingPlacementLesson?.allowCalculator != false)
    val workspaceState = rememberQuestionWorkspaceState(currentQ.id)

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        Surface(color = palette.cardSurface, modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    IconButton(onClick = onExit, modifier = Modifier.size(34.dp)) {
                        Icon(Icons.Rounded.Close, contentDescription = "Close", tint = palette.textMuted)
                    }
                    Surface(shape = CircleShape, color = palette.purpleSoft) {
                        Text(
                            text = "PLACEMENT CHECK • ${qIndex + 1}/${sessionQuestions.size}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.purpleText,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(34.dp))
                }
                Spacer(modifier = Modifier.height(8.dp))
                LessonSegmentedBar(
                    totalSegments = sessionQuestions.size,
                    completedSegments = qIndex,
                    activeSegmentIndex = qIndex
                )
            }
        }
        HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)

        val scrollState = rememberScrollState()
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(scrollState)
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            WorkspaceToolbarRow(
                workspaceState = workspaceState,
                allowCalculator = placementAllowCalc
            )
            ActiveWorkspacePanelHost(
                workspaceState = workspaceState,
                questionPrompt = currentQ.prompt,
                lessonTitle = "Placement Diagnostic",
                allowCalculator = placementAllowCalc,
                onSaveDrawing = { viewModel.saveDrawingToCollection(it) }
            )

            key(currentQ.id, qIndex) {
                QuestionInteractiveBody(
                    question = currentQ,
                    primaryInput = primaryInput,
                    onPrimaryChange = { if (feedback == AnswerFeedback.NONE) primaryInput = it },
                    secondaryInput = secondaryInput,
                    onSecondaryChange = { if (feedback == AnswerFeedback.NONE) secondaryInput = it },
                    activeMultipartTab = activeMultipartTab,
                    onMultipartTabChange = { activeMultipartTab = it },
                    feedback = feedback,
                    allowHints = false,
                    hintStage = 0,
                    onAdvanceHint = {}
                )
            }

            if (feedback == AnswerFeedback.NONE) {
                val ready = isAnswerReady(currentQ, primaryInput, secondaryInput)
                TactileButton(
                    text = "Lock In Answer",
                    enabled = ready,
                    containerColor = palette.purple,
                    lipColor = palette.purpleLip,
                    cornerRadius = 15.dp,
                    modifier = Modifier.fillMaxWidth(),
                    onClick = {
                        val correct = viewModel.checkAnswer(
                            question = currentQ,
                            primary = primaryInput,
                            secondary = secondaryInput.ifBlank { null }
                        )
                        resultsByQuestionId[currentQ.id] = correct
                        if (correct) {
                            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                            feedback = AnswerFeedback.CORRECT
                        } else {
                            feedback = AnswerFeedback.WRONG
                        }
                    }
                )
                TactileButton(
                    text = "I don't know — Skip Question",
                    containerColor = palette.cardSurface,
                    lipColor = palette.cardLip,
                    borderColor = palette.cardBorder,
                    contentColor = palette.textSecondary,
                    cornerRadius = 14.dp,
                    modifier = Modifier.fillMaxWidth(),
                    onClick = {
                        resultsByQuestionId[currentQ.id] = false
                        if (qIndex + 1 < sessionQuestions.size) {
                            qIndex += 1
                        } else {
                            val elapsedMin = (((System.currentTimeMillis() - startMillis) / 60_000L).toInt())
                                .coerceIn(8, 25)
                            completedOutcome = viewModel.completePlacementTest(
                                resultsByQuestionId = resultsByQuestionId.toMap(),
                                minutesSpent = elapsedMin
                            )
                        }
                    }
                )
            } else {
                val isCorrect = feedback == AnswerFeedback.CORRECT
                TactileCard(
                    containerColor = if (isCorrect) palette.emeraldSoft else palette.amberSoft,
                    borderColor = if (isCorrect) palette.emerald else palette.amber,
                    lipColor = if (isCorrect) palette.emeraldLip else palette.amberLip,
                    cornerRadius = 18.dp,
                    contentPadding = PaddingValues(14.dp)
                ) {
                    Text(
                        text = if (isCorrect) {
                            "Nice! Logged for Unit ${currentQ.unitId} mastery."
                        } else {
                            "Noted! Milo will include Unit ${currentQ.unitId} (${currentQ.standardCode}) in your custom plan. (Answer: ${currentQ.correctAnswer})"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    TactileButton(
                        text = if (qIndex + 1 < sessionQuestions.size) "Next Question" else "Build My Custom Course",
                        containerColor = if (isCorrect) palette.emerald else palette.cobalt,
                        lipColor = if (isCorrect) palette.emeraldLip else palette.cobaltLip,
                        cornerRadius = 13.dp,
                        modifier = Modifier.fillMaxWidth(),
                        onClick = {
                            if (qIndex + 1 < sessionQuestions.size) {
                                qIndex += 1
                            } else {
                                val elapsedMin = (((System.currentTimeMillis() - startMillis) / 60_000L).toInt())
                                    .coerceIn(8, 25)
                                completedOutcome = viewModel.completePlacementTest(
                                    resultsByQuestionId = resultsByQuestionId.toMap(),
                                    minutesSpent = elapsedMin
                                )
                            }
                        }
                    )
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
        }
    }
}

@Composable
private fun PlacementCompletionSummary(
    outcome: PlacementOutcome,
    units: List<UnitSpec>,
    onContinue: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val scrollState = rememberScrollState()
    val unitTitleMap = remember(units) { units.associate { it.id to "Unit ${it.id}: ${it.title}" } }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
            .verticalScroll(scrollState)
            .padding(horizontal = 20.dp, vertical = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        MiloMascot(mood = MiloMood.CELEBRATING, size = 104.dp)

        Text(
            text = "Your Custom Course is Ready",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary,
            textAlign = TextAlign.Center
        )
        Text(
            text = "Placement Diagnostic Score: ${outcome.scorePercent}%",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold,
            color = palette.purpleText
        )

        TactileCard(
            containerColor = palette.emeraldSoft,
            borderColor = palette.emerald,
            lipColor = palette.emeraldLip,
            cornerRadius = 18.dp
        ) {
            Text(
                text = "UNITS MASTERED & SKIPPED (${outcome.masteredUnitIds.size})",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.emeraldText
            )
            Spacer(modifier = Modifier.height(4.dp))
            if (outcome.masteredUnitIds.isEmpty()) {
                Text(
                    text = "Starting cleanly from Unit 1 so we build rock-solid foundations on every skill!",
                    style = MaterialTheme.typography.bodyMedium,
                    color = palette.textPrimary
                )
            } else {
                outcome.masteredUnitIds.sorted().forEach { uid ->
                    Text(
                        text = "• ${unitTitleMap[uid] ?: "Unit $uid"} (3★ Credited)",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary
                    )
                }
            }
        }

        TactileCard(
            containerColor = palette.cobaltSoft,
            borderColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            cornerRadius = 18.dp
        ) {
            Text(
                text = "LESSONS FAST-TRACKED (${outcome.fastTrackedLessonIds.size})",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.cobaltText
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = if (outcome.fastTrackedLessonIds.isEmpty()) {
                    "Every unskipped lesson starts with a 3-question pretest so you can skip ahead anytime!"
                } else {
                    "Pre-credited ${outcome.fastTrackedLessonIds.size} intro lessons in partially mastered units!"
                },
                style = MaterialTheme.typography.bodyMedium,
                color = palette.textPrimary
            )
        }

        TactileCard(
            containerColor = palette.amberSoft,
            borderColor = palette.amber,
            lipColor = palette.amberLip,
            cornerRadius = 18.dp
        ) {
            Text(
                text = "YOUR FOCUS TOPICS (${outcome.focusUnitIds.size})",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.amberText
            )
            Spacer(modifier = Modifier.height(4.dp))
            if (outcome.focusUnitIds.isEmpty()) {
                Text(
                    text = "You aced the core checks! Head straight into Georgia Milestones practice!",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = palette.textPrimary
                )
            } else {
                outcome.focusUnitIds.sorted().forEach { uid ->
                    Text(
                        text = "• ${unitTitleMap[uid] ?: "Unit $uid"}",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary
                    )
                }
            }
        }

        TactileButton(
            text = "Open My Custom Learning Path",
            onClick = onContinue,
            containerColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

// ============================================================================
// 1. LESSON QUEUE RUNNER
//    Pretest (Test=true) -> Hands-Free Watch-First -> Learn -> Try -> Master (Test=false!)
// ============================================================================
@Composable
private fun LessonQueueRunner(
    lessons: List<LessonSpec>,
    isDailySession: Boolean,
    isMilestonesRemediation: Boolean,
    uiState: MiloUiState,
    viewModel: MiloViewModel,
    onSwitchSession: (PlayerSession) -> Unit,
    onExit: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val haptic = LocalHapticFeedback.current
    val safeLessons = remember(lessons) {
        lessons.filter { it.teachSteps.isNotEmpty() || it.practiceQuestions.isNotEmpty() }
    }

    if (safeLessons.isEmpty()) {
        LaunchedEffect(Unit) { onExit() }
        return
    }

    var lessonIndex by remember { mutableIntStateOf(0) }
    val activeLesson = safeLessons[lessonIndex.coerceIn(0, safeLessons.lastIndex)]
    val alreadyCompleted = (uiState.progress.completedLessonStars[activeLesson.id] ?: 0) > 0
    val shouldRunPretest = !isMilestonesRemediation &&
        !alreadyCompleted &&
        activeLesson.pretestQuestions.isNotEmpty()
    val hasWatchExample = activeLesson.watchExampleSteps.isNotEmpty()

    var stage by remember(lessonIndex) {
        mutableStateOf(
            when {
                shouldRunPretest -> LessonStage.PRETEST_QUESTIONS
                hasWatchExample -> LessonStage.WATCH_EXAMPLE
                activeLesson.teachSteps.isNotEmpty() -> LessonStage.TEACH
                else -> LessonStage.PRACTICE
            }
        )
    }

    var pretestCursor by remember(lessonIndex) { mutableIntStateOf(0) }
    var pretestCorrectCount by remember(lessonIndex) { mutableIntStateOf(0) }
    var teachStepIndex by remember(lessonIndex) { mutableIntStateOf(0) }

    val questionQueue = remember(lessonIndex) {
        mutableStateListOf<QueuedQuestionItem>().apply {
            add(QueuedQuestionItem(DynamicQuestionMutator.randomizeSessionQuestions(listOf(activeLesson.guidedQuestion)).first(), isGuided = true))
            DynamicQuestionMutator.randomizeSessionQuestions(activeLesson.practiceQuestions).forEach { pq ->
                add(QueuedQuestionItem(pq, isGuided = false))
            }
        }
    }
    var queueCursor by remember(lessonIndex) { mutableIntStateOf(0) }
    var attemptSerial by remember(lessonIndex) { mutableIntStateOf(0) }

    val seenQuestionIds = remember(lessonIndex) { mutableStateListOf<String>() }
    val firstTryCorrectIds = remember(lessonIndex) { mutableStateListOf<String>() }
    var wrongAttemptsInLesson by remember(lessonIndex) { mutableIntStateOf(0) }

    var combo by remember { mutableIntStateOf(0) }
    var maxCombo by remember { mutableIntStateOf(0) }
    var firstTryStreak by remember(lessonIndex) { mutableIntStateOf(0) }
    var fastTrackTriggered by remember(lessonIndex) { mutableStateOf(false) }

    var totalXpEarnedSession by remember { mutableIntStateOf(0) }
    var totalFirstTryCorrectSession by remember { mutableIntStateOf(0) }
    var totalUniqueQuestionsSession by remember { mutableIntStateOf(0) }
    var lessonStartMillis by remember(lessonIndex) { mutableLongStateOf(System.currentTimeMillis()) }

    var isSessionFinished by remember { mutableStateOf(false) }
    var showMeHowQuestion by remember { mutableStateOf<MathQuestion?>(null) }

    var primaryInput by remember(lessonIndex, stage, pretestCursor, queueCursor, attemptSerial) { mutableStateOf("") }
    var secondaryInput by remember(lessonIndex, stage, pretestCursor, queueCursor, attemptSerial) { mutableStateOf("") }
    var activeMultipartTab by remember(lessonIndex, stage, pretestCursor, queueCursor, attemptSerial) { mutableIntStateOf(0) }
    var hintStage by remember(lessonIndex, stage, pretestCursor, queueCursor, attemptSerial) { mutableIntStateOf(0) }
    var feedback by remember(lessonIndex, stage, pretestCursor, queueCursor, attemptSerial) { mutableStateOf(AnswerFeedback.NONE) }

    val activeShowMeHow = showMeHowQuestion
    if (activeShowMeHow != null) {
        ShowMeHowWalkthroughSheet(
            question = activeShowMeHow,
            ixlSkillName = activeLesson.ixlSkillName,
            ixlUrl = activeLesson.ixlUrl,
            onDismiss = { showMeHowQuestion = null }
        )
    }

    if (isSessionFinished) {
        val accuracyPct = if (totalUniqueQuestionsSession > 0) {
            ((totalFirstTryCorrectSession.toFloat() / totalUniqueQuestionsSession.toFloat()) * 100f).roundToInt()
        } else 100
        val stars = when {
            accuracyPct >= 85 -> 3
            accuracyPct >= 65 -> 2
            else -> 1
        }
        SessionCompletionSummary(
            headline = when {
                isMilestonesRemediation -> "Weak Spots Fixed — Ready to Re-Test!"
                safeLessons.size > 1 -> "Daily Session Complete!"
                else -> "Lesson Mastered!"
            },
            subtitle = when {
                isMilestonesRemediation -> "You mastered ${safeLessons.size} targeted review lesson(s)! Take your fresh Milestones Re-Test now!"
                safeLessons.size > 1 -> "Finished ${safeLessons.size} Cobb County lessons back-to-back!"
                else -> activeLesson.title
            },
            earnedStars = stars,
            xpEarned = totalXpEarnedSession,
            accuracyPercent = accuracyPct,
            maxCombo = maxCombo,
            milestonesBand = null,
            testOutPassed = null,
            uiState = uiState,
            primaryCtaLabel = if (isMilestonesRemediation) {
                "Start Targeted Milestones Re-Test (20 Qs)"
            } else {
                "Continue to MiloMath"
            },
            onPrimaryCta = {
                if (isMilestonesRemediation) {
                    val freshQs = viewModel.buildTargetedMilestonesQuestions()
                    onSwitchSession(
                        PlayerSession.MilestonesExam(
                            questions = freshQs,
                            isTargetedRetest = true
                        )
                    )
                } else {
                    onExit()
                }
            },
            secondaryCtaLabel = if (isMilestonesRemediation) "Save Progress & Return Home" else null,
            onSecondaryCta = if (isMilestonesRemediation) onExit else null,
            modifier = modifier
        )
        return
    }

    fun recordAndAdvanceLesson(
        customStars: Int? = null,
        customAccuracy: Float? = null,
        customMinutes: Int? = null,
        customXp: Int? = null
    ) {
        val totalUnique = seenQuestionIds.size.coerceAtLeast(1)
        val firstCorrect = firstTryCorrectIds.size
        val accuracyFloat = customAccuracy ?: (firstCorrect.toFloat() / totalUnique.toFloat()).coerceIn(0f, 1f)
        val stars = customStars ?: when {
            accuracyFloat >= 0.85f -> 3
            accuracyFloat >= 0.65f -> 2
            else -> 1
        }
        val elapsedMin = ((System.currentTimeMillis() - lessonStartMillis) / 60_000L).toInt()
        val creditedMinutes = customMinutes ?: elapsedMin.coerceIn(activeLesson.estimatedMinutes, 15)
        val lessonXp = customXp ?: (25 + firstCorrect * 5 + (if (fastTrackTriggered) 15 else 0) + (maxCombo * 2))

        totalXpEarnedSession += lessonXp
        if (customAccuracy != null) {
            totalFirstTryCorrectSession += 3
            totalUniqueQuestionsSession += 3
        } else {
            totalFirstTryCorrectSession += firstCorrect
            totalUniqueQuestionsSession += totalUnique
        }

        viewModel.completeLesson(
            lessonId = activeLesson.id,
            unitId = activeLesson.unitId,
            stars = stars,
            accuracy = accuracyFloat,
            minutesSpent = creditedMinutes,
            xpEarned = lessonXp
        )

        if (lessonIndex + 1 < safeLessons.size) {
            lessonIndex += 1
        } else {
            isSessionFinished = true
        }
    }

    val currentItem = questionQueue.getOrNull(queueCursor)
    val isGuidedNow = stage == LessonStage.PRACTICE && (currentItem?.isGuided == true)
    val isMasterNow = stage == LessonStage.PRACTICE && (currentItem?.isGuided == false)

    val pretestQuestions = remember(lessonIndex) {
        DynamicQuestionMutator.randomizeSessionQuestions(activeLesson.pretestQuestions)
    }
    val totalSegments = when (stage) {
        LessonStage.PRETEST_QUESTIONS, LessonStage.PRETEST_CHECKPOINT -> pretestQuestions.size.coerceAtLeast(3)
        LessonStage.WATCH_EXAMPLE -> activeLesson.watchExampleSteps.size.coerceAtLeast(3)
        LessonStage.TEACH, LessonStage.PRACTICE -> activeLesson.teachSteps.size + questionQueue.size
    }
    val currentSegIndex = when (stage) {
        LessonStage.PRETEST_QUESTIONS -> pretestCursor
        LessonStage.PRETEST_CHECKPOINT -> pretestQuestions.size
        LessonStage.WATCH_EXAMPLE -> 0
        LessonStage.TEACH -> teachStepIndex
        LessonStage.PRACTICE -> activeLesson.teachSteps.size + queueCursor
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        // Top Lesson Header Bar
        Surface(
            color = palette.cardSurface,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    IconButton(
                        onClick = onExit,
                        modifier = Modifier.size(34.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Exit Lesson",
                            tint = palette.textMuted
                        )
                    }

                    val activeStageLabel = when (stage) {
                        LessonStage.PRETEST_QUESTIONS, LessonStage.PRETEST_CHECKPOINT -> "3-Q Pretest"
                        LessonStage.WATCH_EXAMPLE -> "Watch First"
                        LessonStage.TEACH -> "Learn (${teachStepIndex + 1}/${activeLesson.teachSteps.size.coerceAtLeast(1)})"
                        LessonStage.PRACTICE -> if (isGuidedNow) "Guided Try" else "Master It"
                    }
                    val activeStageBg = when (stage) {
                        LessonStage.PRETEST_QUESTIONS, LessonStage.PRETEST_CHECKPOINT -> palette.purpleSoft
                        LessonStage.WATCH_EXAMPLE, LessonStage.TEACH -> palette.cobaltSoft
                        LessonStage.PRACTICE -> if (isGuidedNow) palette.amberSoft else palette.emeraldSoft
                    }
                    val activeStageFg = when (stage) {
                        LessonStage.PRETEST_QUESTIONS, LessonStage.PRETEST_CHECKPOINT -> palette.purpleText
                        LessonStage.WATCH_EXAMPLE, LessonStage.TEACH -> palette.cobaltText
                        LessonStage.PRACTICE -> if (isGuidedNow) palette.amberText else palette.emeraldText
                    }
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .padding(horizontal = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            shape = CircleShape,
                            color = activeStageBg,
                            border = BorderStroke(1.5.dp, activeStageFg.copy(alpha = 0.35f))
                        ) {
                            Text(
                                text = activeStageLabel,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color = activeStageFg,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp)
                            )
                        }
                        if (stage == LessonStage.PRETEST_QUESTIONS) {
                            Surface(
                                modifier = Modifier
                                    .clip(CircleShape)
                                    .clickable {
                                        stage = if (hasWatchExample) LessonStage.WATCH_EXAMPLE else LessonStage.TEACH
                                    },
                                shape = CircleShape,
                                color = palette.cobaltSoft,
                                border = BorderStroke(1.5.dp, palette.cobalt)
                            ) {
                                Text(
                                    text = "Teach Me",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = palette.cobaltText,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                )
                            }
                        }
                    }

                    if (combo > 0) {
                        ComboPill(comboCount = combo)
                    } else if (safeLessons.size > 1) {
                        Text(
                            text = "${lessonIndex + 1}/${safeLessons.size}",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText
                        )
                    } else {
                        Spacer(modifier = Modifier.width(24.dp))
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                LessonSegmentedBar(
                    totalSegments = totalSegments,
                    completedSegments = currentSegIndex,
                    activeSegmentIndex = currentSegIndex
                )
            }
        }
        HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)

        when (stage) {
            // STAGE 0A: 3-Question Lesson Pretest (isAssessmentTest = TRUE -> Show Me How Hidden!)
            LessonStage.PRETEST_QUESTIONS -> {
                val pQuestion = pretestQuestions[pretestCursor.coerceIn(0, pretestQuestions.lastIndex)]
                val workspaceState = rememberQuestionWorkspaceState(pQuestion.id)
                val scrollState = rememberScrollState()

                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(scrollState)
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    MiloMascot(
                        mood = MiloMood.HYPED,
                        size = 54.dp,
                        speechTitle = "3-QUESTION PRETEST (${pretestCursor + 1}/${pretestQuestions.size})",
                        speechBubble = "Get 2/3 or 3/3 (at most 1 wrong) on “${activeLesson.title}” to unlock skipping straight ahead!"
                    )

                    val pretestAllowCalc = pQuestion.allowCalculator && activeLesson.allowCalculator
                    WorkspaceToolbarRow(
                        workspaceState = workspaceState,
                        allowCalculator = pretestAllowCalc,
                        ixlUrl = activeLesson.ixlUrl,
                        onOpenIxl = { openIxlUrl(context, activeLesson.ixlUrl, activeLesson.ixlSkillName) }
                    )
                    ActiveWorkspacePanelHost(
                        workspaceState = workspaceState,
                        questionPrompt = pQuestion.prompt,
                        lessonTitle = activeLesson.title,
                        allowCalculator = pretestAllowCalc,
                        onSaveDrawing = { viewModel.saveDrawingToCollection(it) }
                    )

                    key(pQuestion.id, pretestCursor) {
                        QuestionInteractiveBody(
                            question = pQuestion,
                            primaryInput = primaryInput,
                            onPrimaryChange = { if (feedback == AnswerFeedback.NONE) primaryInput = it },
                            secondaryInput = secondaryInput,
                            onSecondaryChange = { if (feedback == AnswerFeedback.NONE) secondaryInput = it },
                            activeMultipartTab = activeMultipartTab,
                            onMultipartTabChange = { activeMultipartTab = it },
                            feedback = feedback,
                            allowHints = false,
                            hintStage = 0,
                            onAdvanceHint = {}
                        )
                    }

                    if (feedback == AnswerFeedback.NONE) {
                        val ready = isAnswerReady(pQuestion, primaryInput, secondaryInput)
                        TactileButton(
                            text = "Check Pretest Answer",
                            enabled = ready,
                            containerColor = palette.purple,
                            lipColor = palette.purpleLip,
                            cornerRadius = 15.dp,
                            modifier = Modifier.fillMaxWidth(),
                            onClick = {
                                val correct = viewModel.checkAnswer(
                                    question = pQuestion,
                                    primary = primaryInput,
                                    secondary = secondaryInput.ifBlank { null }
                                )
                                if (correct) {
                                    haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                    pretestCorrectCount += 1
                                    feedback = AnswerFeedback.CORRECT
                                } else {
                                    feedback = AnswerFeedback.WRONG
                                }
                            }
                        )
                        TactileButton(
                            text = "I don't know this yet — Teach me!",
                            containerColor = palette.cobaltSoft,
                            lipColor = palette.cobaltLip,
                            borderColor = palette.cobalt,
                            contentColor = palette.cobaltText,
                            cornerRadius = 14.dp,
                            modifier = Modifier.fillMaxWidth(),
                            onClick = {
                                stage = if (hasWatchExample) LessonStage.WATCH_EXAMPLE else LessonStage.TEACH
                            }
                        )
                    } else {
                        val isCorrect = feedback == AnswerFeedback.CORRECT
                        TactileCard(
                            containerColor = if (isCorrect) palette.emeraldSoft else palette.amberSoft,
                            borderColor = if (isCorrect) palette.emerald else palette.amber,
                            lipColor = if (isCorrect) palette.emeraldLip else palette.amberLip,
                            cornerRadius = 16.dp,
                            contentPadding = PaddingValues(13.dp)
                        ) {
                            Text(
                                text = if (isCorrect) {
                                    "Got it! ($pretestCorrectCount/${pretestCursor + 1} so far)"
                                } else {
                                    "Not yet — Milo will show you how! (Answer: ${pQuestion.correctAnswer})"
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.Bold,
                                color = palette.textPrimary
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            TactileButton(
                                text = if (pretestCursor + 1 < pretestQuestions.size) {
                                    "Next Pretest Question"
                                } else {
                                    "See Pretest Result"
                                },
                                containerColor = if (isCorrect) palette.emerald else palette.cobalt,
                                lipColor = if (isCorrect) palette.emeraldLip else palette.cobaltLip,
                                cornerRadius = 13.dp,
                                modifier = Modifier.fillMaxWidth(),
                                onClick = {
                                    if (pretestCursor + 1 < pretestQuestions.size) {
                                        pretestCursor += 1
                                    } else {
                                        stage = LessonStage.PRETEST_CHECKPOINT
                                    }
                                }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                }
            }

            // STAGE 0B: Pretest Checkpoint Card
            LessonStage.PRETEST_CHECKPOINT -> {
                PretestCheckpointCard(
                    lessonTitle = activeLesson.title,
                    correctCount = pretestCorrectCount,
                    totalCount = pretestQuestions.size,
                    onSkipAndMaster = {
                        recordAndAdvanceLesson(
                            customStars = 3,
                            customAccuracy = 1f,
                            customMinutes = 4,
                            customXp = 50
                        )
                    },
                    onStartFastTrack = {
                        fastTrackTriggered = true
                        val trimmedPractice = activeLesson.practiceQuestions.take(2)
                        questionQueue.clear()
                        questionQueue.add(QueuedQuestionItem(activeLesson.guidedQuestion, isGuided = true))
                        trimmedPractice.forEach { pq ->
                            questionQueue.add(QueuedQuestionItem(pq, isGuided = false))
                        }
                        stage = when {
                            hasWatchExample -> LessonStage.WATCH_EXAMPLE
                            activeLesson.teachSteps.isNotEmpty() -> {
                                teachStepIndex = activeLesson.teachSteps.lastIndex
                                LessonStage.TEACH
                            }
                            else -> LessonStage.PRACTICE
                        }
                    },
                    onStartFullLesson = {
                        teachStepIndex = 0
                        stage = when {
                            hasWatchExample -> LessonStage.WATCH_EXAMPLE
                            activeLesson.teachSteps.isNotEmpty() -> LessonStage.TEACH
                            else -> LessonStage.PRACTICE
                        }
                    },
                    modifier = Modifier.weight(1f)
                )
            }

            // STAGE 0.5: HANDS-FREE WATCH-FIRST WORKED EXAMPLE AT LESSON BEGINNING!
            LessonStage.WATCH_EXAMPLE -> {
                WatchFirstWorkedExampleView(
                    lessonTitle = activeLesson.title,
                    exampleTitle = activeLesson.watchExampleTitle.ifBlank { "Watch Milo Solve One First" },
                    steps = activeLesson.watchExampleSteps,
                    ixlUrl = activeLesson.ixlUrl,
                    onOpenIxl = { openIxlUrl(context, activeLesson.ixlUrl, activeLesson.ixlSkillName) },
                    onDoneWatching = {
                        stage = if (activeLesson.teachSteps.isNotEmpty()) {
                            LessonStage.TEACH
                        } else {
                            LessonStage.PRACTICE
                        }
                    },
                    modifier = Modifier.weight(1f)
                )
            }

            // STAGE 1: Interactive Teach Steps with Milo Speech Bubbles
            LessonStage.TEACH -> {
                val step = activeLesson.teachSteps[teachStepIndex.coerceIn(0, activeLesson.teachSteps.lastIndex)]
                TeachStepContent(
                    lessonTitle = activeLesson.title,
                    standardCode = activeLesson.standardCode,
                    miloTipSpeech = if (teachStepIndex == 0) activeLesson.miloTipSpeech else "",
                    ixlUrl = activeLesson.ixlUrl,
                    onOpenIxl = { openIxlUrl(context, activeLesson.ixlUrl, activeLesson.ixlSkillName) },
                    step = step,
                    stepNumber = teachStepIndex + 1,
                    totalSteps = activeLesson.teachSteps.size,
                    onPrevious = {
                        if (teachStepIndex > 0) {
                            teachStepIndex -= 1
                        } else if (hasWatchExample) {
                            stage = LessonStage.WATCH_EXAMPLE
                        }
                    },
                    onNext = {
                        if (teachStepIndex + 1 < activeLesson.teachSteps.size) {
                            teachStepIndex += 1
                        } else {
                            stage = LessonStage.PRACTICE
                        }
                    },
                    modifier = Modifier.weight(1f)
                )
            }

            // STAGE 2 & 3: Try + Master Practice Queue (isAssessmentTest = FALSE -> Show Me How Always Visible!)
            LessonStage.PRACTICE -> {
                if (currentItem != null) {
                    val question = currentItem.question
                    val workspaceState = rememberQuestionWorkspaceState(question.id)
                    val scrollState = rememberScrollState()

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(scrollState)
                            .padding(horizontal = 16.dp, vertical = 14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        // Workspace Chips: Scientific Calc (if allowed) + Scratchpad + IXL ↗
                        val practiceAllowCalc = question.allowCalculator && activeLesson.allowCalculator
                        WorkspaceToolbarRow(
                            workspaceState = workspaceState,
                            allowCalculator = practiceAllowCalc,
                            ixlUrl = activeLesson.ixlUrl,
                            onOpenIxl = { openIxlUrl(context, activeLesson.ixlUrl, activeLesson.ixlSkillName) }
                        )
                        ActiveWorkspacePanelHost(
                            workspaceState = workspaceState,
                            questionPrompt = question.prompt,
                            lessonTitle = activeLesson.title,
                            allowCalculator = practiceAllowCalc,
                            onSaveDrawing = { viewModel.saveDrawingToCollection(it) }
                        )

                        // Trouble Detector: Supportive IXL & Show-Me-How Recommendation Card when >= 2 wrong!
                        if (wrongAttemptsInLesson >= 2 && feedback == AnswerFeedback.NONE) {
                            IxlTroubleRecommendationCard(
                                ixlSkillName = activeLesson.ixlSkillName.ifBlank { activeLesson.title },
                                onOpenIxl = { openIxlUrl(context, activeLesson.ixlUrl, activeLesson.ixlSkillName) },
                                onOpenShowMeHow = { showMeHowQuestion = question }
                            )
                        }

                        if (fastTrackTriggered) {
                            TactileCard(
                                containerColor = palette.emeraldSoft,
                                borderColor = palette.emerald,
                                lipColor = palette.emeraldLip,
                                cornerRadius = 16.dp,
                                contentPadding = PaddingValues(12.dp)
                            ) {
                                Text(
                                    text = "FAST-TRACK ACTIVE • Skipping redundant drills straight to Mastery!",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = palette.emeraldText
                                )
                            }
                        }

                        if (currentItem.isRequeuedRetry) {
                            Surface(
                                shape = CircleShape,
                                color = palette.amberSoft
                            ) {
                                Text(
                                    text = "MASTERY RE-TRY • YOU'VE GOT THIS",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = palette.amberText,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }

                        key(question.id, attemptSerial) {
                            QuestionInteractiveBody(
                                question = question,
                                primaryInput = primaryInput,
                                onPrimaryChange = { if (feedback == AnswerFeedback.NONE) primaryInput = it },
                                secondaryInput = secondaryInput,
                                onSecondaryChange = { if (feedback == AnswerFeedback.NONE) secondaryInput = it },
                                activeMultipartTab = activeMultipartTab,
                                onMultipartTabChange = { activeMultipartTab = it },
                                feedback = feedback,
                                allowHints = true,
                                hintStage = hintStage,
                                onAdvanceHint = { hintStage = (hintStage + 1).coerceAtMost(2) }
                            )
                        }

                        when (feedback) {
                            AnswerFeedback.NONE -> {
                                val readyToCheck = isAnswerReady(question, primaryInput, secondaryInput)
                                val checkLabel = if (question.kind == QuestionKind.COORDINATE_TAP && primaryInput.isNotBlank()) {
                                    "Submit ($primaryInput)"
                                } else {
                                    "Check Answer"
                                }

                                // Action Row: Always-Available "Show Me How" (!isAssessmentTest) + "Check Answer"
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    TactileButton(
                                        text = "Show Me How",
                                        onClick = { showMeHowQuestion = question },
                                        containerColor = palette.cardSurface,
                                        lipColor = palette.cardLip,
                                        borderColor = palette.cobalt,
                                        contentColor = palette.cobaltText,
                                        cornerRadius = 14.dp,
                                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 13.dp),
                                        modifier = Modifier.weight(0.42f)
                                    )

                                    TactileButton(
                                        text = checkLabel,
                                        enabled = readyToCheck,
                                        containerColor = palette.emerald,
                                        lipColor = palette.emeraldLip,
                                        cornerRadius = 14.dp,
                                        modifier = Modifier.weight(0.58f),
                                        onClick = {
                                            val isFirstAttempt = question.id !in seenQuestionIds
                                            if (isFirstAttempt) {
                                                seenQuestionIds.add(question.id)
                                            }

                                            val correct = viewModel.checkAnswer(
                                                question = question,
                                                primary = primaryInput,
                                                secondary = secondaryInput.ifBlank { null }
                                            )

                                            if (correct) {
                                                haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                                feedback = AnswerFeedback.CORRECT
                                                combo += 1
                                                if (combo > maxCombo) maxCombo = combo

                                                if (isFirstAttempt) {
                                                    firstTryCorrectIds.add(question.id)
                                                    firstTryStreak += 1
                                                    val remainingUnseen = questionQueue
                                                        .drop(queueCursor + 1)
                                                        .filter { !it.isRequeuedRetry }
                                                    if (firstTryStreak >= 4 && !fastTrackTriggered && remainingUnseen.size >= 2) {
                                                        fastTrackTriggered = true
                                                        val retries = questionQueue.drop(queueCursor + 1).filter { it.isRequeuedRetry }
                                                        val finalMastery = remainingUnseen.last()
                                                        while (questionQueue.size > queueCursor + 1) {
                                                            questionQueue.removeAt(questionQueue.lastIndex)
                                                        }
                                                        questionQueue.add(finalMastery)
                                                        questionQueue.addAll(retries)
                                                    }
                                                }
                                            } else {
                                                feedback = AnswerFeedback.WRONG
                                                wrongAttemptsInLesson += 1
                                                combo = 0
                                                firstTryStreak = 0
                                                questionQueue.add(
                                                    QueuedQuestionItem(
                                                        question = question,
                                                        isGuided = false,
                                                        isRequeuedRetry = true
                                                    )
                                                )
                                            }
                                        }
                                    )
                                }
                            }

                            AnswerFeedback.CORRECT -> {
                                CorrectFeedbackBanner(
                                    combo = combo,
                                    onContinue = {
                                        if (queueCursor + 1 < questionQueue.size) {
                                            queueCursor += 1
                                            attemptSerial += 1
                                        } else {
                                            recordAndAdvanceLesson()
                                        }
                                    }
                                )
                            }

                            AnswerFeedback.WRONG -> {
                                NoLockoutWalkthroughCard(
                                    question = question,
                                    isRequeued = true,
                                    ixlSkillName = activeLesson.ixlSkillName,
                                    onOpenIxl = { openIxlUrl(context, activeLesson.ixlUrl, activeLesson.ixlSkillName) },
                                    onContinue = {
                                        if (queueCursor + 1 < questionQueue.size) {
                                            queueCursor += 1
                                            attemptSerial += 1
                                        } else {
                                            recordAndAdvanceLesson()
                                        }
                                    }
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))
                    }
                }
            }
        }
    }
}

// ============================================================================
// HANDS-FREE BEGINNING-OF-LESSON WATCH-FIRST WORKED EXAMPLE VIEW
// ============================================================================
@Composable
private fun WatchFirstWorkedExampleView(
    lessonTitle: String,
    exampleTitle: String,
    steps: List<WatchExampleStep>,
    ixlUrl: String,
    onOpenIxl: () -> Unit,
    onDoneWatching: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    var revealedCount by remember(steps) { mutableIntStateOf(1) }
    var isPlaying by remember { mutableStateOf(true) }

    LaunchedEffect(isPlaying, revealedCount, steps.size) {
        if (isPlaying && revealedCount < steps.size) {
            delay(3200L)
            revealedCount += 1
        } else if (revealedCount >= steps.size) {
            isPlaying = false
        }
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = CircleShape,
                color = palette.cobaltSoft
            ) {
                Text(
                    text = "WATCH FIRST • HANDS-FREE EXAMPLE",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText,
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                )
            }

            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Surface(
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable {
                            if (revealedCount >= steps.size) {
                                revealedCount = 1
                                isPlaying = true
                            } else {
                                isPlaying = !isPlaying
                            }
                        },
                    shape = CircleShape,
                    color = palette.subtleSurface,
                    border = BorderStroke(1.dp, palette.cardBorder)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = when {
                                revealedCount >= steps.size -> Icons.Rounded.Replay
                                isPlaying -> Icons.Rounded.Pause
                                else -> Icons.Rounded.PlayArrow
                            },
                            contentDescription = null,
                            tint = palette.textPrimary,
                            modifier = Modifier.size(15.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = when {
                                revealedCount >= steps.size -> "Replay"
                                isPlaying -> "Pause"
                                else -> "Play"
                            },
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = palette.textPrimary
                        )
                    }
                }

                if (ixlUrl.isNotBlank()) {
                    Surface(
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable { onOpenIxl() },
                        shape = CircleShape,
                        color = palette.emeraldSoft,
                        border = BorderStroke(1.dp, palette.emerald)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "IXL",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.emeraldText
                            )
                            Spacer(modifier = Modifier.width(2.dp))
                            Icon(
                                imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
                                contentDescription = null,
                                tint = palette.emeraldText,
                                modifier = Modifier.size(12.dp)
                            )
                        }
                    }
                }
            }
        }

        MiloMascot(
            mood = MiloMood.TEACHING,
            size = 66.dp,
            speechTitle = lessonTitle.uppercase(),
            speechBubble = "$exampleTitle — Sit back and watch how I solve this step-by-step before you try!"
        )

        // Progressive Watch-First Step Stack
        steps.take(revealedCount.coerceIn(1, steps.size)).forEachIndexed { idx, wStep ->
            val isLatest = idx == revealedCount - 1
            TactileCard(
                containerColor = if (isLatest) palette.cobaltSoft else palette.cardSurface,
                borderColor = if (isLatest) palette.cobalt else palette.cardBorder,
                lipColor = if (isLatest) palette.cobaltLip else palette.cardLip,
                cornerRadius = 18.dp,
                lipHeight = if (isLatest) 4.dp else 2.dp,
                contentPadding = PaddingValues(14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "STEP ${idx + 1} OF ${steps.size}",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                    if (!wStep.highlightNote.isNullOrBlank()) {
                        Surface(
                            shape = CircleShape,
                            color = palette.amberSoft
                        ) {
                            Text(
                                text = wStep.highlightNote,
                                style = MaterialTheme.typography.labelSmall,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.ExtraBold,
                                color = palette.amberText,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(6.dp))

                Text(
                    text = wStep.mathLine,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 16.sp,
                    color = palette.textPrimary
                )

                Spacer(modifier = Modifier.height(8.dp))

                MiloSpeechBubble(
                    text = wStep.coachSpeech,
                    mood = MiloMood.TEACHING
                )
            }
        }

        if (revealedCount < steps.size) {
            TactileButton(
                text = "Reveal Next Step (${revealedCount + 1}/${steps.size})",
                onClick = { revealedCount += 1 },
                containerColor = palette.cardSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cobalt,
                contentColor = palette.cobaltText,
                modifier = Modifier.fillMaxWidth()
            )
        }

        TactileButton(
            text = "Ready — Let's Go!",
            onClick = onDoneWatching,
            containerColor = palette.emerald,
            lipColor = palette.emeraldLip,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

// ============================================================================
// UNLIMITED RAPID-FIRE MODE RUNNER (isAssessmentTest = FALSE!)
// ============================================================================
@Composable
private fun UnlimitedModeRunner(
    unitFilter: Int?,
    uiState: MiloUiState,
    viewModel: MiloViewModel,
    onExit: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val haptic = LocalHapticFeedback.current

    val excludeIds = remember { mutableStateListOf<String>() }
    var seedCounter by remember { mutableIntStateOf(0) }
    var currentQ by remember {
        mutableStateOf(
            viewModel.nextUnlimitedQuestion(
                unitFilter = unitFilter,
                excludeIds = emptySet(),
                seedCounter = 0
            )
        )
    }

    var questionsAnswered by remember { mutableIntStateOf(0) }
    var correctCount by remember { mutableIntStateOf(0) }
    var combo by remember { mutableIntStateOf(0) }
    var maxCombo by remember { mutableIntStateOf(0) }
    val lessonCorrect = remember { mutableStateMapOf<String, Int>() }
    val lessonTotal = remember { mutableStateMapOf<String, Int>() }
    val startMillis = remember { System.currentTimeMillis() }

    var primaryInput by remember(seedCounter) { mutableStateOf("") }
    var secondaryInput by remember(seedCounter) { mutableStateOf("") }
    var activeMultipartTab by remember(seedCounter) { mutableIntStateOf(0) }
    var hintStage by remember(seedCounter) { mutableIntStateOf(0) }
    var feedback by remember(seedCounter) { mutableStateOf(AnswerFeedback.NONE) }
    var showMeHowOpen by remember { mutableStateOf(false) }
    var isSummaryOpen by remember { mutableStateOf(false) }

    val matchingLesson = remember(currentQ.lessonId, uiState.units) {
        uiState.units.flatMap { it.lessons }.firstOrNull { it.id == currentQ.lessonId }
    }

    if (showMeHowOpen) {
        ShowMeHowWalkthroughSheet(
            question = currentQ,
            ixlSkillName = matchingLesson?.ixlSkillName ?: "IXL Grade 6 Math",
            ixlUrl = matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-6",
            onDismiss = { showMeHowOpen = false }
        )
    }

    if (isSummaryOpen) {
        val accPct = if (questionsAnswered > 0) {
            ((correctCount.toFloat() / questionsAnswered.toFloat()) * 100f).roundToInt()
        } else 100
        SessionCompletionSummary(
            headline = "Unlimited Session Claimed!",
            subtitle = "You solved $correctCount of $questionsAnswered rapid-fire questions!",
            earnedStars = if (accPct >= 80) 3 else 2,
            xpEarned = correctCount * 8 + (maxCombo * 3),
            accuracyPercent = accPct,
            maxCombo = maxCombo,
            milestonesBand = null,
            testOutPassed = null,
            uiState = uiState,
            primaryCtaLabel = "Back to Practice Hub",
            onPrimaryCta = onExit,
            modifier = modifier
        )
        return
    }

    fun finishUnlimitedAndClaim() {
        if (questionsAnswered > 0) {
            val elapsedMin = (((System.currentTimeMillis() - startMillis) / 60_000L).toInt()).coerceAtLeast(2)
            val accMap = lessonTotal.mapValues { (lid, tot) ->
                (lessonCorrect[lid] ?: 0).toFloat() / tot.coerceAtLeast(1).toFloat()
            }
            viewModel.recordUnlimitedSession(
                questionsAnswered = questionsAnswered,
                correctCount = correctCount,
                minutesSpent = elapsedMin,
                lessonAccuracies = accMap
            )
            isSummaryOpen = true
        } else {
            onExit()
        }
    }

    val workspaceState = rememberQuestionWorkspaceState("${currentQ.id}_$seedCounter")

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        Surface(color = palette.cardSurface, modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { finishUnlimitedAndClaim() }, modifier = Modifier.size(34.dp)) {
                        Icon(Icons.Rounded.Close, contentDescription = "End", tint = palette.textMuted)
                    }
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = "UNLIMITED • $correctCount/$questionsAnswered",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText
                    )
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ComboPill(comboCount = combo)
                    Surface(
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable { finishUnlimitedAndClaim() },
                        shape = CircleShape,
                        color = palette.emeraldSoft,
                        border = BorderStroke(1.dp, palette.emerald)
                    ) {
                        Text(
                            text = "End & Claim",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.emeraldText,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                        )
                    }
                }
            }
        }
        HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            val unlimitedAllowCalc = currentQ.allowCalculator && (matchingLesson?.allowCalculator != false)
            WorkspaceToolbarRow(
                workspaceState = workspaceState,
                allowCalculator = unlimitedAllowCalc,
                ixlUrl = matchingLesson?.ixlUrl,
                onOpenIxl = {
                    openIxlUrl(
                        context,
                        matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-7",
                        matchingLesson?.ixlSkillName
                    )
                }
            )
            ActiveWorkspacePanelHost(
                workspaceState = workspaceState,
                questionPrompt = currentQ.prompt,
                lessonTitle = matchingLesson?.title ?: "Unlimited Rapid-Fire",
                allowCalculator = unlimitedAllowCalc,
                onSaveDrawing = { viewModel.saveDrawingToCollection(it) }
            )

            key(currentQ.id, seedCounter) {
                QuestionInteractiveBody(
                    question = currentQ,
                    primaryInput = primaryInput,
                    onPrimaryChange = { if (feedback == AnswerFeedback.NONE) primaryInput = it },
                    secondaryInput = secondaryInput,
                    onSecondaryChange = { if (feedback == AnswerFeedback.NONE) secondaryInput = it },
                    activeMultipartTab = activeMultipartTab,
                    onMultipartTabChange = { activeMultipartTab = it },
                    feedback = feedback,
                    allowHints = true,
                    hintStage = hintStage,
                    onAdvanceHint = { hintStage = (hintStage + 1).coerceAtMost(2) }
                )
            }

            when (feedback) {
                AnswerFeedback.NONE -> {
                    val ready = isAnswerReady(currentQ, primaryInput, secondaryInput)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        TactileButton(
                            text = "Show Me How",
                            onClick = { showMeHowOpen = true },
                            containerColor = palette.cardSurface,
                            lipColor = palette.cardLip,
                            borderColor = palette.cobalt,
                            contentColor = palette.cobaltText,
                            cornerRadius = 14.dp,
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 13.dp),
                            modifier = Modifier.weight(0.42f)
                        )
                        TactileButton(
                            text = "Check Answer",
                            enabled = ready,
                            containerColor = palette.cobalt,
                            lipColor = palette.cobaltLip,
                            cornerRadius = 14.dp,
                            modifier = Modifier.weight(0.58f),
                            onClick = {
                                questionsAnswered += 1
                                if (currentQ.lessonId.isNotBlank()) {
                                    lessonTotal[currentQ.lessonId] = (lessonTotal[currentQ.lessonId] ?: 0) + 1
                                }
                                val ok = viewModel.checkAnswer(
                                    question = currentQ,
                                    primary = primaryInput,
                                    secondary = secondaryInput.ifBlank { null }
                                )
                                if (ok) {
                                    haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                    correctCount += 1
                                    if (currentQ.lessonId.isNotBlank()) {
                                        lessonCorrect[currentQ.lessonId] = (lessonCorrect[currentQ.lessonId] ?: 0) + 1
                                    }
                                    combo += 1
                                    if (combo > maxCombo) maxCombo = combo
                                    feedback = AnswerFeedback.CORRECT
                                } else {
                                    combo = 0
                                    feedback = AnswerFeedback.WRONG
                                }
                            }
                        )
                    }
                }
                AnswerFeedback.CORRECT -> {
                    CorrectFeedbackBanner(
                        combo = combo,
                        onContinue = {
                            excludeIds.add(currentQ.id)
                            seedCounter += 1
                            currentQ = viewModel.nextUnlimitedQuestion(
                                unitFilter = unitFilter,
                                excludeIds = excludeIds.toSet(),
                                seedCounter = seedCounter
                            )
                        }
                    )
                }
                AnswerFeedback.WRONG -> {
                    NoLockoutWalkthroughCard(
                        question = currentQ,
                        isRequeued = false,
                        ixlSkillName = matchingLesson?.ixlSkillName.orEmpty(),
                        onOpenIxl = {
                            openIxlUrl(
                                context,
                                matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-7",
                                matchingLesson?.ixlSkillName
                            )
                        },
                        onContinue = {
                            excludeIds.add(currentQ.id)
                            seedCounter += 1
                            currentQ = viewModel.nextUnlimitedQuestion(
                                unitFilter = unitFilter,
                                excludeIds = excludeIds.toSet(),
                                seedCounter = seedCounter
                            )
                        }
                    )
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
        }
    }
}

// ============================================================================
// 2. ASSESSMENT & PRACTICE RUNNER (Enforces isAssessmentTest Strictly!)
// ============================================================================
@Composable
private fun AssessmentRunner(
    title: String,
    badgeText: String,
    questions: List<MathQuestion>,
    isAssessmentTest: Boolean,
    isTestOut: Boolean,
    testOutUnit: UnitSpec?,
    miniTestUnit: UnitSpec?,
    isWeeklyCumulative: Boolean,
    isMilestonesExam: Boolean,
    uiState: MiloUiState,
    viewModel: MiloViewModel,
    onSwitchSession: (PlayerSession) -> Unit,
    onExit: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val haptic = LocalHapticFeedback.current

    if (questions.isEmpty()) {
        LaunchedEffect(Unit) { onExit() }
        return
    }

    val sessionQuestions = remember(questions) {
        DynamicQuestionMutator.randomizeSessionQuestions(questions)
    }
    var qIndex by remember { mutableIntStateOf(0) }
    var combo by remember { mutableIntStateOf(0) }
    var maxCombo by remember { mutableIntStateOf(0) }
    var earnedPoints by remember { mutableIntStateOf(0) }
    var totalPointsPossible by remember { mutableIntStateOf(0) }
    var wrongCount by remember { mutableIntStateOf(0) }
    val perUnitCorrect = remember { mutableStateMapOf<Int, Int>() }
    val perUnitTotal = remember { mutableStateMapOf<Int, Int>() }
    val perDomainEarned = remember { mutableStateMapOf<Domain, Int>() }
    val perDomainTotal = remember { mutableStateMapOf<Domain, Int>() }
    val missedLessonIds = remember { mutableStateListOf<String>() }
    val missedUnitIds = remember { mutableStateListOf<Int>() }
    val startMillis = remember { System.currentTimeMillis() }

    var primaryInput by remember(qIndex) { mutableStateOf("") }
    var secondaryInput by remember(qIndex) { mutableStateOf("") }
    var activeMultipartTab by remember(qIndex) { mutableIntStateOf(0) }
    var hintStage by remember(qIndex) { mutableIntStateOf(0) }
    var feedback by remember(qIndex) { mutableStateOf(AnswerFeedback.NONE) }
    var isCompleted by remember { mutableStateOf(false) }
    var showMeHowQuestion by remember { mutableStateOf<MathQuestion?>(null) }

    val currentQuestion = sessionQuestions[qIndex.coerceIn(0, sessionQuestions.lastIndex)]
    val matchingLesson = remember(currentQuestion.lessonId, uiState.units) {
        uiState.units.flatMap { it.lessons }.firstOrNull { it.id == currentQuestion.lessonId }
    }

    val activeShowMeHow = showMeHowQuestion
    if (!isAssessmentTest && activeShowMeHow != null) {
        ShowMeHowWalkthroughSheet(
            question = activeShowMeHow,
            ixlSkillName = matchingLesson?.ixlSkillName ?: "IXL Grade 6 Math",
            ixlUrl = matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-6",
            onDismiss = { showMeHowQuestion = null }
        )
    }

    if (isCompleted) {
        val pct = if (totalPointsPossible > 0) {
            ((earnedPoints.toFloat() / totalPointsPossible.toFloat()) * 100f).roundToInt()
        } else 0

        if (isMilestonesExam) {
            MilestonesDiagnosticLoopSummary(
                scorePercent = pct,
                xpEarned = 60 + earnedPoints * 3,
                maxCombo = maxCombo,
                missedLessonIds = missedLessonIds.toSet(),
                missedUnitIds = missedUnitIds.toSet(),
                domainEarned = perDomainEarned.toMap(),
                domainTotal = perDomainTotal.toMap(),
                uiState = uiState,
                onFixWeakTopicsAndRetest = {
                    val remLessons = viewModel.buildRemediationLessons(
                        missedLessonIds = missedLessonIds.toSet(),
                        missedUnitIds = missedUnitIds.toSet()
                    )
                    if (remLessons.isNotEmpty()) {
                        onSwitchSession(
                            PlayerSession.LessonQueue(
                                lessons = remLessons,
                                isDailySession = false,
                                isMilestonesRemediation = true
                            )
                        )
                    } else {
                        onSwitchSession(
                            PlayerSession.MilestonesExam(
                                questions = viewModel.buildTargetedMilestonesQuestions(),
                                isTargetedRetest = true
                            )
                        )
                    }
                },
                onPracticeFreshQuestions = {
                    val nextQs = if (pct < 100 && missedUnitIds.isNotEmpty()) {
                        viewModel.buildTargetedMilestonesQuestions()
                    } else {
                        viewModel.buildMilestonesExamQuestions()
                    }
                    onSwitchSession(
                        PlayerSession.MilestonesExam(
                            questions = nextQs,
                            isTargetedRetest = pct < 100
                        )
                    )
                },
                onFinish = onExit,
                modifier = modifier
            )
            return
        }

        val stars = when {
            pct >= 85 -> 3
            pct >= 68 -> 2
            pct >= 50 -> 1
            else -> 0
        }
        val testOutPassed = if (isTestOut) pct >= 80 else null
        val xp = when {
            isTestOut && testOutPassed == true -> 80
            isWeeklyCumulative -> 40 + earnedPoints * 3
            else -> 30 + earnedPoints * 3
        }

        SessionCompletionSummary(
            headline = when {
                isTestOut && testOutPassed == true -> "Unit ${testOutUnit?.id} Tested Out!"
                isTestOut -> "Almost Tested Out ($pct%)"
                isWeeklyCumulative -> "Weekly Spiral Crushed!"
                !isAssessmentTest -> "Weak-Spot Practice Complete!"
                else -> "Mini-Test Complete!"
            },
            subtitle = title,
            earnedStars = if (isTestOut && testOutPassed == true) 3 else stars.coerceAtLeast(1),
            xpEarned = xp,
            accuracyPercent = pct,
            maxCombo = maxCombo,
            milestonesBand = null,
            testOutPassed = testOutPassed,
            uiState = uiState,
            primaryCtaLabel = "Continue to MiloMath",
            onPrimaryCta = onExit,
            modifier = modifier
        )
        return
    }

    fun submitAssessmentCompletion() {
        val pct = if (totalPointsPossible > 0) {
            ((earnedPoints.toFloat() / totalPointsPossible.toFloat()) * 100f).roundToInt()
        } else 0
        val elapsedMin = (((System.currentTimeMillis() - startMillis) / 60_000L).toInt())
            .coerceIn(if (isMilestonesExam) 15 else 6, 25)
        val xp = when {
            isMilestonesExam -> 60 + earnedPoints * 3
            isTestOut && pct >= 80 -> 80
            isWeeklyCumulative -> 40 + earnedPoints * 3
            else -> 30 + earnedPoints * 3
        }
        val breakdown = perUnitTotal.mapValues { (uId, tot) ->
            val corr = perUnitCorrect[uId] ?: 0
            (corr.toFloat() / tot.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
        }

        when {
            isTestOut && testOutUnit != null -> {
                viewModel.completeUnitTestOut(
                    unitId = testOutUnit.id,
                    passed = pct >= 80,
                    accuracy = pct / 100f,
                    minutesSpent = elapsedMin,
                    xpEarned = xp
                )
            }
            isMilestonesExam -> {
                viewModel.recordMilestonesAttempt(
                    scorePercent = pct,
                    missedLessonIds = missedLessonIds.toSet(),
                    missedUnitIds = missedUnitIds.toSet(),
                    unitBreakdown = breakdown,
                    minutesSpent = elapsedMin,
                    xpEarned = xp
                )
            }
            else -> {
                viewModel.completeQuiz(
                    unitId = miniTestUnit?.id,
                    isWeeklyCumulative = isWeeklyCumulative,
                    isMilestonesExam = false,
                    scorePercent = pct,
                    unitBreakdown = breakdown,
                    minutesSpent = elapsedMin,
                    xpEarned = xp
                )
            }
        }
        isCompleted = true
    }

    val workspaceState = rememberQuestionWorkspaceState(currentQuestion.id)

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
    ) {
        Surface(
            color = palette.cardSurface,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    IconButton(
                        onClick = onExit,
                        modifier = Modifier.size(34.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Close Test",
                            tint = palette.textMuted
                        )
                    }

                    Surface(
                        shape = CircleShape,
                        color = palette.cobaltSoft
                    ) {
                        Text(
                            text = "$badgeText • Q ${qIndex + 1}/${sessionQuestions.size}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }

                    if (combo > 0) {
                        ComboPill(comboCount = combo)
                    } else {
                        Spacer(modifier = Modifier.width(32.dp))
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                LessonSegmentedBar(
                    totalSegments = sessionQuestions.size,
                    completedSegments = qIndex,
                    activeSegmentIndex = qIndex
                )
            }
        }
        HorizontalDivider(thickness = 1.5.dp, color = palette.cardBorder)

        val scrollState = rememberScrollState()
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(scrollState)
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            val assessmentAllowCalc = currentQuestion.allowCalculator && (matchingLesson?.allowCalculator != false)
            WorkspaceToolbarRow(
                workspaceState = workspaceState,
                allowCalculator = assessmentAllowCalc,
                ixlUrl = if (!isAssessmentTest) matchingLesson?.ixlUrl else null,
                onOpenIxl = if (!isAssessmentTest) {
                    {
                        openIxlUrl(
                            context,
                            matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-7",
                            matchingLesson?.ixlSkillName
                        )
                    }
                } else null
            )
            ActiveWorkspacePanelHost(
                workspaceState = workspaceState,
                questionPrompt = currentQuestion.prompt,
                lessonTitle = title,
                allowCalculator = assessmentAllowCalc,
                onSaveDrawing = { viewModel.saveDrawingToCollection(it) }
            )

            if (!isAssessmentTest && wrongCount >= 2 && feedback == AnswerFeedback.NONE) {
                IxlTroubleRecommendationCard(
                    ixlSkillName = matchingLesson?.ixlSkillName ?: "IXL Skill Practice",
                    onOpenIxl = {
                        openIxlUrl(
                            context,
                            matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-7",
                            matchingLesson?.ixlSkillName
                        )
                    },
                    onOpenShowMeHow = { showMeHowQuestion = currentQuestion }
                )
            }

            key(currentQuestion.id, qIndex) {
                QuestionInteractiveBody(
                    question = currentQuestion,
                    primaryInput = primaryInput,
                    onPrimaryChange = { if (feedback == AnswerFeedback.NONE) primaryInput = it },
                    secondaryInput = secondaryInput,
                    onSecondaryChange = { if (feedback == AnswerFeedback.NONE) secondaryInput = it },
                    activeMultipartTab = activeMultipartTab,
                    onMultipartTabChange = { activeMultipartTab = it },
                    feedback = feedback,
                    allowHints = !isAssessmentTest,
                    hintStage = hintStage,
                    onAdvanceHint = { hintStage = (hintStage + 1).coerceAtMost(2) }
                )
            }

            when (feedback) {
                AnswerFeedback.NONE -> {
                    val ready = isAnswerReady(currentQuestion, primaryInput, secondaryInput)
                    val checkText = if (currentQuestion.kind == QuestionKind.COORDINATE_TAP && primaryInput.isNotBlank()) {
                        "Submit ($primaryInput)"
                    } else {
                        "Check Answer"
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // STRICT GUARD: Show Me How ONLY rendered when !isAssessmentTest!
                        if (!isAssessmentTest) {
                            TactileButton(
                                text = "Show Me How",
                                onClick = { showMeHowQuestion = currentQuestion },
                                containerColor = palette.cardSurface,
                                lipColor = palette.cardLip,
                                borderColor = palette.cobalt,
                                contentColor = palette.cobaltText,
                                cornerRadius = 14.dp,
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 13.dp),
                                modifier = Modifier.weight(0.42f)
                            )
                        }

                        TactileButton(
                            text = checkText,
                            enabled = ready,
                            containerColor = palette.cobalt,
                            lipColor = palette.cobaltLip,
                            cornerRadius = 14.dp,
                            modifier = Modifier.weight(if (!isAssessmentTest) 0.58f else 1f),
                            onClick = {
                                val pts = currentQuestion.points.coerceAtLeast(1)
                                totalPointsPossible += pts
                                perUnitTotal[currentQuestion.unitId] = (perUnitTotal[currentQuestion.unitId] ?: 0) + 1
                                perDomainTotal[currentQuestion.domain] = (perDomainTotal[currentQuestion.domain] ?: 0) + pts

                                val correct = viewModel.checkAnswer(
                                    question = currentQuestion,
                                    primary = primaryInput,
                                    secondary = secondaryInput.ifBlank { null }
                                )
                                if (correct) {
                                    haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                    earnedPoints += pts
                                    perUnitCorrect[currentQuestion.unitId] = (perUnitCorrect[currentQuestion.unitId] ?: 0) + 1
                                    perDomainEarned[currentQuestion.domain] = (perDomainEarned[currentQuestion.domain] ?: 0) + pts
                                    combo += 1
                                    if (combo > maxCombo) maxCombo = combo
                                    feedback = AnswerFeedback.CORRECT
                                } else {
                                    combo = 0
                                    wrongCount += 1
                                    if (currentQuestion.lessonId.isNotBlank() && currentQuestion.lessonId !in missedLessonIds) {
                                        missedLessonIds.add(currentQuestion.lessonId)
                                    }
                                    if (currentQuestion.unitId !in missedUnitIds) {
                                        missedUnitIds.add(currentQuestion.unitId)
                                    }
                                    feedback = AnswerFeedback.WRONG
                                }
                            }
                        )
                    }
                }

                AnswerFeedback.CORRECT -> {
                    CorrectFeedbackBanner(
                        combo = combo,
                        onContinue = {
                            if (qIndex + 1 < sessionQuestions.size) {
                                qIndex += 1
                            } else {
                                submitAssessmentCompletion()
                            }
                        }
                    )
                }

                AnswerFeedback.WRONG -> {
                    NoLockoutWalkthroughCard(
                        question = currentQuestion,
                        isRequeued = false,
                        ixlSkillName = if (!isAssessmentTest) matchingLesson?.ixlSkillName.orEmpty() else "",
                        onOpenIxl = if (!isAssessmentTest) {
                            {
                                openIxlUrl(
                                    context,
                                    matchingLesson?.ixlUrl ?: "https://www.ixl.com/math/grade-7",
                                    matchingLesson?.ixlSkillName
                                )
                            }
                        } else null,
                        onContinue = {
                            if (qIndex + 1 < sessionQuestions.size) {
                                qIndex += 1
                            } else {
                                submitAssessmentCompletion()
                            }
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))
        }
    }
}

// ============================================================================
// SHOW ME HOW MODAL SHEET + IXL TROUBLE RECOMMENDATION CARD
// ============================================================================
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ShowMeHowWalkthroughSheet(
    question: MathQuestion,
    ixlSkillName: String,
    ixlUrl: String,
    onDismiss: () -> Unit
) {
    val palette = MiloTheme.colors
    val context = LocalContext.current
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = palette.cardSurface,
        contentColor = palette.textPrimary
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp)
                .navigationBarsPadding(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MiloMascot(
                mood = MiloMood.TEACHING,
                size = 66.dp,
                speechTitle = "SHOW ME HOW • STEP-BY-STEP COACH",
                speechBubble = "Let's break down this exact problem together so you see how every move works!"
            )

            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                color = palette.subtleSurface,
                border = BorderStroke(1.dp, palette.cardBorder)
            ) {
                Text(
                    text = question.prompt,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = palette.textPrimary,
                    modifier = Modifier.padding(12.dp)
                )
            }

            question.stepByStepExplanation.forEachIndexed { idx, stepText ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .clip(CircleShape)
                            .background(palette.cobalt),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "${idx + 1}",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = Color.White
                        )
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = stepText,
                        style = MaterialTheme.typography.bodyMedium,
                        color = palette.textPrimary,
                        modifier = Modifier.weight(1f)
                    )
                }
                if (idx < question.stepByStepExplanation.lastIndex) {
                    HorizontalDivider(color = palette.cardBorder)
                }
            }

            if (ixlUrl.isNotBlank()) {
                TactileButton(
                    text = "Practice “${ixlSkillName.ifBlank { "This Skill" }}” on IXL ↗",
                    onClick = { openIxlUrl(context, ixlUrl, ixlSkillName) },
                    containerColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    cornerRadius = 14.dp,
                    modifier = Modifier.fillMaxWidth()
                )
            }

            TactileButton(
                text = "Got It — Back to Question",
                onClick = onDismiss,
                containerColor = palette.cobalt,
                lipColor = palette.cobaltLip,
                cornerRadius = 14.dp,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
private fun IxlTroubleRecommendationCard(
    ixlSkillName: String,
    onOpenIxl: () -> Unit,
    onOpenShowMeHow: () -> Unit
) {
    val palette = MiloTheme.colors
    TactileCard(
        containerColor = palette.amberSoft,
        borderColor = palette.amber,
        lipColor = palette.amberLip,
        cornerRadius = 18.dp,
        contentPadding = PaddingValues(13.dp)
    ) {
        MiloMascot(
            mood = MiloMood.TEACHING,
            size = 54.dp,
            speechTitle = "MILO COACH RECOMMENDATION",
            speechBubble = "Still feeling tricky? Tap Show Me How for a guided breakdown, or practice “$ixlSkillName” on IXL!"
        )
        Spacer(modifier = Modifier.height(10.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            TactileButton(
                text = "Show Me How",
                onClick = onOpenShowMeHow,
                containerColor = palette.cardSurface,
                lipColor = palette.cardLip,
                borderColor = palette.amber,
                contentColor = palette.textPrimary,
                cornerRadius = 11.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(vertical = 8.dp),
                modifier = Modifier.weight(1f)
            )
            TactileButton(
                text = "Open on IXL ↗",
                onClick = onOpenIxl,
                containerColor = palette.cobalt,
                lipColor = palette.cobaltLip,
                cornerRadius = 11.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(vertical = 8.dp),
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun PretestCheckpointCard(
    lessonTitle: String,
    correctCount: Int,
    totalCount: Int,
    onSkipAndMaster: () -> Unit,
    onStartFastTrack: () -> Unit,
    onStartFullLesson: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val wrongCount = (totalCount - correctCount).coerceAtLeast(0)
    val canSkip = wrongCount <= 1
    val perfectScore = correctCount >= totalCount
    val oneWrongSkip = canSkip && !perfectScore

    val mood = when {
        perfectScore -> MiloMood.CELEBRATING
        canSkip -> MiloMood.HYPED
        else -> MiloMood.TEACHING
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        MiloMascot(mood = mood, size = 96.dp)

        Surface(
            shape = CircleShape,
            color = when {
                perfectScore -> palette.emeraldSoft
                canSkip -> palette.cobaltSoft
                else -> palette.amberSoft
            }
        ) {
            Text(
                text = "PRETEST SCORE: $correctCount / $totalCount",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.ExtraBold,
                color = when {
                    perfectScore -> palette.emeraldText
                    canSkip -> palette.cobaltText
                    else -> palette.amberText
                },
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
            )
        }

        Text(
            text = when {
                perfectScore -> "You Already Know This Topic!"
                oneWrongSkip -> "Nice! You Passed the Skip Check!"
                else -> "More Than 1 Missed — Let's Learn It Together!"
            },
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary,
            textAlign = TextAlign.Center
        )

        Text(
            text = when {
                perfectScore -> "You went $correctCount/$totalCount on “$lessonTitle”! Skip ahead right now with 3★ & +25 Gems, or watch the full lesson anyway."
                oneWrongSkip -> "You only missed 1 on “$lessonTitle” ($correctCount/$totalCount)! You can skip ahead now, take a fast-track check, or do the full walkthrough."
                else -> "You got $wrongCount wrong on “$lessonTitle”, so skipping is locked. Milo will walk you through step by step!"
            },
            style = MaterialTheme.typography.bodyMedium,
            color = palette.textSecondary,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(6.dp))

        when {
            perfectScore -> {
                TactileButton(
                    text = "Skip & Master Lesson (3★ + 25 Gems)",
                    onClick = onSkipAndMaster,
                    containerColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "Still Watch & Do Full Lesson",
                    onClick = onStartFullLesson,
                    containerColor = palette.cardSurface,
                    lipColor = palette.cardLip,
                    borderColor = palette.cardBorder,
                    contentColor = palette.textPrimary,
                    modifier = Modifier.fillMaxWidth()
                )
            }
            oneWrongSkip -> {
                TactileButton(
                    text = "Skip & Master Lesson (3★ + 25 Gems)",
                    onClick = onSkipAndMaster,
                    containerColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "Start Fast-Track Lesson",
                    onClick = onStartFastTrack,
                    containerColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "Do Full Step-by-Step Lesson Instead",
                    onClick = onStartFullLesson,
                    containerColor = palette.cardSurface,
                    lipColor = palette.cardLip,
                    borderColor = palette.cardBorder,
                    contentColor = palette.textPrimary,
                    modifier = Modifier.fillMaxWidth()
                )
            }
            else -> {
                TactileButton(
                    text = "Watch Milo Solve One First",
                    onClick = onStartFullLesson,
                    containerColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
private fun MilestonesDiagnosticLoopSummary(
    scorePercent: Int,
    xpEarned: Int,
    maxCombo: Int,
    missedLessonIds: Set<String>,
    missedUnitIds: Set<Int>,
    domainEarned: Map<Domain, Int>,
    domainTotal: Map<Domain, Int>,
    uiState: MiloUiState,
    onFixWeakTopicsAndRetest: () -> Unit,
    onPracticeFreshQuestions: () -> Unit,
    onFinish: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val band = MilestonesBand.fromPercent(scorePercent)
    val unitTitleMap = remember(uiState.units) {
        uiState.units.associate { it.id to "Unit ${it.id}: ${it.title}" }
    }

    val isPerfect = scorePercent >= 100
    val isVeryGood = scorePercent in 90..99

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        MiloMascot(
            mood = when {
                isPerfect || isVeryGood -> MiloMood.CELEBRATING
                scorePercent >= 68 -> MiloMood.HYPED
                else -> MiloMood.TEACHING
            },
            size = 104.dp
        )

        StarRow(
            earnedStars = when {
                scorePercent >= 85 -> 3
                scorePercent >= 68 -> 2
                else -> 1
            },
            starSize = 34.dp
        )

        Text(
            text = when {
                isPerfect -> "100% PERFECT SCORE!"
                isVeryGood -> "Distinguished Mastery ($scorePercent%)!"
                else -> "Milestones Diagnostic: $scorePercent%"
            },
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary,
            textAlign = TextAlign.Center
        )

        Text(
            text = when {
                isPerfect -> "100% PERFECT SCORE! You're ready to crush East Cobb Milestones! Want to keep practicing fresh bonus questions, or wrap up?"
                isVeryGood -> "You're well into Distinguished Learner territory! Want to fix that last missed topic for 100%, practice fresh questions, or save & finish?"
                else -> "Milo pinpointed the exact topics that tripped you up. Let's learn those weak spots step-by-step right now and re-test until you hit 90%–100%!"
            },
            style = MaterialTheme.typography.bodyMedium,
            color = palette.textSecondary,
            textAlign = TextAlign.Center
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            SummaryStatTile("SCORE", "$scorePercent%", palette.cobaltText, Modifier.weight(1f))
            SummaryStatTile("XP EARNED", "+$xpEarned", palette.emeraldText, Modifier.weight(1f))
            SummaryStatTile("BEST STREAK", "${maxCombo}×", palette.amberText, Modifier.weight(1f))
        }

        TactileCard(
            borderColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            cornerRadius = 20.dp
        ) {
            Text(
                text = "GEORGIA MILESTONES READINESS BAND",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.cobaltText
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = band.label,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            MilestonesReadinessGauge(scorePercent = scorePercent)

            Spacer(modifier = Modifier.height(12.dp))
            HorizontalDivider(color = palette.cardBorder)
            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "OFFICIAL DOMAIN BREAKDOWN:",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textSecondary
            )
            Spacer(modifier = Modifier.height(4.dp))
            Domain.entries.forEach { dom ->
                val tot = domainTotal[dom] ?: 0
                if (tot > 0) {
                    val got = domainEarned[dom] ?: 0
                    val domPct = ((got.toFloat() / tot.toFloat()) * 100f).roundToInt()
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 2.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "${dom.code} • ${dom.title}",
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold,
                            color = palette.textPrimary
                        )
                        Text(
                            text = "$domPct%",
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = if (domPct >= 85) palette.emeraldText else palette.amberText
                        )
                    }
                }
            }
        }

        if (!isPerfect && missedUnitIds.isNotEmpty()) {
            TactileCard(
                containerColor = palette.amberSoft,
                borderColor = palette.amber,
                lipColor = palette.amberLip,
                cornerRadius = 18.dp
            ) {
                Text(
                    text = "TOPICS TO FIX UP (${missedUnitIds.size}):",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.amberText
                )
                Spacer(modifier = Modifier.height(4.dp))
                missedUnitIds.sorted().forEach { uid ->
                    Text(
                        text = "• ${unitTitleMap[uid] ?: "Unit $uid"}",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary
                    )
                }
            }
        }

        when {
            isPerfect -> {
                TactileButton(
                    text = "Keep Practicing Fresh Bonus Questions",
                    onClick = onPracticeFreshQuestions,
                    containerColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "All Done!",
                    onClick = onFinish,
                    containerColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    modifier = Modifier.fillMaxWidth()
                )
            }
            isVeryGood -> {
                TactileButton(
                    text = "Fix Last Missed Topic for 100% Perfect Score",
                    onClick = onFixWeakTopicsAndRetest,
                    containerColor = palette.amber,
                    lipColor = palette.amberLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "Keep Practicing Fresh Milestones Questions",
                    onClick = onPracticeFreshQuestions,
                    containerColor = palette.emerald,
                    lipColor = palette.emeraldLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "Finish & Save Score",
                    onClick = onFinish,
                    containerColor = palette.cardSurface,
                    lipColor = palette.cardLip,
                    borderColor = palette.cardBorder,
                    contentColor = palette.textPrimary,
                    modifier = Modifier.fillMaxWidth()
                )
            }
            else -> {
                TactileButton(
                    text = "Fix Weak Topics Now & Re-Test",
                    onClick = onFixWeakTopicsAndRetest,
                    containerColor = palette.cobalt,
                    lipColor = palette.cobaltLip,
                    modifier = Modifier.fillMaxWidth()
                )
                TactileButton(
                    text = "Save Score & Return Home",
                    onClick = onFinish,
                    containerColor = palette.cardSurface,
                    lipColor = palette.cardLip,
                    borderColor = palette.cardBorder,
                    contentColor = palette.textPrimary,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

// ============================================================================
// 3. TEACH STEP CARD WITH MILO SPEECH BUBBLES & IXL LINK
// ============================================================================
@Composable
private fun TeachStepContent(
    lessonTitle: String,
    standardCode: String,
    miloTipSpeech: String,
    ixlUrl: String,
    onOpenIxl: () -> Unit,
    step: TeachStep,
    stepNumber: Int,
    totalSteps: Int,
    onPrevious: () -> Unit,
    onNext: () -> Unit,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val scrollState = rememberScrollState()

    Column(
        modifier = modifier
            .fillMaxWidth()
            .verticalScroll(scrollState)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(8.dp),
                color = palette.cobaltSoft
            ) {
                Text(
                    text = "$standardCode • CONCEPT $stepNumber OF $totalSteps",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText,
                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                )
            }

            if (ixlUrl.isNotBlank()) {
                Surface(
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable { onOpenIxl() },
                    shape = CircleShape,
                    color = palette.emeraldSoft,
                    border = BorderStroke(1.dp, palette.emerald)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "IXL",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.emeraldText
                        )
                        Spacer(modifier = Modifier.width(3.dp))
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.OpenInNew,
                            contentDescription = "Open IXL",
                            tint = palette.emeraldText,
                            modifier = Modifier.size(12.dp)
                        )
                    }
                }
            }
        }

        MiloMascot(
            mood = MiloMood.TEACHING,
            size = 64.dp,
            speechTitle = lessonTitle.uppercase(),
            speechBubble = if (miloTipSpeech.isNotBlank()) {
                "${step.headline} — $miloTipSpeech"
            } else {
                step.headline
            }
        )

        TactileCard(
            cornerRadius = 20.dp,
            contentPadding = PaddingValues(16.dp)
        ) {
            Text(
                text = step.body,
                style = MaterialTheme.typography.bodyLarge,
                color = palette.textPrimary
            )

            val formulaText = step.highlightFormula
            if (!formulaText.isNullOrBlank()) {
                Spacer(modifier = Modifier.height(12.dp))
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp),
                    color = palette.cobaltSoft,
                    border = BorderStroke(1.5.dp, palette.cobalt)
                ) {
                    Text(
                        text = formulaText,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.cobaltText,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)
                    )
                }
            }
        }

        if (step.visualType != VisualToolType.NONE) {
            InteractiveMathVisual(
                visualType = step.visualType,
                visualConfig = step.visualConfig,
                isAnswerInput = false
            )
        }

        Spacer(modifier = Modifier.height(4.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            TactileButton(
                text = "Back",
                onClick = onPrevious,
                containerColor = palette.cardSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cardBorder,
                contentColor = palette.textPrimary,
                modifier = Modifier.weight(0.35f)
            )
            TactileButton(
                text = if (stepNumber < totalSteps) "Next Concept" else "Let's Try It!",
                onClick = onNext,
                containerColor = palette.cobalt,
                lipColor = palette.cobaltLip,
                modifier = Modifier.weight(0.65f)
            )
        }
    }
}

// ============================================================================
// 4. UNIFIED QUESTION BODY (All 5 QuestionKinds + Visuals + Hint Drawer)
// ============================================================================
@Composable
private fun QuestionInteractiveBody(
    question: MathQuestion,
    primaryInput: String,
    onPrimaryChange: (String) -> Unit,
    secondaryInput: String,
    onSecondaryChange: (String) -> Unit,
    activeMultipartTab: Int,
    onMultipartTabChange: (Int) -> Unit,
    feedback: AnswerFeedback,
    allowHints: Boolean,
    hintStage: Int,
    onAdvanceHint: () -> Unit
) {
    val palette = MiloTheme.colors
    val inputsEnabled = feedback == AnswerFeedback.NONE

    val isInequalityPick = remember(question.id) {
        question.correctAnswer.contains('<') ||
            question.correctAnswer.contains('>') ||
            question.correctAnswer.contains('≤') ||
            question.correctAnswer.contains('≥')
    }

    val effectiveVisual = when {
        question.visualType != VisualToolType.NONE -> question.visualType
        question.kind == QuestionKind.COORDINATE_TAP -> VisualToolType.COORDINATE_PLANE
        question.kind == QuestionKind.NUMBER_LINE_PICK -> {
            if (isInequalityPick) VisualToolType.NUMBER_LINE_INEQUALITY else VisualToolType.INTEGER_NUMBER_LINE
        }
        else -> VisualToolType.NONE
    }

    val visualFeedsAnswer = question.kind == QuestionKind.COORDINATE_TAP ||
        (question.kind == QuestionKind.NUMBER_LINE_PICK && question.choices.isEmpty())

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Surface(
            shape = RoundedCornerShape(6.dp),
            color = palette.cobaltSoft
        ) {
            Text(
                text = buildString {
                    append(question.standardCode)
                    if (effectiveVisual != VisualToolType.NONE) {
                        append(" • ")
                        append(effectiveVisual.name)
                    }
                },
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.cobaltText,
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
            )
        }

        if (question.points > 1 || question.kind == QuestionKind.MULTI_PART) {
            Surface(
                shape = CircleShape,
                color = palette.purpleSoft
            ) {
                Text(
                    text = "${question.points} PTS • MULTI-PART",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.purpleText,
                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                )
            }
        }
    }

    Text(
        text = question.prompt,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.ExtraBold,
        color = palette.textPrimary
    )

    if (effectiveVisual != VisualToolType.NONE) {
        InteractiveMathVisual(
            visualType = effectiveVisual,
            visualConfig = question.visualConfig,
            isAnswerInput = visualFeedsAnswer && inputsEnabled,
            isInequalityAnswer = isInequalityPick,
            currentInteractiveAnswer = primaryInput,
            onInteractiveAnswerChanged = { picked ->
                if (inputsEnabled) onPrimaryChange(picked)
            }
        )
    }

    when (question.kind) {
        QuestionKind.MULTIPLE_CHOICE -> {
            ChoiceOptionsList(
                choices = question.choices,
                selectedChoice = primaryInput,
                correctAnswer = question.correctAnswer,
                feedback = feedback,
                enabled = inputsEnabled,
                onSelect = onPrimaryChange
            )
        }

        QuestionKind.NUMERIC_INPUT -> {
            MathKeypad(
                currentValue = primaryInput,
                onValueChange = onPrimaryChange,
                enabled = inputsEnabled
            )
        }

        QuestionKind.COORDINATE_TAP -> {
            TactileCard(
                containerColor = if (primaryInput.isNotBlank()) palette.cobaltSoft else palette.subtleSurface,
                borderColor = if (primaryInput.isNotBlank()) palette.cobalt else palette.cardBorder,
                cornerRadius = 14.dp,
                contentPadding = PaddingValues(12.dp)
            ) {
                Text(
                    text = if (primaryInput.isNotBlank()) {
                        "Plotted Ordered Pair: ($primaryInput)"
                    } else {
                        "Tap or drag directly on the 4-quadrant coordinate plane above to plot your point."
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = if (primaryInput.isNotBlank()) palette.cobaltText else palette.textSecondary,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        QuestionKind.NUMBER_LINE_PICK -> {
            if (question.choices.isNotEmpty()) {
                ChoiceOptionsList(
                    choices = question.choices,
                    selectedChoice = primaryInput,
                    correctAnswer = question.correctAnswer,
                    feedback = feedback,
                    enabled = inputsEnabled,
                    onSelect = onPrimaryChange
                )
            } else {
                TactileCard(
                    containerColor = if (primaryInput.isNotBlank()) palette.cobaltSoft else palette.subtleSurface,
                    borderColor = if (primaryInput.isNotBlank()) palette.cobalt else palette.cardBorder,
                    cornerRadius = 14.dp,
                    contentPadding = PaddingValues(12.dp)
                ) {
                    Text(
                        text = if (primaryInput.isNotBlank()) {
                            "Your Number Line Graph: $primaryInput"
                        } else {
                            "Tap a number on the line above and set Open/Closed + Shade Direction."
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = if (primaryInput.isNotBlank()) palette.cobaltText else palette.textSecondary,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }

        QuestionKind.MULTI_PART -> {
            TactileCard(
                cornerRadius = 18.dp,
                contentPadding = PaddingValues(14.dp)
            ) {
                Text(
                    text = "PART A",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText
                )
                Spacer(modifier = Modifier.height(6.dp))
                if (question.choices.isNotEmpty()) {
                    ChoiceOptionsList(
                        choices = question.choices,
                        selectedChoice = primaryInput,
                        correctAnswer = question.correctAnswer,
                        feedback = feedback,
                        enabled = inputsEnabled,
                        onSelect = onPrimaryChange
                    )
                } else {
                    if (activeMultipartTab == 0) {
                        MathKeypad(
                            currentValue = primaryInput,
                            onValueChange = onPrimaryChange,
                            enabled = inputsEnabled,
                            placeholder = "Enter Part A answer..."
                        )
                    } else {
                        TactileButton(
                            text = if (primaryInput.isBlank()) "Tap to Enter Part A Answer" else "Part A: $primaryInput (Tap to Edit)",
                            onClick = { onMultipartTabChange(0) },
                            containerColor = palette.subtleSurface,
                            lipColor = palette.cardLip,
                            borderColor = palette.cobalt,
                            contentColor = palette.textPrimary,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))
                HorizontalDivider(color = palette.cardBorder)
                Spacer(modifier = Modifier.height(12.dp))

                Text(
                    text = "PART B",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.purpleText
                )
                val secPrompt = question.secondaryPrompt
                if (!secPrompt.isNullOrBlank()) {
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = secPrompt,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))

                if (question.secondaryChoices.isNotEmpty()) {
                    ChoiceOptionsList(
                        choices = question.secondaryChoices,
                        selectedChoice = secondaryInput,
                        correctAnswer = question.secondaryCorrectAnswer.orEmpty(),
                        feedback = feedback,
                        enabled = inputsEnabled,
                        onSelect = onSecondaryChange
                    )
                } else {
                    if (question.choices.isNotEmpty() || activeMultipartTab == 1) {
                        MathKeypad(
                            currentValue = secondaryInput,
                            onValueChange = onSecondaryChange,
                            enabled = inputsEnabled,
                            placeholder = "Enter Part B answer..."
                        )
                    } else {
                        TactileButton(
                            text = if (secondaryInput.isBlank()) "Tap to Enter Part B Answer" else "Part B: $secondaryInput (Tap to Edit)",
                            onClick = { onMultipartTabChange(1) },
                            containerColor = palette.subtleSurface,
                            lipColor = palette.cardLip,
                            borderColor = palette.purple,
                            contentColor = palette.textPrimary,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }
    }

    if (allowHints && inputsEnabled) {
        if (hintStage == 0) {
            Surface(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .clickable { onAdvanceHint() },
                shape = RoundedCornerShape(12.dp),
                color = palette.amberSoft,
                border = BorderStroke(1.5.dp, palette.amber)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.HelpOutline,
                        contentDescription = null,
                        tint = palette.amberText,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "Need a Quick Hint? (1 of 2)",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.amberText
                    )
                }
            }
        } else {
            TactileCard(
                containerColor = palette.amberSoft,
                borderColor = palette.amber,
                lipColor = palette.amberLip,
                cornerRadius = 16.dp,
                lipHeight = 4.dp,
                contentPadding = PaddingValues(13.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "PROGRESSIVE HINT ($hintStage OF 2)",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = palette.amberText
                    )
                    if (hintStage == 1 && question.hint2.isNotBlank()) {
                        Text(
                            text = "Unlock Hint 2 →",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = palette.cobaltText,
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .clickable { onAdvanceHint() }
                                .padding(horizontal = 6.dp, vertical = 2.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = question.hint1,
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = palette.textPrimary
                )
                if (hintStage >= 2 && question.hint2.isNotBlank()) {
                    Spacer(modifier = Modifier.height(6.dp))
                    HorizontalDivider(color = palette.amber.copy(alpha = 0.4f))
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = question.hint2,
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold,
                        color = palette.textPrimary
                    )
                }
            }
        }
    }
}

@Composable
private fun ChoiceOptionsList(
    choices: List<String>,
    selectedChoice: String,
    correctAnswer: String,
    feedback: AnswerFeedback,
    enabled: Boolean,
    onSelect: (String) -> Unit
) {
    val letters = listOf("A", "B", "C", "D", "E", "F")
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        choices.forEachIndexed { idx, choice ->
            val state = when (feedback) {
                AnswerFeedback.NONE -> {
                    if (selectedChoice == choice) ChoiceVisualState.SELECTED else ChoiceVisualState.IDLE
                }
                AnswerFeedback.CORRECT -> {
                    if (choice == correctAnswer || selectedChoice == choice) ChoiceVisualState.CORRECT else ChoiceVisualState.IDLE
                }
                AnswerFeedback.WRONG -> {
                    when {
                        choice == correctAnswer -> ChoiceVisualState.CORRECT
                        selectedChoice == choice -> ChoiceVisualState.WRONG
                        else -> ChoiceVisualState.IDLE
                    }
                }
            }
            ChoiceCardButton(
                badgeLabel = letters.getOrElse(idx) { "${idx + 1}" },
                text = choice,
                state = state,
                enabled = enabled,
                onClick = { onSelect(choice) }
            )
        }
    }
}

@Composable
private fun CorrectFeedbackBanner(
    combo: Int,
    onContinue: () -> Unit
) {
    val palette = MiloTheme.colors
    TactileCard(
        containerColor = palette.emeraldSoft,
        borderColor = palette.emerald,
        lipColor = palette.emeraldLip,
        cornerRadius = 20.dp,
        lipHeight = 4.dp,
        contentPadding = PaddingValues(16.dp)
    ) {
        MiloMascot(
            mood = MiloMood.CELEBRATING,
            size = 56.dp,
            speechTitle = if (combo >= 3) "${combo}× STREAK!" else "SPOT ON!",
            speechBubble = "Great math thinking — keep that momentum rolling!"
        )
        Spacer(modifier = Modifier.height(12.dp))
        TactileButton(
            text = "Continue",
            onClick = onContinue,
            containerColor = palette.emerald,
            lipColor = palette.emeraldLip,
            cornerRadius = 14.dp,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun NoLockoutWalkthroughCard(
    question: MathQuestion,
    isRequeued: Boolean,
    ixlSkillName: String = "",
    onOpenIxl: (() -> Unit)? = null,
    onContinue: () -> Unit
) {
    val palette = MiloTheme.colors

    TactileCard(
        containerColor = palette.cardSurface,
        borderColor = palette.coral,
        lipColor = palette.coralLip,
        cornerRadius = 22.dp,
        lipHeight = 5.dp,
        contentPadding = PaddingValues(16.dp)
    ) {
        MiloMascot(
            mood = MiloMood.TEACHING,
            size = 56.dp,
            speechTitle = "STEP-BY-STEP WALKTHROUGH",
            speechBubble = if (isRequeued) {
                "Not quite — let's walk through it together! We'll re-try this one at the end so you master it."
            } else {
                "Here is how to solve it step-by-step for next time!"
            }
        )

        Spacer(modifier = Modifier.height(12.dp))

        question.stepByStepExplanation.forEachIndexed { idx, line ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 5.dp),
                verticalAlignment = Alignment.Top
            ) {
                Box(
                    modifier = Modifier
                        .size(24.dp)
                        .clip(CircleShape)
                        .background(palette.cobalt),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "${idx + 1}",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )
                }
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = line,
                    style = MaterialTheme.typography.bodyMedium,
                    color = palette.textPrimary,
                    modifier = Modifier.weight(1f)
                )
            }
            if (idx < question.stepByStepExplanation.lastIndex) {
                HorizontalDivider(color = palette.cardBorder.copy(alpha = 0.6f))
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        val fullCorrect = if (question.kind == QuestionKind.MULTI_PART && !question.secondaryCorrectAnswer.isNullOrBlank()) {
            "Part A: ${question.correctAnswer}  •  Part B: ${question.secondaryCorrectAnswer}"
        } else {
            question.correctAnswer
        }

        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            color = palette.emeraldSoft
        ) {
            Text(
                text = "Correct Answer: $fullCorrect",
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.ExtraBold,
                color = palette.emeraldText,
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
            )
        }

        if (onOpenIxl != null && ixlSkillName.isNotBlank()) {
            Spacer(modifier = Modifier.height(8.dp))
            TactileButton(
                text = "Practice “$ixlSkillName” on IXL ↗",
                onClick = onOpenIxl,
                containerColor = palette.subtleSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cobalt,
                contentColor = palette.cobaltText,
                cornerRadius = 12.dp,
                lipHeight = 2.dp,
                contentPadding = PaddingValues(vertical = 9.dp),
                modifier = Modifier.fillMaxWidth()
            )
        }

        Spacer(modifier = Modifier.height(10.dp))

        TactileButton(
            text = if (isRequeued) "Got It — Re-Try at End" else "Got It — Next Question",
            onClick = onContinue,
            containerColor = palette.coral,
            lipColor = palette.coralLip,
            cornerRadius = 14.dp,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun SessionCompletionSummary(
    headline: String,
    subtitle: String,
    earnedStars: Int,
    xpEarned: Int,
    accuracyPercent: Int,
    maxCombo: Int,
    milestonesBand: MilestonesBand?,
    testOutPassed: Boolean?,
    uiState: MiloUiState,
    primaryCtaLabel: String,
    onPrimaryCta: () -> Unit,
    secondaryCtaLabel: String? = null,
    onSecondaryCta: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val palette = MiloTheme.colors
    val scrollState = rememberScrollState()

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(palette.background)
            .verticalScroll(scrollState)
            .padding(horizontal = 20.dp, vertical = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Spacer(modifier = Modifier.height(8.dp))

        MiloMascot(
            mood = if (testOutPassed == false) MiloMood.THINKING else MiloMood.CELEBRATING,
            size = 108.dp
        )

        StarRow(
            earnedStars = earnedStars,
            starSize = 36.dp
        )

        Text(
            text = headline,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.ExtraBold,
            color = palette.textPrimary,
            textAlign = TextAlign.Center
        )
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodyMedium,
            color = palette.textSecondary,
            textAlign = TextAlign.Center
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            SummaryStatTile(
                label = "XP EARNED",
                value = "+$xpEarned",
                accent = palette.cobaltText,
                modifier = Modifier.weight(1f)
            )
            SummaryStatTile(
                label = "ACCURACY",
                value = "$accuracyPercent%",
                accent = palette.emeraldText,
                modifier = Modifier.weight(1f)
            )
            SummaryStatTile(
                label = "BEST STREAK",
                value = "${maxCombo}×",
                accent = palette.amberText,
                modifier = Modifier.weight(1f)
            )
        }

        if (milestonesBand != null) {
            TactileCard(
                borderColor = palette.cobalt,
                lipColor = palette.cobaltLip,
                cornerRadius = 20.dp
            ) {
                Text(
                    text = "GEORGIA MILESTONES READINESS BAND",
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.cobaltText
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = milestonesBand.label,
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = palette.textPrimary
                )
                Spacer(modifier = Modifier.height(10.dp))
                MilestonesReadinessGauge(scorePercent = accuracyPercent)
            }
        }

        if (testOutPassed != null) {
            TactileCard(
                containerColor = if (testOutPassed) palette.emeraldSoft else palette.amberSoft,
                borderColor = if (testOutPassed) palette.emerald else palette.amber,
                lipColor = if (testOutPassed) palette.emeraldLip else palette.amberLip,
                cornerRadius = 18.dp
            ) {
                Text(
                    text = if (testOutPassed) {
                        "80%+ Mastery Verified! Every lesson in this unit is now marked 3-Star Mastered!"
                    } else {
                        "You needed 80% (4/5) to skip the unit. Watch a quick visual lesson first, then Test Out anytime!"
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.Bold,
                    color = palette.textPrimary
                )
            }
        }

        TactileCard(cornerRadius = 18.dp) {
            Text(
                text = "EAST COBB MILESTONES PACE",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.ExtraBold,
                color = palette.emeraldText
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = uiState.pace.headline,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.ExtraBold,
                color = palette.textPrimary
            )
            Text(
                text = "Today: ${uiState.pace.todayCompletedMinutes} / ${uiState.pace.todayGoalMinutes} min • Streak: ${uiState.progress.currentStreak}d • Gems: ${uiState.progress.gems}",
                style = MaterialTheme.typography.bodySmall,
                color = palette.textSecondary
            )
        }

        TactileButton(
            text = primaryCtaLabel,
            onClick = onPrimaryCta,
            containerColor = palette.cobalt,
            lipColor = palette.cobaltLip,
            modifier = Modifier.fillMaxWidth()
        )

        if (secondaryCtaLabel != null && onSecondaryCta != null) {
            TactileButton(
                text = secondaryCtaLabel,
                onClick = onSecondaryCta,
                containerColor = palette.cardSurface,
                lipColor = palette.cardLip,
                borderColor = palette.cardBorder,
                contentColor = palette.textPrimary,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
private fun SummaryStatTile(
    label: String,
    value: String,
    accent: Color,
    modifier: Modifier = Modifier
) {
    TactileCard(
        modifier = modifier,
        borderColor = accent.copy(alpha = 0.6f),
        cornerRadius = 16.dp,
        contentPadding = PaddingValues(vertical = 12.dp, horizontal = 8.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MiloTheme.colors.textMuted,
                fontWeight = FontWeight.ExtraBold
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.ExtraBold,
                color = accent
            )
        }
    }
}

@Composable
private fun PhaseStepChip(
    label: String,
    isDone: Boolean,
    isActive: Boolean
) {
    val palette = MiloTheme.colors
    val bg = when {
        isActive -> palette.cobalt
        isDone -> palette.emeraldSoft
        else -> palette.subtleSurface
    }
    val fg = when {
        isActive -> Color.White
        isDone -> palette.emeraldText
        else -> palette.textMuted
    }
    Surface(
        shape = CircleShape,
        color = bg
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontSize = 10.5.sp,
            fontWeight = FontWeight.ExtraBold,
            color = fg,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
        )
    }
}

private fun isAnswerReady(
    question: MathQuestion,
    primary: String,
    secondary: String
): Boolean {
    return when (question.kind) {
        QuestionKind.MULTI_PART -> primary.isNotBlank() && secondary.isNotBlank()
        else -> primary.isNotBlank()
    }
}
