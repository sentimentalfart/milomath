package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.MathQuestion
import com.milomath.grade6.model.QuestionKind
import com.milomath.grade6.model.VisualToolType
import java.util.Locale
import kotlin.random.Random

/**
 * Endless procedural Grade 6 math question generator covering all 10 core Cobb County units
 * so Rapid-Fire Unlimited Mode never runs dry, even after thousands of questions on a single unit!
 */
internal object UnlimitedQuestionGenerator {

    fun generateProceduralForUnit(unitId: Int, rng: Random, uniqueSuffix: String): MathQuestion {
        val normalizedUnit = if (unitId in 1..10) unitId else (rng.nextInt(10) + 1)
        val raw = when (normalizedUnit) {
            1 -> generateUnit1Factors(rng, uniqueSuffix)
            2 -> generateUnit2FractionsDecimals(rng, uniqueSuffix)
            3 -> generateUnit3Ratios(rng, uniqueSuffix)
            4 -> generateUnit4RatesPercents(rng, uniqueSuffix)
            5 -> generateUnit5Expressions(rng, uniqueSuffix)
            6 -> generateUnit6Equations(rng, uniqueSuffix)
            7 -> generateUnit7Geometry(rng, uniqueSuffix)
            8 -> generateUnit8Integers(rng, uniqueSuffix)
            9 -> generateUnit9Coordinates(rng, uniqueSuffix)
            else -> generateUnit10Statistics(rng, uniqueSuffix)
        }
        return CurriculumRepository.enrichExplanationSteps(raw)
    }

    private fun generateUnit1Factors(rng: Random, tag: String): MathQuestion {
        return if (rng.nextBoolean()) {
            val gcf = rng.nextInt(3, 15)
            val coprimePairs = listOf(2 to 3, 2 to 5, 3 to 4, 3 to 5, 4 to 5, 3 to 7, 5 to 6)
            val (p, q) = coprimePairs[rng.nextInt(coprimePairs.size)]
            val a = gcf * p
            val b = gcf * q
            numQ(
                id = "unlim_u1_gcf_$tag",
                unitId = 1,
                lessonId = "u1_l3",
                std = "6.NR.1.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "What is the Greatest Common Factor (GCF) of $a and $b?",
                answer = gcf.toString(),
                hint1 = "Find the largest factor shared by $a and $b.",
                hint2 = "Notice $a = $gcf × $p and $b = $gcf × $q!",
                steps = listOf(
                    "Identify what's asked: find the Greatest Common Factor dividing both $a and $b.",
                    "Factor both numbers: $a = $gcf × $p and $b = $gcf × $q.",
                    "Since $p and $q share no common factor greater than 1, the largest shared factor is $gcf.",
                    "Sanity check: $a ÷ $gcf = $p and $b ÷ $gcf = $q — GCF is $gcf."
                )
            )
        } else {
            val pairs = listOf(4 to 6, 6 to 8, 6 to 9, 8 to 10, 8 to 12, 9 to 12, 10 to 15, 12 to 16, 12 to 18)
            val (a, b) = pairs[rng.nextInt(pairs.size)]
            val k = rng.nextInt(1, 3)
            val x = a * k
            val y = b * k
            val lcm = lcmOf(x, y)
            numQ(
                id = "unlim_u1_lcm_$tag",
                unitId = 1,
                lessonId = "u1_l4",
                std = "6.NR.1.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "What is the Least Common Multiple (LCM) of $x and $y?",
                answer = lcm.toString(),
                hint1 = "Skip-count by the larger number ($y) until $x divides into it evenly.",
                hint2 = "$lcm ÷ $x = ${lcm / x} and $lcm ÷ $y = ${lcm / y}.",
                steps = listOf(
                    "Identify what's asked: find the smallest positive multiple of both $x and $y.",
                    "Skip-count by $y until reaching a multiple divisible by $x.",
                    "At $lcm: $lcm ÷ $y = ${lcm / y} and $lcm ÷ $x = ${lcm / x}.",
                    "Verified answer: LCM($x, $y) = $lcm."
                )
            )
        }
    }

