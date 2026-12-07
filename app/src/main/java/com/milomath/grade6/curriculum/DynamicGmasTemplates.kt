package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.VisualToolType
import java.util.Locale
import kotlin.random.Random

/**
 * Generates fresh, mathematically verified Georgia Milestones (GMAS) Grade 6 items
 * across ALL 10 core Cobb County units (Units 1..10) so both standard practice exams
 * and targeted remediation re-tests stay fresh on every single attempt!
 */
internal object DynamicGmasTemplates {

    fun generateAllDynamicQuestions(rng: Random, examTag: String): List<MathQuestion> =
        generateNumericalReasoningPool(rng, examTag) +
            generateAlgebraicReasoningPool(rng, examTag) +
            generateGeometricReasoningPool(rng, examTag)

    fun generateNumericalReasoningPool(rng: Random, examTag: String): List<MathQuestion> = listOf(
        // Unit 1: LCM Repeating Schedule (u1_l4)
        run {
            val pairs = listOf(6 to 8, 8 to 10, 6 to 15, 9 to 12, 10 to 15)
            val (a, b) = pairs[rng.nextInt(pairs.size)]
            val lcm = lcmOf(a, b)
            MathQuestion(
                id = "gmas_dyn_${examTag}_u1_lcm",
                unitId = 1,
                lessonId = "u1_l4",
                standardCode = "6.NR.1.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Shuttle A departs Marietta Station every $a minutes and Shuttle B departs every $b minutes. Both depart at 8:00 AM. In how many minutes will both depart together again?",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = lcm.toString(),
                hint1 = "Find the Least Common Multiple (LCM) of $a and $b.",
                hint2 = "Skip-count by $b until $a divides evenly!",
                stepByStepExplanation = listOf(
                    "Repeating schedules meeting again uses LCM($a, $b).",
                    "Multiples of $b first divisible by $a occurs at $lcm.",
                    "Both shuttles depart together in $lcm minutes."
                )
            )
        },

        // Unit 2: Fraction Division Batches (u2_l2)
        run {
            val den = listOf(4, 5, 8)[rng.nextInt(3)]
            val num = rng.nextInt(2, den)
            val batches = rng.nextInt(4, 10)
            val totalNum = num * batches
            val whole = totalNum / den
            val rem = totalNum % den
            val totalDisplay = if (rem == 0) "$whole" else if (whole == 0) "$rem/$den" else "$whole $rem/$den"
            MathQuestion(
                id = "gmas_dyn_${examTag}_u2_frac",
                unitId = 2,
                lessonId = "u2_l3",
                standardCode = "6.NR.1.2",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "A baker has $totalDisplay cups of blueberries. Each muffin batch uses $num/$den cup. How many batches can the baker make?",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = batches.toString(),
                hint1 = "Convert $totalDisplay to $totalNum/$den and divide by $num/$den.",
                hint2 = "($totalNum/$den) × ($den/$num) = $totalNum ÷ $num.",
                stepByStepExplanation = listOf(
                    "Write total cups as $totalNum/$den.",
                    "Divide ($totalNum/$den) ÷ ($num/$den) = $totalNum/$num.",
                    "Simplify $totalNum ÷ $num = $batches batches."
                )
            )
        },

        // Unit 2: Decimal Division (u2_l4)
        run {
            val divisorHundredths = listOf(15, 25, 35, 45)[rng.nextInt(4)]
            val count = rng.nextInt(12, 32)
            val totalCents = divisorHundredths * count
            val totalStr = String.format(Locale.US, "%.2f", totalCents / 100.0)
            val divStr = String.format(Locale.US, "0.%02d", divisorHundredths)
            MathQuestion(
                id = "gmas_dyn_${examTag}_u2_dec",
                unitId = 2,
                lessonId = "u2_l4",
                standardCode = "6.NR.1.1",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "A spool holds $totalStr meters of ribbon. Each award ribbon uses $divStr meter. How many ribbons can be cut?",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = count.toString(),
                hint1 = "Shift both decimals 2 places right: $totalCents ÷ $divisorHundredths.",
                hint2 = "Compute $totalCents ÷ $divisorHundredths.",
                stepByStepExplanation = listOf(
                    "Multiply dividend and divisor by 100: $totalCents ÷ $divisorHundredths.",
                    "Divide whole numbers cleanly.",
                    "$totalCents ÷ $divisorHundredths = $count ribbons."
                )
            )
        },

        // Unit 3: 2-Point MULTI_PART Ratio Tape + Revenue (u3_l4)
        run {
            val partA = rng.nextInt(2, 6)
            val partB = partA + rng.nextInt(1, 5)
            val scale = rng.nextInt(4, 9)
            val totalItems = (partA + partB) * scale
            val targetCount = partA * scale
            val priceEach = rng.nextInt(2, 6)
            val totalCost = targetCount * priceEach
            val correctA = "$targetCount notebooks"
            val correctB = "$$totalCost"
            MathQuestion(
                id = "gmas_dyn_${examTag}_u3_mp",
                unitId = 3,
                lessonId = "u3_l4",
                standardCode = "6.NR.4.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Part A: East Cobb's school store stocks notebooks and folders in a ratio of $partA:$partB. Out of $totalItems items total, how many are notebooks?",
                kind = QuestionKind.MULTI_PART,
                choices = distinctShuffledChoices(
                    rng, correctA,
                    listOf("${partB * scale} notebooks", "${partA + scale} notebooks", "${totalItems - partA} notebooks")
                ),
                correctAnswer = correctA,
                secondaryPrompt = "Part B: Each notebook sells for $$priceEach. How much is collected from selling all $targetCount notebooks?",
                secondaryChoices = distinctShuffledChoices(
                    rng, correctB,
                    listOf("$${partB * scale * priceEach}", "$${totalItems * priceEach}", "$${targetCount + priceEach}")
                ),
                secondaryCorrectAnswer = correctB,
                hint1 = "Part A: $partA + $partB = ${partA + partB} boxes → $totalItems ÷ ${partA + partB} = $scale per box.",
                hint2 = "Part B: Multiply $targetCount × $$priceEach.",
                stepByStepExplanation = listOf(
                    "${partA + partB} boxes = $totalItems → 1 box = $scale.",
                    "Part A: $partA × $scale = $targetCount notebooks.",
                    "Part B: $targetCount × $$priceEach = $$totalCost."
                ),
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "$partA", "partB" to "$partB", "multiplier" to "$scale"),
                points = 2
            )
        },

