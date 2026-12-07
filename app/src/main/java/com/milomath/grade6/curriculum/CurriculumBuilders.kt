package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.VisualToolType

/**
 * Concise, type-safe internal question builders so every unit file stays focused on
 * crystal-clear 6th-grade math explanations, hints, and interactive visual configs.
 */
internal fun numQ(
    id: String,
    unitId: Int,
    lessonId: String,
    std: String,
    domain: Domain,
    prompt: String,
    answer: String,
    hint1: String,
    hint2: String,
    steps: List<String>,
    visualType: VisualToolType = VisualToolType.NONE,
    visualConfig: Map<String, String> = emptyMap()
): MathQuestion = MathQuestion(
    id = id,
    unitId = unitId,
    lessonId = lessonId,
    standardCode = std,
    domain = domain,
    prompt = prompt,
    kind = QuestionKind.NUMERIC_INPUT,
    correctAnswer = answer,
    hint1 = hint1,
    hint2 = hint2,
    stepByStepExplanation = steps,
    visualType = visualType,
    visualConfig = visualConfig
)

internal fun mcq(
    id: String,
    unitId: Int,
    lessonId: String,
    std: String,
    domain: Domain,
    prompt: String,
    correct: String,
    wrongs: List<String>,
    hint1: String,
    hint2: String,
    steps: List<String>,
    visualType: VisualToolType = VisualToolType.NONE,
    visualConfig: Map<String, String> = emptyMap()
): MathQuestion = MathQuestion(
    id = id,
    unitId = unitId,
    lessonId = lessonId,
    standardCode = std,
    domain = domain,
    prompt = prompt,
    kind = QuestionKind.MULTIPLE_CHOICE,
    choices = listOf(correct) + wrongs,
    correctAnswer = correct,
    hint1 = hint1,
    hint2 = hint2,
    stepByStepExplanation = steps,
    visualType = visualType,
    visualConfig = visualConfig
)

internal fun coordQ(
    id: String,
    unitId: Int,
    lessonId: String,
    std: String,
    prompt: String,
    answerXY: String,
    hint1: String,
    hint2: String,
    steps: List<String>,
    visualConfig: Map<String, String> = mapOf("gridRange" to "10")
): MathQuestion = MathQuestion(
    id = id,
    unitId = unitId,
    lessonId = lessonId,
    standardCode = std,
    domain = Domain.PATTERNING_ALGEBRAIC,
    prompt = prompt,
    kind = QuestionKind.COORDINATE_TAP,
    correctAnswer = answerXY,
    hint1 = hint1,
    hint2 = hint2,
    stepByStepExplanation = steps,
    visualType = VisualToolType.COORDINATE_PLANE,
    visualConfig = visualConfig
)

internal fun ineqQ(
    id: String,
    unitId: Int,
    lessonId: String,
    std: String,
    prompt: String,
    answerIneq: String,
    hint1: String,
    hint2: String,
    steps: List<String>
): MathQuestion = MathQuestion(
    id = id,
    unitId = unitId,
    lessonId = lessonId,
    standardCode = std,
    domain = Domain.PATTERNING_ALGEBRAIC,
    prompt = prompt,
    kind = QuestionKind.NUMBER_LINE_PICK,
    correctAnswer = answerIneq,
    hint1 = hint1,
    hint2 = hint2,
    stepByStepExplanation = steps,
    visualType = VisualToolType.NUMBER_LINE_INEQUALITY,
    visualConfig = mapOf("min" to "-10", "max" to "10")
)

internal fun multiQ(
    id: String,
    unitId: Int,
    lessonId: String,
    std: String,
    domain: Domain,
    promptA: String,
    correctA: String,
    wrongsA: List<String>,
    promptB: String,
    correctB: String,
    wrongsB: List<String>,
    hint1: String,
    hint2: String,
    steps: List<String>,
    visualType: VisualToolType = VisualToolType.NONE,
    visualConfig: Map<String, String> = emptyMap()
): MathQuestion = MathQuestion(
    id = id,
    unitId = unitId,
    lessonId = lessonId,
    standardCode = std,
    domain = domain,
    prompt = promptA,
    kind = QuestionKind.MULTI_PART,
    choices = listOf(correctA) + wrongsA,
    correctAnswer = correctA,
    secondaryPrompt = promptB,
    secondaryChoices = listOf(correctB) + wrongsB,
    secondaryCorrectAnswer = correctB,
    hint1 = hint1,
    hint2 = hint2,
    stepByStepExplanation = steps,
    visualType = visualType,
    visualConfig = visualConfig,
    points = 2
)