    private fun generateUnit2FractionsDecimals(rng: Random, tag: String): MathQuestion {
        return if (rng.nextBoolean()) {
            val den = listOf(3, 4, 5, 6, 8)[rng.nextInt(5)]
            val num = rng.nextInt(1, den)
            val mult = rng.nextInt(3, 12)
            val totalNum = num * mult
            val whole = totalNum / den
            val rem = totalNum % den
            val display = when {
                rem == 0 -> "$whole"
                whole == 0 -> "$rem/$den"
                else -> "$whole $rem/$den"
            }
            numQ(
                id = "unlim_u2_fdiv_$tag",
                unitId = 2,
                lessonId = "u2_l3",
                std = "6.NR.1.2",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Compute ($display) ÷ ($num/$den).",
                answer = mult.toString(),
                hint1 = "Rewrite $display with denominator $den: $totalNum/$den.",
                hint2 = "Multiply ($totalNum/$den) × ($den/$num)!",
                steps = listOf(
                    "Identify what's asked: find how many ($num/$den) pieces fit inside $display.",
                    "Convert $display to the improper fraction $totalNum/$den.",
                    "Multiply by the reciprocal: ($totalNum/$den) × ($den/$num) = $totalNum/$num = $mult.",
                    "Sanity check: $mult × ($num/$den) = $totalNum/$den = $display."
                )
            )
        } else {
            val divCents = listOf(12, 15, 20, 25, 30, 40, 50)[rng.nextInt(7)]
            val q = rng.nextInt(8, 35)
            val prodCents = divCents * q
            val prodStr = String.format(Locale.US, "%.2f", prodCents / 100.0)
            val divStr = String.format(Locale.US, "0.%02d", divCents)
            numQ(
                id = "unlim_u2_ddiv_$tag",
                unitId = 2,
                lessonId = "u2_l4",
                std = "6.NR.1.1",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Divide: $prodStr ÷ $divStr",
                answer = q.toString(),
                hint1 = "Shift both decimals 2 places right to clear the decimal divisor!",
                hint2 = "Compute $prodCents ÷ $divCents.",
                steps = listOf(
                    "Identify what's asked: divide $prodStr by the decimal divisor $divStr.",
                    "Multiply both numbers by 100 so the divisor is whole: $prodCents ÷ $divCents.",
                    "Divide whole numbers: $prodCents ÷ $divCents = $q.",
                    "Check by multiplying: $q × $divStr = $prodStr."
                )
            )
        }
    }

    private fun generateUnit3Ratios(rng: Random, tag: String): MathQuestion {
        val a = rng.nextInt(2, 7)
        var b = rng.nextInt(2, 8)
        if (b == a) b += 1
        val boxVal = rng.nextInt(4, 12)
        val total = (a + b) * boxVal
        val ansA = a * boxVal
        return numQ(
            id = "unlim_u3_ratio_$tag",
            unitId = 3,
            lessonId = "u3_l4",
            std = "6.NR.4.3",
            domain = Domain.NUMERICAL_REASONING,
            prompt = "Blue tiles and gold tiles are mixed in a ratio of $a:$b. If a mosaic uses $total tiles ALTOGETHER, how many blue tiles are used?",
            answer = ansA.toString(),
            hint1 = "Add the tape boxes: $a + $b = ${a + b} boxes equal $total tiles.",
            hint2 = "1 box = $total ÷ ${a + b} = $boxVal tiles. Multiply $a × $boxVal!",
            steps = listOf(
                "Identify what's asked: find blue tiles given part-to-part ratio $a:$b and total $total.",
                "Draw ${a + b} total tape boxes ($a blue + $b gold) representing $total tiles.",
                "Value of 1 box = $total ÷ ${a + b} = $boxVal tiles; blue tiles = $a × $boxVal = $ansA.",
                "Check: $ansA blue + ${b * boxVal} gold = $total total tiles."
            ),
            visualType = VisualToolType.RATIO_TAPE,
            visualConfig = mapOf("partA" to "$a", "partB" to "$b", "labelA" to "Blue", "labelB" to "Gold", "multiplier" to "$boxVal")
        )
    }