        // Unit 4: 2-Point MULTI_PART Percent Discount + Sale Price (u4_l3)
        run {
            val pct = listOf(10, 15, 20, 25, 30)[rng.nextInt(5)]
            val basePrice = listOf(40, 60, 80, 120)[rng.nextInt(4)]
            val discount = (basePrice * pct) / 100
            val salePrice = basePrice - discount
            val correctA = "$$discount"
            val correctB = "$$salePrice"
            MathQuestion(
                id = "gmas_dyn_${examTag}_u4_mp",
                unitId = 4,
                lessonId = "u4_l3",
                standardCode = "6.NR.4.6",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Part A: A graphing calculator priced at $$basePrice is on sale for $pct% off. How much is the discount?",
                kind = QuestionKind.MULTI_PART,
                choices = distinctShuffledChoices(
                    rng, correctA,
                    listOf("$$salePrice", "$$pct", "$${discount + 5}")
                ),
                correctAnswer = correctA,
                secondaryPrompt = "Part B: What is the sale price before tax?",
                secondaryChoices = distinctShuffledChoices(
                    rng, correctB,
                    listOf("$${basePrice + discount}", "$${basePrice - pct}", "$$discount")
                ),
                secondaryCorrectAnswer = correctB,
                hint1 = "Part A: $pct% of $$basePrice = $$discount.",
                hint2 = "Part B: Subtract $$basePrice − $$discount.",
                stepByStepExplanation = listOf(
                    "Part A: ${pct / 100.0} × $$basePrice = $$discount.",
                    "Subtract discount from original price.",
                    "Part B: $$basePrice − $$discount = $$salePrice."
                ),
                points = 2
            )
        },

        // Unit 8: Elevation & Absolute Value Distance (u8_l4)
        run {
            val high = rng.nextInt(25, 85)
            val low = rng.nextInt(15, 65)
            val diff = high + low
            MathQuestion(
                id = "gmas_dyn_${examTag}_u8_abs",
                unitId = 8,
                lessonId = "u8_l4",
                standardCode = "6.NR.3.6",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "A ridge overlook sits at +$high feet above sea level and an underwater cavern sits at −$low feet. Find the vertical distance in feet between them.",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = diff.toString(),
                hint1 = "Add |$high| + |−$low|.",
                hint2 = "$high + $low = $diff.",
                stepByStepExplanation = listOf(
                    "Distance above 0 = |$high| = $high ft.",
                    "Distance below 0 = |−$low| = $low ft.",
                    "Total vertical distance = $high + $low = $diff ft."
                )
            )
        },

