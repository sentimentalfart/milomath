package com.milomath.grade6.curriculum

import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.QuestionKind
import kotlin.math.abs
import kotlin.random.Random

/**
 * Procedurally randomizes numbers, operands, answers, distractors, choice order,
 * and worked step explanations for practice, pretests, placement checks, and tests
 * so students never memorize static answers across attempts.
 */
object DynamicQuestionMutator {

    fun randomizeSessionQuestions(
        questions: List<MathQuestion>,
        seed: Long = System.nanoTime(),
        preserveIds: Boolean = false
    ): List<MathQuestion> {
        val rng = Random(seed)
        return questions.mapIndexed { idx, q ->
            val mutated = mutateSingleQuestion(q, Random(rng.nextLong() + idx * 7919L), idx)
            if (preserveIds) mutated.copy(id = q.id) else mutated
        }
    }

    private fun mutateSingleQuestion(q: MathQuestion, rng: Random, index: Int): MathQuestion {
        val promptLower = q.prompt.lowercase()
        val idSuffix = "_dyn_${abs(rng.nextInt(10_000, 99_999))}_$index"

        // Don't mutate specialized multi-part items except choice shuffling
        if (q.kind == QuestionKind.MULTI_PART) {
            return q.copy(
                id = "${q.id}$idSuffix",
                choices = q.choices.shuffled(rng),
                secondaryChoices = q.secondaryChoices.shuffled(rng)
            )
        }

        // Pattern 1: One-step or two-step linear equation (e.g. Solve x + a = b or ax + b = c)
        val eqTwoStep = Regex("""solve[:\s]+(\d+)x\s*([+-])\s*(\d+)\s*=\s*(-?\d+)""", RegexOption.IGNORE_CASE).find(q.prompt)
        if (eqTwoStep != null) {
            val a = rng.nextInt(2, 7)
            val x = rng.nextInt(2, 11)
            val sign = eqTwoStep.groupValues[2]
            val b = rng.nextInt(2, 16)
            val rhs = if (sign == "+") a * x + b else a * x - b
            val opWord = if (sign == "+") "Subtract $b from" else "Add $b to"
            return rebuildMcqOrNumeric(
                base = q,
                idSuffix = idSuffix,
                prompt = "Solve for x: ${a}x $sign $b = $rhs",
                correct = x.toString(),
                distractors = listOf((x + 2).toString(), (rhs / a).coerceAtLeast(1).toString(), (x - 1).coerceAtLeast(1).toString()),
                steps = listOf(
                    "Start with ${a}x $sign $b = $rhs.",
                    "$opWord both sides to get ${a}x = ${a * x}.",
                    "Divide both sides by $a: x = ${a * x} ÷ $a.",
                    "Solution: x = $x."
                ),
                rng = rng
            )
        }

        // Pattern 2: Slope between two points or y = mx + b
        if (promptLower.contains("slope") && (promptLower.contains("(") || promptLower.contains("y ="))) {
            val m = listOf(-4, -3, -2, 2, 3, 4, 5).random(rng)
            val x1 = rng.nextInt(1, 5)
            val y1 = rng.nextInt(1, 9)
            val dx = rng.nextInt(2, 5)
            val x2 = x1 + dx
            val y2 = y1 + m * dx
            return rebuildMcqOrNumeric(
                base = q,
                idSuffix = idSuffix,
                prompt = "Find the slope of the line passing through ($x1, $y1) and ($x2, $y2).",
                correct = m.toString(),
                distractors = listOf((-m).toString(), (m + 1).toString(), "${dx}/${m * dx}"),
                steps = listOf(
                    "Use the slope formula m = (y₂ − y₁) / (x₂ − x₁).",
                    "Compute rise: y₂ − y₁ = $y2 − $y1 = ${y2 - y1}.",
                    "Compute run: x₂ − x₁ = $x2 − $x1 = $dx.",
                    "Divide: ${y2 - y1} ÷ $dx = $m."
                ),
                rng = rng
            )
        }

        // Pattern 3: Percent of a number (e.g. 25% of 80)
        if (promptLower.contains("% of")) {
            val pct = listOf(10, 15, 20, 25, 30, 40, 60, 75).random(rng)
            val whole = listOf(40, 60, 80, 120, 160, 200, 240).random(rng)
            val ansNum = (pct * whole) / 100
            return rebuildMcqOrNumeric(
                base = q,
                idSuffix = idSuffix,
                prompt = "What is $pct% of $whole?",
                correct = ansNum.toString(),
                distractors = listOf((ansNum + 10).toString(), (whole - ansNum).toString(), (ansNum / 2).coerceAtLeast(2).toString()),
                steps = listOf(
                    "Convert $pct% to a decimal: ${pct / 100.0}.",
                    "Multiply the decimal by the whole: ${pct / 100.0} × $whole.",
                    "Compute ($pct × $whole) ÷ 100 = ${pct * whole} ÷ 100.",
                    "Answer: $ansNum."
                ),
                rng = rng
            )
        }

        // Pattern 4: Signed integer addition / subtraction (No-Calc)
        if (!q.allowCalculator && (promptLower.contains("compute −") || promptLower.contains("compute -") || promptLower.contains("evaluate −") || promptLower.contains("evaluate -")) && !promptLower.contains("/")) {
            val a = -rng.nextInt(4, 19)
            val b = rng.nextInt(3, 18)
            val isSubNeg = rng.nextBoolean()
            val ans = if (isSubNeg) a + b else a + b
            val prompt = if (isSubNeg) "Compute $a − (−$b)." else "Compute $a + $b."
            return rebuildMcqOrNumeric(
                base = q,
                idSuffix = idSuffix,
                prompt = prompt,
                correct = ans.toString(),
                distractors = listOf((-ans).toString(), (a - b).toString(), (ans + 2).toString()),
                steps = listOf(
                    if (isSubNeg) "Apply Keep-Change-Change: $a − (−$b) becomes $a + $b." else "Start at $a on the number line.",
                    "Move $b units to the right.",
                    "Find the difference of absolute values and keep the larger magnitude's sign.",
                    "Answer: $ans."
                ),
                rng = rng
            )
        }

        // Pattern 5: Long division (exact integer quotients, No-Calc)
        if (!q.allowCalculator && (promptLower.contains("divide:") || promptLower.contains("÷")) && !promptLower.contains("/") && !promptLower.contains(".")) {
            val divisor = rng.nextInt(12, 26)
            val quotient = rng.nextInt(24, 65)
            val dividend = divisor * quotient
            return rebuildMcqOrNumeric(
                base = q,
                idSuffix = idSuffix,
                prompt = "Divide using long division (no calculator): $dividend ÷ $divisor",
                correct = quotient.toString(),
                distractors = listOf((quotient + 3).toString(), (quotient - 4).toString(), (quotient + 10).toString()),
                steps = listOf(
                    "Set up $dividend inside the division bracket and $divisor outside.",
                    "Divide digit by digit starting from the highest place value.",
                    "Multiply back ($quotient × $divisor = $dividend) to confirm zero remainder.",
                    "Quotient: $quotient."
                ),
                rng = rng
            )
        }

        // Pattern 6: Prime factorization MCQs
        if (promptLower.contains("prime factorization")) {
            val candidates = listOf(
                Triple(24, "2³ × 3", listOf("4 × 6", "2² × 3", "2 × 3²")),
                Triple(36, "2² × 3²", listOf("4 × 9", "2³ × 3", "2 × 3²")),
                Triple(45, "3² × 5", listOf("9 × 5", "3 × 5²", "3³ × 5")),
                Triple(48, "2⁴ × 3", listOf("6 × 8", "2³ × 3", "2² × 3²")),
                Triple(54, "2 × 3³", listOf("6 × 9", "2² × 3²", "2 × 3²")),
                Triple(72, "2³ × 3²", listOf("8 × 9", "2² × 3³", "2⁴ × 3"))
            )
            val picked = candidates.random(rng)
            return rebuildMcqOrNumeric(
                base = q,
                idSuffix = idSuffix,
                prompt = "What is the prime factorization of ${picked.first}?",
                correct = picked.second,
                distractors = picked.third,
                steps = listOf(
                    "Build a factor tree for ${picked.first} until every branch ends in a prime number.",
                    "Group identical prime factors using exponents.",
                    "Remember composite numbers like 4, 6, 8, or 9 must still be factored.",
                    "Prime factorization: ${picked.second}."
                ),
                rng = rng
            )
        }

        // Fallback: shuffle MCQ choices cleanly so positions & IDs always vary across attempts
        val distinctChoices = q.choices.distinct()
        return if (distinctChoices.size >= 2) {
            q.copy(
                id = "${q.id}$idSuffix",
                choices = distinctChoices.shuffled(rng)
            )
        } else {
            q.copy(id = "${q.id}$idSuffix")
        }
    }

    private fun rebuildMcqOrNumeric(
        base: MathQuestion,
        idSuffix: String,
        prompt: String,
        correct: String,
        distractors: List<String>,
        steps: List<String>,
        rng: Random
    ): MathQuestion {
        val cleanChoices = (listOf(correct) + distractors)
            .distinct()
            .let { list ->
                if (list.size >= 4) list.take(4)
                else {
                    val extras = mutableListOf<String>()
                    var bump = 1
                    while (list.size + extras.size < 4) {
                        val c = "${correct}_$bump"
                        val num = correct.toIntOrNull()
                        val cand = if (num != null) (num + bump * 5).toString() else c
                        if (cand !in list && cand !in extras) extras.add(cand)
                        bump += 1
                    }
                    list + extras
                }
            }
            .shuffled(rng)

        return base.copy(
            id = "${base.id}$idSuffix",
            prompt = prompt,
            correctAnswer = correct,
            choices = if (base.choices.isEmpty()) emptyList() else cleanChoices,
            stepByStepExplanation = steps
        )
    }
}