    private fun generateUnit4RatesPercents(rng: Random, tag: String): MathQuestion {
        return if (rng.nextBoolean()) {
            val mph = rng.nextInt(35, 72)
            val hrs = rng.nextInt(2, 6)
            val dist = mph * hrs
            val targetHrs = hrs + rng.nextInt(1, 4)
            val targetDist = mph * targetHrs
            numQ(
                id = "unlim_u4_rate_$tag",
                unitId = 4,
                lessonId = "u4_l1",
                std = "6.NR.4.5",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "A train travels $dist miles in $hrs hours at constant speed. How many miles does it travel in $targetHrs hours?",
                answer = targetDist.toString(),
                hint1 = "First find unit speed in mph: $dist ÷ $hrs.",
                hint2 = "Speed = $mph mph. Multiply $mph × $targetHrs hours!",
                steps = listOf(
                    "Identify what's asked: find distance in $targetHrs hours at constant speed.",
                    "Calculate the unit rate: $dist miles ÷ $hrs hours = $mph mph.",
                    "Multiply speed by new time: $mph × $targetHrs = $targetDist miles.",
                    "Sanity check: more hours ($targetHrs > $hrs) gives a larger distance ($targetDist > $dist)."
                )
            )
        } else {
            val pct = listOf(10, 20, 25, 30, 40, 50, 60, 75, 80)[rng.nextInt(9)]
            val whole = rng.nextInt(2, 12) * 20
            val part = (whole * pct) / 100
            numQ(
                id = "unlim_u4_pct_$tag",
                unitId = 4,
                lessonId = "u4_l3",
                std = "6.NR.4.6",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "$part is $pct% of what number?",
                answer = whole.toString(),
                hint1 = "Here $part is the PART ($pct%), and you want the WHOLE (100%).",
                hint2 = "Divide $part ÷ ${pct / 100.0}!",
                steps = listOf(
                    "Identify what's asked: find the 100% whole given that $pct% equals $part.",
                    "Use Whole = Part ÷ (Percent ÷ 100) = $part ÷ ${pct / 100.0}.",
                    "Compute $part ÷ ${pct / 100.0} = $whole.",
                    "Check: $pct% of $whole = ${pct / 100.0} × $whole = $part."
                )
            )
        }
    }

    private fun generateUnit5Expressions(rng: Random, tag: String): MathQuestion {
        val k = rng.nextInt(2, 6)
        val a = rng.nextInt(2, 6)
        val b = rng.nextInt(1, 9)
        val c = rng.nextInt(2, 7)
        val xCoeff = k * a + c
        val constVal = k * b
        val xVal = rng.nextInt(2, 6)
        val ans = xCoeff * xVal + constVal
        return numQ(
            id = "unlim_u5_expr_$tag",
            unitId = 5,
            lessonId = "u5_l4",
            std = "6.PAR.6.4",
            domain = Domain.PATTERNING_ALGEBRAIC,
            prompt = "Evaluate $k(${a}x + $b) + ${c}x when x = $xVal.",
            answer = ans.toString(),
            hint1 = "Substitute x = $xVal (or simplify to ${xCoeff}x + $constVal first!).",
            hint2 = "${xCoeff}($xVal) + $constVal = ${xCoeff * xVal} + $constVal.",
            steps = listOf(
                "Identify what's asked: find the numerical value when x = $xVal.",
                "Distribute and combine like terms: $k(${a}x + $b) + ${c}x = ${k * a}x + $constVal + ${c}x = ${xCoeff}x + $constVal.",
                "Substitute x = $xVal: ${xCoeff}($xVal) + $constVal = ${xCoeff * xVal} + $constVal = $ans.",
                "Check directly in original: $k(${a * xVal + b}) + ${c * xVal} = ${k * (a * xVal + b)} + ${c * xVal} = $ans."
            )
        )
    }

    private fun generateUnit6Equations(rng: Random, tag: String): MathQuestion {
        return when (rng.nextInt(3)) {
            0 -> {
                val x = rng.nextInt(9, 45)
                val sub = rng.nextInt(6, 28)
                val rhs = x - sub
                numQ(
                    id = "unlim_u6_sub_$tag",
                    unitId = 6,
                    lessonId = "u6_l1",
                    std = "6.PAR.7.2",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    prompt = "Solve for x: x − $sub = $rhs",
                    answer = x.toString(),
                    hint1 = "Undo subtracting $sub by ADDING $sub to both sides.",
                    hint2 = "Compute $rhs + $sub.",
                    steps = listOf(
                        "Identify what's asked: isolate x in x − $sub = $rhs.",
                        "Apply the inverse of subtraction by adding $sub to both sides.",
                        "x = $rhs + $sub = $x.",
                        "Check: $x − $sub = $rhs ✓."
                    )
                )
            }
            1 -> {
                val coeff = rng.nextInt(3, 13)
                val x = rng.nextInt(4, 18)
                val rhs = coeff * x
                numQ(
                    id = "unlim_u6_mul_$tag",
                    unitId = 6,
                    lessonId = "u6_l2",
                    std = "6.PAR.7.2",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    prompt = "Solve for n: ${coeff}n = $rhs",
                    answer = x.toString(),
                    hint1 = "Undo multiplying by $coeff by dividing both sides by $coeff.",
                    hint2 = "Compute $rhs ÷ $coeff.",
                    steps = listOf(
                        "Identify what's asked: solve ${coeff}n = $rhs for n.",
                        "Divide both sides by the coefficient $coeff.",
                        "n = $rhs ÷ $coeff = $x.",
                        "Check: $coeff × $x = $rhs ✓."
                    ),
                    visualType = VisualToolType.BALANCE_SCALE,
                    visualConfig = mapOf("leftA" to "$coeff", "rightB" to "$rhs", "equation" to "${coeff}n = $rhs")
                )
            }
            else -> {
                val div = rng.nextInt(3, 11)
                val q = rng.nextInt(4, 15)
                val x = div * q
                numQ(
                    id = "unlim_u6_div_$tag",
                    unitId = 6,
                    lessonId = "u6_l2",
                    std = "6.PAR.7.2",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    prompt = "Solve for m: m / $div = $q",
                    answer = x.toString(),
                    hint1 = "Undo dividing by $div by multiplying both sides by $div.",
                    hint2 = "Compute $q × $div.",
                    steps = listOf(
                        "Identify what's asked: isolate m in m / $div = $q.",
                        "Multiply both sides by $div.",
                        "m = $q × $div = $x.",
                        "Check: $x ÷ $div = $q ✓."
                    )
                )
            }
        }
    }