        // Unit 10: Target Mean Score (u10_l2)
        run {
            val targetMean = rng.nextInt(84, 93)
            val s1 = targetMean - rng.nextInt(2, 6)
            val s2 = targetMean + rng.nextInt(1, 5)
            val s3 = targetMean - rng.nextInt(1, 4)
            val needed = 4 * targetMean - (s1 + s2 + s3)
            MathQuestion(
                id = "gmas_dyn_${examTag}_u10_mean",
                unitId = 10,
                lessonId = "u10_l2",
                standardCode = "6.NR.2.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "A student wants a mean of $targetMean across 4 tests. The first three scores are $s1, $s2, and $s3. What score is needed on the 4th test?",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = needed.toString(),
                hint1 = "Total points needed = 4 × $targetMean = ${4 * targetMean}.",
                hint2 = "Subtract ($s1 + $s2 + $s3 = ${s1 + s2 + s3}) from ${4 * targetMean}.",
                stepByStepExplanation = listOf(
                    "Required sum = 4 × $targetMean = ${4 * targetMean}.",
                    "Sum of first 3 = ${s1 + s2 + s3}.",
                    "Needed 4th score = ${4 * targetMean} − ${s1 + s2 + s3} = $needed."
                )
            )
        }
    )

    fun generateAlgebraicReasoningPool(rng: Random, examTag: String): List<MathQuestion> = listOf(
        // Unit 5: 2-Point MULTI_PART Distributive Simplification + Evaluation (u5_l4)
        run {
            val a = rng.nextInt(2, 6)
            val b = rng.nextInt(2, 5)
            val c = rng.nextInt(3, 8)
            val d = rng.nextInt(2, 6)
            val xCoeff = a * b + d
            val constTerm = a * c
            val xVal = rng.nextInt(2, 6)
            val evaluated = xCoeff * xVal + constTerm
            val correctA = "${xCoeff}x + $constTerm"
            val correctB = evaluated.toString()
            MathQuestion(
                id = "gmas_dyn_${examTag}_u5_mp",
                unitId = 5,
                lessonId = "u5_l4",
                standardCode = "6.PAR.6.4",
                domain = Domain.PATTERNING_ALGEBRAIC,
                prompt = "Part A: Simplify $a(${b}x + $c) + ${d}x.",
                kind = QuestionKind.MULTI_PART,
                choices = distinctShuffledChoices(
                    rng, correctA,
                    listOf("${xCoeff}x + $c", "${a * b}x + ${constTerm + d}", "${xCoeff + constTerm}x")
                ),
                correctAnswer = correctA,
                secondaryPrompt = "Part B: Evaluate the simplified expression when x = $xVal.",
                secondaryChoices = distinctShuffledChoices(
                    rng, correctB,
                    listOf("${xCoeff * xVal + c}", "${(xCoeff + constTerm) * xVal}", "${evaluated + a}")
                ),
                secondaryCorrectAnswer = correctB,
                hint1 = "Part A: ${a * b}x + $constTerm + ${d}x.",
                hint2 = "Part B: ${xCoeff}($xVal) + $constTerm.",
                stepByStepExplanation = listOf(
                    "Part A: $a(${b}x + $c) + ${d}x = ${xCoeff}x + $constTerm.",
                    "Substitute x = $xVal: ${xCoeff * xVal} + $constTerm.",
                    "Part B: $evaluated."
                ),
                points = 2
            )
        },

        // Unit 5: Exponents & Order of Operations (u5_l2)
        run {
            val base = rng.nextInt(3, 6)
            val mult = rng.nextInt(2, 5)
            val addend = rng.nextInt(6, 18)
            val ans = addend + mult * (base * base)
            MathQuestion(
                id = "gmas_dyn_${examTag}_u5_pemdas",
                unitId = 5,
                lessonId = "u5_l2",
                standardCode = "6.PAR.6.1",
                domain = Domain.PATTERNING_ALGEBRAIC,
                prompt = "Evaluate: $addend + $mult × ${base}²",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = ans.toString(),
                hint1 = "Evaluate ${base}² = ${base * base} first!",
                hint2 = "$mult × ${base * base} + $addend.",
                stepByStepExplanation = listOf(
                    "Exponent: ${base}² = ${base * base}.",
                    "Multiply: $mult × ${base * base} = ${mult * base * base}.",
                    "Add: $addend + ${mult * base * base} = $ans."
                )
            )
        },

        // Unit 6: One-Step Equation in Context (u6_l2)
        run {
            val rate = rng.nextInt(12, 25)
            val hours = rng.nextInt(5, 12)
            val total = rate * hours
            MathQuestion(
                id = "gmas_dyn_${examTag}_u6_eq",
                unitId = 6,
                lessonId = "u6_l2",
                standardCode = "6.PAR.7.3",
                domain = Domain.PATTERNING_ALGEBRAIC,
                prompt = "A tutor earns $$rate per hour and made $$total this week. Solve ${rate}h = $total for hours h.",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = hours.toString(),
                hint1 = "Divide both sides by $rate.",
                hint2 = "$total ÷ $rate = $hours.",
                stepByStepExplanation = listOf(
                    "Equation: ${rate}h = $total.",
                    "Divide both sides by $rate.",
                    "h = $hours hours."
                )
            )
        },

        // Unit 9: 2-Point MULTI_PART Coordinate Reflection + Distance (u9_l2)
        run {
            val px = -rng.nextInt(2, 9)
            val py = rng.nextInt(2, 9)
            val qx = -px
            val dist = qx - px
            val correctA = "($qx, $py)"
            val correctB = "$dist units"
            MathQuestion(
                id = "gmas_dyn_${examTag}_u9_mp",
                unitId = 9,
                lessonId = "u9_l2",
                standardCode = "6.PAR.8",
                domain = Domain.PATTERNING_ALGEBRAIC,
                prompt = "Part A: Point R($px, $py) reflects across the y-axis to Point S. Find Point S.",
                kind = QuestionKind.MULTI_PART,
                choices = distinctShuffledChoices(
                    rng, correctA,
                    listOf("($px, −$py)", "($qx, −$py)", "($py, $px)")
                ),
                correctAnswer = correctA,
                secondaryPrompt = "Part B: Find the distance between R($px, $py) and S($qx, $py).",
                secondaryChoices = distinctShuffledChoices(
                    rng, correctB,
                    listOf("$qx units", "${py * 2} units", "${qx + py} units")
                ),
                secondaryCorrectAnswer = correctB,
                hint1 = "Part A: Keep y = $py, flip x to $qx.",
                hint2 = "Part B: Add |$px| + |$qx|.",
                stepByStepExplanation = listOf(
                    "Part A: Reflect across y-axis → ($qx, $py).",
                    "Add distances across y-axis: $qx + $qx.",
                    "Part B: $dist units."
                ),
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "$px", "targetY" to "$py", "reflect" to "y"),
                points = 2
            )
        },

        // Unit 9: Coordinate Rectangle Perimeter (u9_l3)
        run {
            val x1 = -rng.nextInt(2, 7)
            val x2 = rng.nextInt(2, 7)
            val y1 = -rng.nextInt(1, 6)
            val y2 = rng.nextInt(2, 7)
            val w = x2 - x1
            val h = y2 - y1
            val perim = 2 * (w + h)
            MathQuestion(
                id = "gmas_dyn_${examTag}_u9_rect",
                unitId = 9,
                lessonId = "u9_l3",
                standardCode = "6.PAR.8.4",
                domain = Domain.PATTERNING_ALGEBRAIC,
                prompt = "A rectangle has vertices ($x1, $y2), ($x2, $y2), ($x2, $y1), and ($x1, $y1). Find its perimeter.",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = perim.toString(),
                hint1 = "Width = $w, Height = $h.",
                hint2 = "2 × ($w + $h).",
                stepByStepExplanation = listOf(
                    "Width = |$x1| + |$x2| = $w.",
                    "Height = |$y1| + |$y2| = $h.",
                    "Perimeter = 2($w + $h) = $perim units."
                )
            )
        }
    )

    fun generateGeometricReasoningPool(rng: Random, examTag: String): List<MathQuestion> = listOf(
        // Unit 7: 2-Point MULTI_PART Volume + 1/2-Unit Cube Packing (u7_l4)
        run {
            val l = rng.nextInt(3, 7)
            val w = rng.nextInt(2, 5)
            val h = rng.nextInt(2, 5)
            val vol = l * w * h
            val halfCubes = vol * 8
            val correctA = "$vol cubic inches"
            val correctB = "$halfCubes cubes"
            MathQuestion(
                id = "gmas_dyn_${examTag}_u7_mp",
                unitId = 7,
                lessonId = "u7_l4",
                standardCode = "6.GSR.5.3",
                domain = Domain.GEOMETRIC_SPATIAL,
                prompt = "Part A: A rectangular display box measures $l in × $w in × $h in. Find its volume.",
                kind = QuestionKind.MULTI_PART,
                choices = distinctShuffledChoices(
                    rng, correctA,
                    listOf("${2 * (l * w + l * h + w * h)} cubic inches", "${l + w + h} cubic inches", "${vol * 2} cubic inches")
                ),
                correctAnswer = correctA,
                secondaryPrompt = "Part B: How many 1/2-inch cubes pack the box completely?",
                secondaryChoices = distinctShuffledChoices(
                    rng, correctB,
                    listOf("${vol * 2} cubes", "${vol * 4} cubes", "${halfCubes + 16} cubes")
                ),
                secondaryCorrectAnswer = correctB,
                hint1 = "Part A: V = $l × $w × $h.",
                hint2 = "Part B: Multiply $vol × 8!",
                stepByStepExplanation = listOf(
                    "Part A: V = $l × $w × $h = $vol in³.",
                    "8 cubes of edge 1/2 in fit per 1 in³.",
                    "Part B: $vol × 8 = $halfCubes cubes."
                ),
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "$l", "width" to "$w", "height" to "$h"),
                points = 2
            )
        },

        // Unit 7: Trapezoid Area (u7_l2)
        run {
            val b1 = rng.nextInt(6, 13)
            val b2 = b1 + rng.nextInt(2, 6) * 2
            val h = rng.nextInt(4, 10)
            val area = ((b1 + b2) / 2) * h
            MathQuestion(
                id = "gmas_dyn_${examTag}_u7_trap",
                unitId = 7,
                lessonId = "u7_l2",
                standardCode = "6.GSR.5.1",
                domain = Domain.GEOMETRIC_SPATIAL,
                prompt = "A trapezoid courtyard has parallel bases $b1 m and $b2 m and perpendicular height $h m. Find its area in sq m.",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = area.toString(),
                hint1 = "1/2 × ($b1 + $b2) × $h.",
                hint2 = "${(b1 + b2) / 2} × $h.",
                stepByStepExplanation = listOf(
                    "Sum of bases = ${b1 + b2} m.",
                    "Half of sum = ${(b1 + b2) / 2}.",
                    "Area = ${(b1 + b2) / 2} × $h = $area sq m."
                )
            )
        },

        // Unit 7: Rectangular Prism Surface Area (u7_l3)
        run {
            val l = rng.nextInt(4, 9)
            val w = rng.nextInt(2, 6)
            val h = rng.nextInt(3, 7)
            val sa = 2 * (l * w + l * h + w * h)
            MathQuestion(
                id = "gmas_dyn_${examTag}_u7_sa",
                unitId = 7,
                lessonId = "u7_l3",
                standardCode = "6.GSR.5.2",
                domain = Domain.GEOMETRIC_SPATIAL,
                prompt = "A cereal box is $l in long, $w in wide, and $h in tall. Find its total surface area in sq in.",
                kind = QuestionKind.NUMERIC_INPUT,
                correctAnswer = sa.toString(),
                hint1 = "2(lw + lh + wh).",
                hint2 = "2 × ${l * w + l * h + w * h}.",
                stepByStepExplanation = listOf(
                    "lw=${l * w}, lh=${l * h}, wh=${w * h}.",
                    "Pair sum = ${l * w + l * h + w * h}.",
                    "SA = 2 × ${l * w + l * h + w * h} = $sa sq in."
                )
            )
        }
    )

    private fun gcdOf(a: Int, b: Int): Int = if (b == 0) a else gcdOf(b, a % b)
    private fun lcmOf(a: Int, b: Int): Int = (a / gcdOf(a, b)) * b

    private fun distinctShuffledChoices(
        rng: Random,
        correct: String,
        candidates: List<String>
    ): List<String> {
        val pool = LinkedHashSet<String>()
        pool.add(correct)
        for (item in candidates) {
            if (pool.size >= 4) break
            if (item != correct) pool.add(item)
        }
        var fallbackIdx = 1
        while (pool.size < 4) {
            pool.add("$correct ($fallbackIdx)")
            fallbackIdx++
        }
        return pool.toList().shuffled(rng)
    }
}