    private fun generateUnit7Geometry(rng: Random, tag: String): MathQuestion {
        return if (rng.nextBoolean()) {
            val b = rng.nextInt(4, 13) * 2
            val h = rng.nextInt(5, 15)
            val area = (b * h) / 2
            numQ(
                id = "unlim_u7_tri_$tag",
                unitId = 7,
                lessonId = "u7_l1",
                std = "6.GSR.5.1",
                domain = Domain.GEOMETRIC_SPATIAL,
                prompt = "Find the area (in sq cm) of a triangle with base $b cm and perpendicular height $h cm.",
                answer = area.toString(),
                hint1 = "Use A = (b × h) ÷ 2.",
                hint2 = "(${b} × $h) ÷ 2 = ${b / 2} × $h.",
                steps = listOf(
                    "Identify what's asked: find the area of a triangle with b = $b cm and h = $h cm.",
                    "Apply the triangle area formula A = 1/2 × b × h.",
                    "Compute 1/2 × $b × $h = ${b / 2} × $h = $area sq cm.",
                    "Check: double the triangle ($area × 2 = ${b * h}) matches the $b × $h parallelogram."
                )
            )
        } else {
            val l = rng.nextInt(3, 9)
            val w = rng.nextInt(2, 7)
            val h = rng.nextInt(2, 8)
            val vol = l * w * h
            numQ(
                id = "unlim_u7_vol_$tag",
                unitId = 7,
                lessonId = "u7_l4",
                std = "6.GSR.5.3",
                domain = Domain.GEOMETRIC_SPATIAL,
                prompt = "Find the volume (in cubic inches) of a rectangular prism measuring $l in by $w in by $h in.",
                answer = vol.toString(),
                hint1 = "Use V = l × w × h.",
                hint2 = "Multiply $l × $w = ${l * w}, then multiply by $h.",
                steps = listOf(
                    "Identify what's asked: find 3D interior volume of an $l × $w × $h prism.",
                    "Use V = length × width × height.",
                    "Base area = $l × $w = ${l * w}; Volume = ${l * w} × $h = $vol cubic inches.",
                    "Verified answer: $vol cubic inches."
                ),
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "$l", "width" to "$w", "height" to "$h")
            )
        }
    }

    private fun generateUnit8Integers(rng: Random, tag: String): MathQuestion {
        val a = rng.nextInt(8, 35)
        val b = rng.nextInt(5, 25)
        val ans = a + b
        return numQ(
            id = "unlim_u8_abs_$tag",
            unitId = 8,
            lessonId = "u8_l4",
            std = "6.NR.3.5",
            domain = Domain.NUMERICAL_REASONING,
            prompt = "Evaluate: |−$a| + |−$b|",
            answer = ans.toString(),
            hint1 = "Evaluate inside each absolute value bar first: |−$a| = $a and |−$b| = $b.",
            hint2 = "Add $a + $b.",
            steps = listOf(
                "Identify what's asked: evaluate the sum of two absolute values.",
                "Absolute value measures non-negative distance from 0: |−$a| = $a and |−$b| = $b.",
                "Add the two distances: $a + $b = $ans.",
                "Sanity check: distances from 0 are positive, so their sum $ans is positive."
            )
        )
    }

    private fun generateUnit9Coordinates(rng: Random, tag: String): MathQuestion {
        return if (rng.nextBoolean()) {
            val x = (if (rng.nextBoolean()) 1 else -1) * rng.nextInt(1, 9)
            val y = (if (rng.nextBoolean()) 1 else -1) * rng.nextInt(1, 9)
            coordQ(
                id = "unlim_u9_tap_$tag",
                unitId = 9,
                lessonId = "u9_l1",
                std = "6.PAR.8.1",
                prompt = "Tap on the coordinate plane to plot the ordered pair ($x, $y).",
                answerXY = "$x,$y",
                hint1 = "From (0, 0), move ${kotlin.math.abs(x)} units ${if (x >= 0) "RIGHT" else "LEFT"} first.",
                hint2 = "Then move ${kotlin.math.abs(y)} units ${if (y >= 0) "UP" else "DOWN"} and tap!",
                steps = listOf(
                    "Identify what's asked: plot ($x, $y) on the 4-quadrant coordinate plane.",
                    "Move horizontally along the x-axis to x = $x.",
                    "From there, move vertically parallel to the y-axis to y = $y.",
                    "Verified plotted point: ($x, $y)."
                )
            )
        } else {
            val leftX = -rng.nextInt(2, 9)
            val rightX = rng.nextInt(2, 9)
            val sharedY = (if (rng.nextBoolean()) 1 else -1) * rng.nextInt(1, 8)
            val dist = rightX - leftX
            numQ(
                id = "unlim_u9_dist_$tag",
                unitId = 9,
                lessonId = "u9_l3",
                std = "6.PAR.8.3",
                domain = Domain.PATTERNING_ALGEBRAIC,
                prompt = "Find the distance in units between ($leftX, $sharedY) and ($rightX, $sharedY).",
                answer = dist.toString(),
                hint1 = "Both points share y = $sharedY and sit on opposite sides of the y-axis.",
                hint2 = "Add |$leftX| + |$rightX|!",
                steps = listOf(
                    "Identify what's asked: find horizontal distance between ($leftX, $sharedY) and ($rightX, $sharedY).",
                    "Because $leftX and $rightX have opposite signs across the y-axis, add their absolute values.",
                    "|$leftX| + |$rightX| = ${-leftX} + $rightX = $dist.",
                    "Verified distance: $dist units."
                )
            )
        }
    }

    private fun generateUnit10Statistics(rng: Random, tag: String): MathQuestion {
        val center = rng.nextInt(8, 25)
        val d1 = rng.nextInt(2, 6)
        val d2 = rng.nextInt(1, 4)
        val list = listOf(center - d1, center - d2, center, center + d2, center + d1)
        return if (rng.nextBoolean()) {
            numQ(
                id = "unlim_u10_mean_$tag",
                unitId = 10,
                lessonId = "u10_l2",
                std = "6.NR.2.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Find the mean of this data set: ${list.shuffled(rng).joinToString(", ")}.",
                answer = center.toString(),
                hint1 = "Add all 5 numbers together, then divide by 5.",
                hint2 = "The sum is ${list.sum()}; divide ${list.sum()} ÷ 5!",
                steps = listOf(
                    "Identify what's asked: find the mean (balance point) of the 5 values.",
                    "Add all 5 values: ${list.joinToString(" + ")} = ${list.sum()}.",
                    "Divide the sum by 5 values: ${list.sum()} ÷ 5 = $center.",
                    "Sanity check: $center sits right in the middle of ${list.first()} and ${list.last()}."
                )
            )
        } else {
            val range = list.last() - list.first()
            numQ(
                id = "unlim_u10_range_$tag",
                unitId = 10,
                lessonId = "u10_l2",
                std = "6.NR.2.3",
                domain = Domain.NUMERICAL_REASONING,
                prompt = "Find the range of this data set: ${list.shuffled(rng).joinToString(", ")}.",
                answer = range.toString(),
                hint1 = "Find Maximum − Minimum.",
                hint2 = "Maximum is ${list.last()} and Minimum is ${list.first()}.",
                steps = listOf(
                    "Identify what's asked: find the total spread (range) of the data.",
                    "Locate Maximum = ${list.last()} and Minimum = ${list.first()}.",
                    "Subtract Maximum − Minimum: ${list.last()} − ${list.first()} = $range.",
                    "Verified range: $range."
                )
            )
        }
    }

    private fun gcdOf(a: Int, b: Int): Int = if (b == 0) a else gcdOf(b, a % b)
    private fun lcmOf(a: Int, b: Int): Int = (a / gcdOf(a, b)) * b
}
