package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.model.WatchExampleStep

/**
 * Cobb County / East Cobb Middle School Accelerated Math Sequence:
 * - Math 6/7 (`math_6_7`)
 * - Math 7/8 (`math_7_8`) — full 7-unit compacted 7th & 8th grade track
 * - Enhanced Algebra: Concepts & Connections (`enhanced_algebra`, 8th-grade HS Algebra I credit)
 */
object MiddleAcceleratedCourses {

    private fun q(
        prompt: String,
        correct: String,
        wrongs: List<String>,
        h1: String,
        h2: String,
        s1: String,
        s2: String,
        s3: String,
        s4: String,
        isNum: Boolean = false,
        visualType: VisualToolType = VisualToolType.NONE,
        visualConfig: Map<String, String> = emptyMap()
    ) = QuickQSpec(prompt, correct, wrongs, h1, h2, listOf(s1, s2, s3, s4), isNumeric = isNum, visualType = visualType, visualConfig = visualConfig)

    private fun ws(m: String, s: String, n: String) = WatchExampleStep(m, s, n)

    // =========================================================================
    // 1. MATH 7/8 (ECMS ACCELERATED 7TH–8TH GRADE TRACK — UNITS 7801..7807)
    // =========================================================================
    val math78Units: List<UnitSpec> = listOf(
        // Unit 7801: Rational Operations (No-Calc Fluency!)
        buildCourseUnit(
            id = 7801,
            title = "Rational Number Operations & Integers",
            subtitle = "Add, subtract, multiply & divide positive/negative fractions & decimals",
            standardCodes = "7.NR.1",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF2563EB,
            visualType = VisualToolType.INTEGER_NUMBER_LINE,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u1_l1", unitId = 7801, orderIndex = 1,
                    title = "Add & Subtract Signed Rationals",
                    subtitle = "Additive inverses, double negatives & signed fractions",
                    standardCode = "7.NR.1.2",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Add and Subtract Rational Numbers",
                    ixlUrl = "https://www.ixl.com/math/grade-7/add-and-subtract-rational-numbers",
                    miloTip = "Change subtraction into 'Add the Opposite' (Keep-Change-Change): a − (−b) = a + b!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Solve: −3.4 − (−5.9)",
                    watchSteps = listOf(
                        ws("−3.4 − (−5.9)", "Subtracting a negative flips into addition—Keep-Change-Change!", "Step 1: Keep-Change-Change"),
                        ws("= −3.4 + 5.9", "Opposite signs! Find the difference between 5.9 and 3.4.", "Step 2: Rewrite as addition"),
                        ws("5.9 − 3.4 = 2.5", "Since 5.9 has the bigger absolute value, the result stays POSITIVE!", "Step 3: Larger absolute value wins"),
                        ws("−3.4 − (−5.9) = +2.5  ✓", "On a number line, starting at −3.4 and moving 5.9 right lands at 2.5!", "Rule: −(−b) = +b")
                    ),
                    teachSteps = listOf(
                        TeachStep("Keep • Change • Change", "Subtracting a number is the same as adding its opposite: p − q = p + (−q).", "−4 − (−9) = −4 + 9 = 5", VisualToolType.INTEGER_NUMBER_LINE, mapOf("value" to "-4")),
                        TeachStep("Zero Pairs", "Any number plus its opposite equals 0: (−3/4) + 3/4 = 0!", "a + (−a) = 0")
                    ),
                    pretest = listOf(
                        q("Compute −12 + 7.", "-5", listOf("19", "-19", "5"), "Opposite signs: subtract 12 − 7.", "Keep the sign of 12 (negative).", "Compare |−12| = 12 and |7| = 7.", "12 − 7 = 5.", "−12 has larger magnitude, so −5.", "Answer: −5.", true),
                        q("Compute −6 − (−11).", "5", listOf("-17", "-5", "17"), "Subtracting a negative becomes addition!", "−6 + 11.", "Apply Keep-Change-Change: −6 + 11.", "11 − 6 = 5.", "Positive wins.", "Answer: 5.", true),
                        q("Compute −2/5 + (−1/5).", "-3/5", listOf("-1/5", "3/5", "-3/10"), "Same signs: add the numerators and keep the negative sign.", "−(2/5 + 1/5).", "Both are negative fifths.", "2/5 + 1/5 = 3/5.", "Keep negative sign → −3/5.", "−3/5.")
                    ),
                    guided = q("Evaluate −4.8 + 1.3.", "-3.5", listOf("3.5", "-6.1", "6.1"), "Different signs → subtract 4.8 − 1.3.", "Keep negative sign since 4.8 > 1.3.", "Find difference: 4.8 − 1.3 = 3.5.", "−4.8 has bigger absolute value.", "Apply negative sign.", "Answer: −3.5.", true),
                    practice = listOf(
                        q("Evaluate −3/4 − 1/2.", "-5/4", listOf("-1/4", "5/4", "-2/6"), "Common denominator is 4: 1/2 = 2/4.", "−3/4 + (−2/4).", "Rewrite as −3/4 + (−2/4).", "Add fifths/fourths: −(3 + 2)/4 = −5/4.", "Improper form: −5/4 (or −1.25).", "−5/4."),
                        q("A drone rises 18 ft from −25 ft elevation. What is its new elevation?", "-7", listOf("7", "-43", "43"), "Start at −25 and add +18.", "−25 + 18.", "25 − 18 = 7.", "Still below 0 (sea level).", "New elevation = −7 ft.", "Answer: −7.", true),
                        q("Which expression makes a ZERO PAIR with −8.25?", "+8.25", listOf("-8.25", "1/8.25", "0"), "Additive inverse has the opposite sign.", "−8.25 + ? = 0.", "Opposite of −8.25 is +8.25.", "−8.25 + 8.25 = 0.", "Zero pair confirmed.", "+8.25.")
                    )
                ),
                buildCourseLesson(
                    id = "m78_u1_l2", unitId = 7801, orderIndex = 2,
                    title = "Multiply & Divide Signed Rationals",
                    subtitle = "Sign rules, negative fractions & terminating vs. repeating decimals",
                    standardCode = "7.NR.1.8",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Multiply and Divide Rational Numbers",
                    ixlUrl = "https://www.ixl.com/math/grade-7/multiply-and-divide-rational-numbers",
                    miloTip = "Count the negative signs! EVEN count of negatives = POSITIVE answer; ODD count = NEGATIVE answer!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Solve: (−3/5) ÷ (−9/10)",
                    watchSteps = listOf(
                        ws("(−3/5) ÷ (−9/10)", "Two negatives divided together give a POSITIVE result!", "Step 1: Determine sign (+)"),
                        ws("= +(3/5) × (10/9)", "Keep 3/5, change ÷ to ×, flip 9/10 to 10/9!", "Step 2: Multiply by reciprocal"),
                        ws("= (3 × 10) / (5 × 9) = 30 / 45", "Or cross-cancel: 10/5 = 2 and 3/9 = 1/3!", "Step 3: Multiply & simplify"),
                        ws("= 2/3  ✓", "Positive 2/3!", "Rule: Same signs → (+), Opposite → (−)")
                    ),
                    teachSteps = listOf(
                        TeachStep("Signed × / ÷ Rule", "Same signs → POSITIVE; Different signs → NEGATIVE. This works for integers, decimals, and fractions!", "(−)(−) = +   |   (+)(−) = −"),
                        TeachStep("Long Division to Decimals", "Divide numerator ÷ denominator: if remainders hit 0 it terminates (3/8 = 0.375); if a remainder repeats it's repeating (2/3 = 0.666...).", "5/11 = 0.4545...")
                    ),
                    pretest = listOf(
                        q("Compute (−7) × (−4).", "28", listOf("-28", "-11", "11"), "Negative × Negative = Positive!", "7 × 4 = 28.", "Two negatives multiply to (+).", "7 × 4 = 28.", "Result is +28.", "Answer: 28.", true),
                        q("Compute (−48) ÷ 6.", "-8", listOf("8", "-6", "-42"), "Opposite signs → Negative!", "48 ÷ 6 = 8.", "Negative ÷ Positive = (−).", "48 ÷ 6 = 8.", "Attach minus sign → −8.", "Answer: −8.", true),
                        q("What is (−2) × (−3) × (−5)?", "-30", listOf("30", "-10", "15"), "Count the negatives: 3 (odd!).", "2 × 3 × 5 = 30.", "3 negative signs (odd) → negative.", "2 × 3 = 6; 6 × 5 = 30.", "Result: −30.", "Answer: −30.", true)
                    ),
                    guided = q("Evaluate (−0.6) × 1.5.", "-0.9", listOf("0.9", "-9", "-0.09"), "Opposite signs → negative; 6 × 15 = 90 with 2 decimal places.", "−0.90 = −0.9.", "Ignore signs: 6 × 15 = 90.", "2 decimal places → 0.90 = 0.9.", "Different signs → −0.9.", "Answer: −0.9.", true),
                    practice = listOf(
                        q("Convert −3/8 to a decimal.", "-0.375", listOf("-0.38", "0.375", "-0.333"), "Divide 3 ÷ 8 with long division, then keep the minus sign.", "1/8 = 0.125, so 3/8 = 3 × 0.125.", "3.000 ÷ 8 = 0.375.", "Terminates at thousandths.", "Apply negative sign.", "-0.375", true),
                        q("Divide (−2/3) ÷ (4/9).", "-3/2", listOf("3/2", "-8/27", "-2/3"), "Different signs → negative. Flip 4/9 to 9/4!", "−(2/3 × 9/4).", "Sign is negative.", "(2 × 9)/(3 × 4) = 18/12.", "Simplify 18/12 = 3/2 → −3/2.", "−3/2."),
                        q("A freezer cools −2.5°C per hour for 6 hours. What is the total temperature change?", "-15", listOf("15", "-8.5", "-12.5"), "Multiply −2.5 × 6.", "2.5 × 6 = 15.", "Rate = −2.5°C/hr; time = 6 hr.", "(−2.5)(6) = −15°C.", "Negative means cooling.", "−15.", true)
                    )
                )
            )
        ),

        // Unit 7802: Exponents, Roots & Scientific Notation
        buildCourseUnit(
            id = 7802,
            title = "Exponent Laws, Roots & Scientific Notation",
            subtitle = "Product/quotient/power rules, negative exponents, √/∛ & scientific notation",
            standardCodes = "8.NR.1 • 8.NR.2",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF8B5CF6,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u2_l1", unitId = 7802, orderIndex = 1,
                    title = "Integer Exponent Laws",
                    subtitle = "Product, Quotient, Power-of-Power, Zero & Negative Exponents",
                    standardCode = "8.NR.2.1",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 8th Grade: Multiplication and Division with Exponents",
                    ixlUrl = "https://www.ixl.com/math/grade-8/multiplication-and-division-with-exponents",
                    miloTip = "Same base? Multiply → ADD exponents! Divide → SUBTRACT exponents! Power of power → MULTIPLY exponents! Negative exponent → FLIP to denominator!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Simplify: (x³ · x⁵) / x²",
                    watchSteps = listOf(
                        ws("x³ · x⁵ = x^(3 + 5) = x⁸", "When multiplying matching bases, ADD the exponents: 3 + 5 = 8!", "Step 1: Product Rule (add)"),
                        ws("x⁸ / x² = x^(8 − 2)", "When dividing matching bases, SUBTRACT bottom from top!", "Step 2: Quotient Rule (subtract)"),
                        ws("= x⁶", "8 − 2 = 6, leaving x⁶!", "Step 3: Simplify exponent"),
                        ws("Check with x = 2: 2⁸ / 2² = 256 / 4 = 64 = 2⁶  ✓", "Remember x⁰ = 1 and x⁻ⁿ = 1/xⁿ!", "Rule: aᵐ·aⁿ = a^(m+n)")
                    ),
                    teachSteps = listOf(
                        TeachStep("The 5 Exponent Laws", "aᵐ·aⁿ = a^(m+n) | aᵐ/aⁿ = a^(m−n) | (aᵐ)ⁿ = a^(mn) | a⁰ = 1 | a⁻ⁿ = 1/aⁿ.", "(x²)³ = x⁶  |  5⁰ = 1"),
                        TeachStep("Square & Cube Roots", "√64 = 8 (since 8² = 64). ∛27 = 3 (since 3³ = 27). Non-perfect roots like √10 are irrational!", "3 < √10 < 4")
                    ),
                    pretest = listOf(
                        q("Simplify 4³ × 4⁵.", "4⁸", listOf("4¹⁵", "16⁸", "4²"), "Same base multiplying → ADD exponents!", "3 + 5 = 8.", "Keep base 4.", "Add exponents: 3 + 5 = 8.", "Do not multiply 4 × 4!", "4⁸."),
                        q("What is 9⁰?", "1", listOf("0", "9", "-1"), "Any nonzero number to the 0 power equals 1!", "Think 9² / 9² = 81/81.", "Quotient rule: 9²/9² = 9^(2−2) = 9⁰.", "81 ÷ 81 = 1.", "So 9⁰ = 1.", "Answer: 1.", true),
                        q("Between which two consecutive integers does √50 sit?", "7 and 8", listOf("6 and 7", "8 and 9", "24 and 26"), "Compare 50 to nearby perfect squares 49 and 64.", "7² = 49 and 8² = 64.", "49 < 50 < 64.", "Take roots: √49 < √50 < √64.", "7 < √50 < 8.", "Between 7 and 8.")
                    ),
                    guided = q("Simplify (x⁴)³ ÷ x⁵.", "x⁷", listOf("x²", "x¹²", "x¹⁷"), "Power rule first: 4×3 = 12, then subtract 5!", "x¹² ÷ x⁵.", "Power of power: (x⁴)³ = x^(4×3) = x¹².", "Quotient: x¹² ÷ x⁵ = x^(12−5).", "12 − 5 = 7.", "x⁷."),
                    practice = listOf(
                        q("Write 2⁻³ as a fraction.", "1/8", listOf("-8", "-6", "1/6"), "Negative exponent flips it to the denominator: 1 / 2³.", "2³ = 8.", "Apply negative exponent rule: 2⁻³ = 1 / 2³.", "2 × 2 × 2 = 8.", "Answer is positive 1/8 (never negative!).", "1/8."),
                        q("Evaluate ∛64 (cube root of 64).", "4", listOf("8", "16", "3"), "What number times itself 3 times makes 64?", "4 × 4 × 4 = ?", "Test 4³: 4 × 4 = 16.", "16 × 4 = 64.", "Therefore ∛64 = 4.", "Answer: 4.", true),
                        q("Which number is IRRATIONAL?", "√15", listOf("√36", "-7/9", "0.252525..."), "Irrationals are non-terminating, non-repeating decimals (roots of non-squares!).", "√36 = 6 (rational!).", "√36 = 6 is integer.", "−7/9 and repeating 0.2525... are fractions.", "15 is not a perfect square, so √15 is irrational.", "√15.")
                    )
                ),
                buildCourseLesson(
                    id = "m78_u2_l2", unitId = 7802, orderIndex = 2,
                    title = "Scientific Notation & Operations",
                    subtitle = "Write giant & tiny numbers as a × 10ⁿ (1 ≤ a < 10)",
                    standardCode = "8.NR.2.3",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 8th Grade: Convert Between Standard and Scientific Notation",
                    ixlUrl = "https://www.ixl.com/math/grade-8/convert-between-standard-and-scientific-notation",
                    miloTip = "Big numbers (≥ 10) have POSITIVE exponents; tiny decimals (< 1) have NEGATIVE exponents—and the front number MUST be between 1 and 9.999...!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Multiply: (3 × 10⁴) × (2.5 × 10³)",
                    watchSteps = listOf(
                        ws("(3 × 2.5) × (10⁴ × 10³)", "Regroup front numbers together and powers of 10 together!", "Step 1: Regroup coefficients & powers"),
                        ws("3 × 2.5 = 7.5", "Multiply the front numbers: 7.5 (already between 1 and 10!).", "Step 2: Multiply fronts"),
                        ws("10⁴ × 10³ = 10^(4+3) = 10⁷", "Add the exponents on base 10!", "Step 3: Add exponents"),
                        ws("7.5 × 10⁷  ✓", "7.5 × 10⁷ = 75,000,000!", "Rule: (a×10ᵐ)(b×10ⁿ) = (ab)×10^(m+n)")
                    ),
                    teachSteps = listOf(
                        TeachStep("Valid Scientific Notation", "First factor MUST satisfy 1 ≤ a < 10! So 42 × 10⁵ is NOT valid—shift it to 4.2 × 10⁶.", "5,300,000 = 5.3 × 10⁶"),
                        TeachStep("Tiny Decimals", "0.00047 shifts the decimal 4 places right to reach 4.7, so exponent is −4.", "0.00047 = 4.7 × 10⁻⁴")
                    ),
                    pretest = listOf(
                        q("Write 6,400,000 in scientific notation.", "6.4 × 10⁶", listOf("64 × 10⁵", "6.4 × 10⁵", "6.4 × 10⁻⁶"), "Place decimal after 6 → 6.4; count places right.", "6 spots from end to between 6 and 4.", "Move decimal left 6 places: 6.4.", "Large number → positive exponent +6.", "1 ≤ 6.4 < 10.", "6.4 × 10⁶."),
                        q("Write 0.0082 in scientific notation.", "8.2 × 10⁻³", listOf("8.2 × 10³", "82 × 10⁻⁴", "8.2 × 10⁻²"), "Small decimal < 1 gets a negative exponent.", "Count hops from 0.0082 to 8.2: 3 hops.", "Move decimal 3 places right → 8.2.", "Small decimal → exponent −3.", "Check: 8.2 ÷ 1000 = 0.0082.", "8.2 × 10⁻³."),
                        q("Multiply (4 × 10⁵) × (2 × 10⁴).", "8 × 10⁹", listOf("8 × 10²⁰", "6 × 10⁹", "8 × 10¹"), "Multiply 4 × 2, and ADD exponents 5 + 4.", "4 × 2 = 8; 10⁵ × 10⁴ = 10⁹.", "Multiply fronts: 4 × 2 = 8.", "Add exponents: 5 + 4 = 9.", "8 × 10⁹.", "8 × 10⁹.")
                    ),
                    guided = q("Divide (9 × 10⁸) ÷ (3 × 10²).", "3 × 10⁶", listOf("3 × 10⁴", "6 × 10⁶", "3 × 10¹⁰"), "Divide 9 ÷ 3 and SUBTRACT exponents 8 − 2.", "9÷3=3; 10^(8−2).", "9 ÷ 3 = 3.", "10⁸ ÷ 10² = 10^(8−2) = 10⁶.", "Combine: 3 × 10⁶.", "3 × 10⁶."),
                    practice = listOf(
                        q("Rewrite 35 × 10⁴ in proper scientific notation.", "3.5 × 10⁵", listOf("3.5 × 10³", "0.35 × 10⁶", "3.5 × 10⁴"), "35 ÷ 10 = 3.5, so raise exponent by +1 to keep value equal!", "35 = 3.5 × 10¹.", "35 = 3.5 × 10¹.", "(3.5 × 10¹) × 10⁴ = 3.5 × 10⁵.", "Proper form: 1 ≤ 3.5 < 10.", "3.5 × 10⁵."),
                        q("How many times larger is 6 × 10⁷ than 2 × 10⁴?", "3,000", listOf("300", "30,000", "4,000"), "Divide (6 × 10⁷) ÷ (2 × 10⁴).", "3 × 10³.", "6 ÷ 2 = 3.", "10⁷ ÷ 10⁴ = 10³ = 1,000.", "3 × 1,000 = 3,000 times larger.", "3,000", true),
                        q("Standard form of 2.09 × 10⁻² is:", "0.0209", listOf("209", "0.209", "0.00209"), "10⁻² shifts the decimal 2 places LEFT.", "2.09 → 0.209 → 0.0209.", "Start at 2.09.", "Shift left 2 spots (add 1 leading zero).", "0.0209.", "0.0209", true)
                    )
                )
            )
        ),

        // Unit 7803: Proportions, Percent Change & Scale Drawings
        buildCourseUnit(
            id = 7803,
            title = "Proportional Relationships & Percent Change",
            subtitle = "Constant of proportionality k = y/x, percent error, tax/tip & scale drawings",
            standardCodes = "7.PAR.4",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFFF59E0B,
            visualType = VisualToolType.RATIO_TAPE,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u3_l1", unitId = 7803, orderIndex = 1,
                    title = "Constant of Proportionality (y = kx)",
                    subtitle = "Identify proportional graphs through (0, 0) and find k = y/x",
                    standardCode = "7.PAR.4.4",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Find the Constant of Proportionality from a Graph",
                    ixlUrl = "https://www.ixl.com/math/grade-7/find-the-constant-of-proportionality-from-a-graph",
                    miloTip = "A graph is proportional ONLY IF it is a straight line passing through the Origin (0, 0)! And k is always y ÷ x!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find k from Point (4, 18)",
                    watchSteps = listOf(
                        ws("Line goes through (0, 0) and (4, 18)", "Straight line through (0,0) proves it's proportional!", "Step 1: Verify proportional"),
                        ws("k = y ÷ x = 18 ÷ 4", "Always put output y on TOP and input x on BOTTOM!", "Step 2: Divide y ÷ x"),
                        ws("18 ÷ 4 = 4.5", "The constant of proportionality k is 4.5 (what 1 unit equals!).", "Step 3: Unit rate = k"),
                        ws("Equation: y = 4.5x  ✓", "At x = 1, y = 4.5—meaning (1, 4.5) is always the unit rate point!", "Rule: y = kx")
                    ),
                    teachSteps = listOf(
                        TeachStep("Two Rules for Proportional Graphs", "(1) Must be a STRAIGHT line, AND (2) Must pass through (0, 0). y = 3x + 2 is linear, NOT proportional!", "k = y / x"),
                        TeachStep("Complex Unit Rates", "If you walk 3/4 mile in 1/2 hour, divide (3/4) ÷ (1/2) = 3/2 = 1.5 mph!", "Speed = Distance ÷ Time")
                    ),
                    pretest = listOf(
                        q("If (5, 35) lies on a proportional line, what is k?", "7", listOf("1/7", "30", "40"), "k = y ÷ x.", "35 ÷ 5.", "Take y = 35 and x = 5.", "35 ÷ 5 = 7.", "Equation is y = 7x.", "Answer: 7.", true),
                        q("Which equation is proportional?", "y = 4.2x", listOf("y = 4.2x + 5", "y = x²", "y = 10/x"), "Proportional equations have form y = kx with + 0!", "Passes through (0, 0).", "Plug x = 0 into y = 4.2x → y = 0.", "y = 4.2x + 5 starts at (0, 5), not (0, 0).", "Only y = 4.2x matches y = kx.", "y = 4.2x."),
                        q("Sam reads 2/3 of a chapter in 1/4 hour. What is his rate in chapters/hour?", "8/3", listOf("1/6", "3/8", "2/12"), "Rate = Chapters ÷ Hours = (2/3) ÷ (1/4).", "Multiply 2/3 × 4/1.", "(2/3) ÷ (1/4) = (2/3) × 4.", "= 8/3 chapters per hour.", "2 2/3 chapters/hr.", "8/3.")
                    ),
                    guided = q("A proportional table has (3, 13.5) and (7, y). Find y.", "31.5", listOf("27", "17.5", "35"), "Find k = 13.5 ÷ 3 first, then multiply by 7.", "k = 4.5; 4.5 × 7 = ?", "k = 13.5 ÷ 3 = 4.5.", "Equation: y = 4.5x.", "Plug x = 7: 4.5 × 7 = 31.5.", "Answer: 31.5.", true),
                    practice = listOf(
                        q("In y = 12x, what does the point (1, 12) represent?", "The unit rate k = 12 per 1 unit", listOf("The y-intercept only", "Total after 12 hours", "Not on the line"), "On ANY proportional graph, (1, k) is the unit rate!", "x = 1 means 1 unit.", "At x = 1, y = 12(1) = 12.", "(1, k) always shows the unit rate.", "12 units of y per 1 unit of x.", "The unit rate k = 12 per 1 unit."),
                        q("A blueprint scale is 1 in : 6 ft. How long is a 4.5-inch wall in real life?", "27", listOf("10.5", "1.33", "24"), "Multiply 4.5 in × 6 ft/in.", "4×6 = 24; 0.5×6 = 3.", "Scale factor = 6 ft per inch.", "4.5 × 6 = 27 ft.", "Real wall is 27 ft.", "27", true),
                        q("If two similar triangles have side scale factor 3, what happens to their AREA?", "Multiplies by 9 (3²)", listOf("Multiplies by 3", "Multiplies by 6", "Stays the same"), "Area scales by k²!", "3 × 3 = 9.", "Length × k and Width × k.", "New Area = (k·l)(k·w) = k²·Area.", "3² = 9× larger!", "Multiplies by 9 (3²).")
                    )
                ),
                buildCourseLesson(
                    id = "m78_u3_l2", unitId = 7803, orderIndex = 2,
                    title = "Percent Increase, Decrease, Tax & Tip",
                    subtitle = "Multipliers (1 + r) and (1 − r), markups & % change = |diff|/original",
                    standardCode = "7.PAR.4.9",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Percent of Change",
                    ixlUrl = "https://www.ixl.com/math/grade-7/percent-of-change",
                    miloTip = "Percent change ALWAYS divides by the ORIGINAL (starting) amount—never the new amount!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find % Change: $40 → $50",
                    watchSteps = listOf(
                        ws("Change = $50 − $40 = $10 increase", "Subtract to find how much the price moved!", "Step 1: Amount of change"),
                        ws("Divide by ORIGINAL: $10 ÷ $40", "Always divide by the starting price ($40), NEVER $50!", "Step 2: Change ÷ Original"),
                        ws("10 / 40 = 1/4 = 0.25", "Simplify to decimal 0.25.", "Step 3: Convert to decimal"),
                        ws("0.25 × 100 = 25% increase  ✓", "Shortcuts: 25% off = ×0.75; 8% tax = ×1.08!", "Rule: %Change = |New−Old| / Old × 100")
                    ),
                    teachSteps = listOf(
                        TeachStep("One-Step Percent Multipliers", "A 15% discount leaves 85% (× 0.85). A 6% Cobb County sales tax pays 106% (× 1.06)!", "Total = Price × 0.85 × 1.06"),
                        TeachStep("Percent Change & Percent Error", "% Change = |New − Old| ÷ Old × 100. % Error = |Guess − Actual| ÷ Actual × 100.", "Divide by ORIGINAL / ACTUAL!")
                    ),
                    pretest = listOf(
                        q("A $60 jacket is 25% off. What is the sale price?", "45", listOf("15", "35", "48"), "25% off means you pay 75% (0.75 × 60).", "25% of 60 = 15; 60 − 15.", "Discount = 0.25 × 60 = $15.", "Sale price = 60 − 15 = $45.", "Check: 0.75 × 60 = 45.", "Answer: 45.", true),
                        q("Attendance rose from 80 to 100 students. What is the percent increase?", "25", listOf("20", "125", "15"), "Divide change (20) by ORIGINAL (80)!", "20 ÷ 80 = 0.25.", "Increase = 100 − 80 = 20.", "Divide by original 80: 20/80 = 1/4 = 0.25.", "0.25 = 25% increase.", "25", true),
                        q("A $30 meal gets an 18% tip. What is the total bill?", "35.40", listOf("35.4", "5.40", "31.80"), "Multiply 30 × 1.18 (or find 18% of 30 and add).", "0.18 × 30 = $5.40.", "Tip = 0.18 × 30 = $5.40.", "Total = $30 + $5.40 = $35.40.", "30 × 1.18 = 35.40.", "35.40", true)
                    ),
                    guided = q("You estimated 45 marbles, but the jar actually holds 50. What is your percent error?", "10", listOf("11.1", "5", "90"), "Divide error |45 − 50| by ACTUAL (50).", "5 ÷ 50 = 0.10.", "|45 − 50| = 5.", "Divide by actual 50: 5/50 = 0.10.", "0.10 × 100 = 10%.", "10", true),
                    practice = listOf(
                        q("Simple Interest I = Prt: Find interest on $400 at 5% for 3 years.", "60", listOf("20", "460", "120"), "I = 400 × 0.05 × 3.", "0.05 × 400 = 20 per year.", "P = 400, r = 0.05, t = 3.", "400 × 0.05 = 20.", "20 × 3 = $60 interest.", "Answer: 60.", true),
                        q("A store buys skateboards for $50 and marks them up 40%. Selling price?", "70", listOf("20", "90", "65"), "Markup adds 40% of 50 (or 50 × 1.40).", "0.40 × 50 = 20.", "Markup = 0.40 × 50 = $20.", "Price = 50 + 20 = $70.", "50 × 1.40 = 70.", "70", true),
                        q("A $100 item goes UP 20%, then DOWN 20%. What is the final price?", "96", listOf("100", "98", "90"), "Step 1: $100 × 1.20 = $120. Step 2: $120 × 0.80!", "20% of 120 is $24 off!", "Up 20%: 100 × 1.20 = $120.", "Down 20%: 0.20 × 120 = $24 off.", "120 − 24 = $96 (NOT $100!).", "96", true)
                    )
                )
            )
        ),

        // Unit 7804: Multi-Step Equations & Inequalities
        buildCourseUnit(
            id = 7804,
            title = "Multi-Step Equations & Inequalities",
            subtitle = "Distribute, combine like terms, variables on both sides & flipping inequality signs",
            standardCodes = "7.PAR.3 • 8.PAR.3",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFFEC4899,
            visualType = VisualToolType.BALANCE_SCALE,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u4_l1", unitId = 7804, orderIndex = 1,
                    title = "Two-Step & Multi-Step Equations",
                    subtitle = "Distribute → Combine Like Terms → Variables on Both Sides",
                    standardCode = "7.PAR.3.1",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 7th Grade: Solve Two-Step Equations",
                    ixlUrl = "https://www.ixl.com/math/grade-7/solve-two-step-equations",
                    miloTip = "Don't Panic — Follow DC-SAM: Distribute, Combine like terms, Move variable to one side, Undo Add/Sub, Undo Mult/Div!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: 3(x − 4) + 2 = 2x + 7",
                    watchSteps = listOf(
                        ws("3x − 12 + 2 = 2x + 7", "First Distribute 3 across (x − 4)!", "Step 1: Distribute"),
                        ws("3x − 10 = 2x + 7", "Combine −12 + 2 = −10 on the left side.", "Step 2: Combine like terms"),
                        ws("3x − 2x − 10 = 7   →   x − 10 = 7", "Subtract 2x from both sides so x sits on ONE side!", "Step 3: Collect variables"),
                        ws("x = 17   (Check: 3(13)+2 = 41 = 2(17)+7 ✓)", "Add 10 to both sides: x = 17!", "Rule: Distribute → Combine → Isolate")
                    ),
                    teachSteps = listOf(
                        TeachStep("Reverse PEMDAS to Isolate x", "For 4x + 7 = 31: peel off the '+ 7' FIRST (4x = 24), then divide by 4 (x = 6)!", "Undo +/− BEFORE ×/÷", VisualToolType.BALANCE_SCALE, mapOf("coeff" to "4", "constLeft" to "7", "constRight" to "31")),
                        TeachStep("One Solution vs. None vs. Infinite", "x = 5 → 1 solution; 4 = 9 (false!) → No solution; 5 = 5 (always true!) → Infinitely many solutions.", "2x + 3 = 2x + 7 → No Solution")
                    ),
                    pretest = listOf(
                        q("Solve 5x − 9 = 26.", "7", listOf("3.4", "17", "5"), "Add 9 to both sides first!", "5x = 35.", "Add 9: 5x = 26 + 9 = 35.", "Divide by 5: x = 35 ÷ 5.", "Check: 5(7) − 9 = 26 ✓.", "x = 7.", true),
                        q("Solve 2(x + 6) = 30.", "9", listOf("12", "18", "21"), "Distribute 2 (or divide both sides by 2!).", "x + 6 = 15.", "Divide by 2: x + 6 = 15.", "Subtract 6: x = 9.", "Check: 2(9 + 6) = 30 ✓.", "x = 9.", true),
                        q("Solve 7x + 2 = 4x + 20.", "6", listOf("2", "9", "3"), "Subtract 4x from both sides first.", "3x + 2 = 20.", "Subtract 4x: 3x + 2 = 20.", "Subtract 2: 3x = 18.", "Divide by 3: x = 6.", "x = 6.", true)
                    ),
                    guided = q("Solve −3(x − 5) = 18.", "-1", listOf("1", "11", "-11"), "Divide both sides by −3 (or distribute −3)!", "x − 5 = −6.", "Divide by −3: x − 5 = 18 ÷ (−3) = −6.", "Add 5 to both sides: x = −6 + 5.", "x = −1.", "Check: −3(−1−5) = −3(−6) = 18 ✓.", true),
                    practice = listOf(
                        q("How many solutions does 4(x + 2) = 4x + 8 have?", "Infinitely many solutions", listOf("Zero solutions", "Exactly one (x = 0)", "Exactly one (x = 2)"), "Distribute the left side: 4x + 8 = 4x + 8!", "Subtract 4x: 8 = 8 (always true!).", "Distribute: 4x + 8 = 4x + 8.", "Subtract 4x → 8 = 8.", "True for EVERY x!", "Infinitely many solutions."),
                        q("How many solutions does 3x + 5 = 3x − 2 have?", "No solution", listOf("Infinitely many", "x = 7/6", "x = 0"), "Subtract 3x from both sides.", "5 = −2 is FALSE!", "Subtract 3x: 5 = −2.", "Never true for any x.", "Zero solutions exist.", "No solution."),
                        q("Solve x/4 − 3 = 5.", "32", listOf("8", "2", "20"), "Add 3 first, then multiply by 4.", "x/4 = 8.", "Add 3: x/4 = 8.", "Multiply by 4: x = 8 × 4 = 32.", "Check: 32/4 − 3 = 8 − 3 = 5 ✓.", "x = 32.", true)
                    )
                ),
                buildCourseLesson(
                    id = "m78_u4_l2", unitId = 7804, orderIndex = 2,
                    title = "Two-Step Inequalities (The Negative Flip!)",
                    subtitle = "Solve & graph inequalities when multiplying/dividing by negatives",
                    standardCode = "7.PAR.3.2",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 7th Grade: Solve Two-Step Inequalities",
                    ixlUrl = "https://www.ixl.com/math/grade-7/solve-two-step-inequalities",
                    miloTip = "GOLDEN RULE: Whenever you multiply or divide BOTH sides by a NEGATIVE number, FLIP the inequality sign!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: −4x + 5 > 21",
                    watchSteps = listOf(
                        ws("−4x + 5 > 21   →   −4x > 16", "Subtract 5 first—subtracting NEVER flips the inequality sign!", "Step 1: Subtract 5 (no flip)"),
                        ws("Divide BOTH sides by −4...", "ALERT! We are dividing by a NEGATIVE (−4)!", "Step 2: Spot negative divisor"),
                        ws("FLIP > to <   →   x < 16 ÷ (−4)", "Flipping > into < keeps the inequality true!", "Step 3: FLIP the sign!"),
                        ws("x < −4  ✓   (Test x = −5: 20 + 5 = 25 > 21 ✓)", "Open circle at −4, shaded left!", "Rule: × or ÷ negative = FLIP sign")
                    ),
                    teachSteps = listOf(
                        TeachStep("Why Negatives Flip Signs", "True: 2 < 5. Multiply by −1: −2 is GREATER than −5 (−2 > −5)! So multiplying/dividing by a negative ALWAYS flips the sign.", "−2x ≥ 10  →  x ≤ −5"),
                        TeachStep("Check with a Test Point", "Pick an easy number inside your shaded region (like 0 if shaded) and plug it back into the ORIGINAL inequality!", "Test point = 100% guarantee")
                    ),
                    pretest = listOf(
                        q("Solve −3x ≤ 15.", "x >= -5", listOf("x <= -5", "x >= 5", "x <= 5"), "Dividing by −3 FLIPS ≤ to ≥!", "15 ÷ (−3) = −5.", "Divide both sides by −3.", "Flip ≤ to ≥.", "x ≥ −5.", "x >= -5"),
                        q("Solve 2x − 7 > 9.", "x > 8", listOf("x < 8", "x > 1", "x >= 8"), "Add 7, divide by +2 (positive → NO flip!).", "2x > 16.", "Add 7: 2x > 16.", "Divide by +2 (no flip!).", "x > 8.", "x > 8"),
                        q("Which value is a solution to −5x + 1 < −9?", "3", listOf("0", "1", "2"), "Solve −5x < −10 → x > 2 (strictly greater than 2!).", "Plug 3 in: −15 + 1 = −14 < −9!", "Subtract 1: −5x < −10.", "Divide by −5 & flip: x > 2.", "3 > 2 works (2 gives −9, not < −9).", "3")
                    ),
                    guided = q("Solve −2x + 11 ≥ 3.", "x <= 4", listOf("x >= 4", "x <= -4", "x >= -7"), "Subtract 11 (−2x ≥ −8), then divide by −2 and FLIP!", "−8 ÷ (−2) = +4.", "Subtract 11: −2x ≥ −8.", "Divide by −2 and FLIP ≥ to ≤.", "x ≤ 4.", "x <= 4"),
                    practice = listOf(
                        q("Does solving x/5 + 4 < 1 require flipping the sign?", "No — dividing/multiplying by +5 stays <", listOf("Yes — because the right side becomes negative", "Yes — always flip on fractions", "Yes — subtract flips the sign"), "Only × or ÷ by a NEGATIVE flips the sign!", "x/5 < −3 → multiply by +5.", "x/5 < −3.", "Multiply both sides by POSITIVE 5.", "Sign does NOT flip → x < −15.", "No — stays <"),
                        q("Maya has $40 and spends $6 per game. She needs at least $10 left for food. Which inequality fits?", "40 − 6g ≥ 10", listOf("40 − 6g ≤ 10", "6g − 40 ≥ 10", "40 + 6g ≥ 10"), "'At least $10 left' means ≥ 10!", "Start 40 minus 6g.", "Remaining = 40 − 6g.", "At least 10 means ≥ 10.", "40 − 6g ≥ 10 (max 5 games).", "40 − 6g ≥ 10"),
                        q("Solve 5 − x < 2.", "x > 3", listOf("x < 3", "x > -3", "x < -3"), "Subtract 5: −x < −3, then divide by −1 and FLIP!", "x > 3.", "Subtract 5: −x < −3.", "Divide by −1 and flip < to >.", "x > 3.", "x > 3")
                    )
                )
            )
        ),

        // Unit 7805: Linear Functions & Systems
        buildCourseUnit(
            id = 7805,
            title = "Linear Functions, Slope & Systems",
            subtitle = "Rate of change m = Δy/Δx, slope-intercept y = mx + b, and systems of equations",
            standardCodes = "8.PAR.4",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF10B981,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u5_l1", unitId = 7805, orderIndex = 1,
                    title = "Slope (m) & y = mx + b",
                    subtitle = "Find slope between two points and write linear equations",
                    standardCode = "8.PAR.4.1",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 8th Grade: Slope-Intercept Form — Write an Equation",
                    ixlUrl = "https://www.ixl.com/math/grade-8/slope-intercept-form-write-an-equation",
                    miloTip = "Slope m = Rise / Run = (y₂ − y₁) / (x₂ − x₁), and b is where the line crosses the y-axis at x = 0!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Write y = mx + b Through (2, 7) & (5, 16)",
                    watchSteps = listOf(
                        ws("m = (16 − 7) / (5 − 2) = 9 / 3 = 3", "Find slope m = Rise ÷ Run = (y₂ − y₁)/(x₂ − x₁)!", "Step 1: Compute slope m"),
                        ws("Plug (2, 7) and m = 3 into y = mx + b", "Now hunt for the y-intercept b using one point!", "Step 2: Substitute (x, y) and m"),
                        ws("7 = 3(2) + b  →  7 = 6 + b  →  b = 1", "Solve for b: 7 − 6 = 1.", "Step 3: Solve for b"),
                        ws("y = 3x + 1  ✓   (Check (5,16): 3(5)+1 = 16 ✓)", "Slope 3, y-intercept 1!", "Rule: m = Δy/Δx, then solve for b")
                    ),
                    teachSteps = listOf(
                        TeachStep("Slope Types", "Positive slope climbs ↗, Negative falls ↘, Horizontal y = c has slope 0, Vertical x = c has UNDEFINED slope!", "m = (y₂ − y₁) / (x₂ − x₁)"),
                        TeachStep("Functions vs. Non-Functions", "Every input x gets AT MOST ONE output y (passes the Vertical Line Test)!", "1 input → 1 output = Function")
                    ),
                    pretest = listOf(
                        q("Find the slope between (1, 4) and (3, 12).", "4", listOf("1/4", "8", "3"), "m = (12 − 4) / (3 − 1).", "8 ÷ 2.", "Δy = 12 − 4 = 8.", "Δx = 3 − 1 = 2.", "m = 8 / 2 = 4.", "Slope = 4.", true),
                        q("In y = −5x + 9, what are the slope and y-intercept?", "m = −5, b = 9", listOf("m = 9, b = −5", "m = 5, b = 9", "m = −5x, b = 9"), "Compare directly to y = mx + b!", "m is the coefficient of x.", "m = −5 (falls 5 every 1 right).", "b = 9 (crosses y-axis at (0, 9)).", "Never include x inside m!", "m = −5, b = 9."),
                        q("Which set of points is NOT a function?", "{(2, 5), (2, 8), (4, 1)}", listOf("{(1, 5), (2, 5), (3, 5)}", "{(0, 1), (1, 2), (2, 3)}", "{(-1, 4), (0, 4)}"), "A function cannot repeat an x-value with two different y's!", "Look for matching x-coordinates.", "x = 2 maps to BOTH 5 and 8!", "Fails the vertical line test.", "Repeating y's are fine; repeating x's break functions.", "{(2, 5), (2, 8), (4, 1)}.")
                    ),
                    guided = q("Write the equation of a line with slope −2 passing through (3, 1).", "y = -2x + 7", listOf("y = -2x + 1", "y = -2x - 5", "y = 2x + 7"), "Plug into 1 = −2(3) + b.", "1 = −6 + b → b = 7.", "Substitute m = −2, x = 3, y = 1.", "1 = −6 + b → b = 7.", "Check: −2(3) + 7 = 1 ✓.", "y = -2x + 7"),
                    practice = listOf(
                        q("What is the slope of the horizontal line y = 6?", "0", listOf("6", "Undefined", "1"), "Rise is 0 between any two points on y = 6!", "(6 − 6) / Δx = 0.", "Pick (0, 6) and (5, 6).", "m = (6 − 6)/(5 − 0) = 0/5 = 0.", "Horizontal = 0 slope; Vertical = Undefined.", "Answer: 0.", true),
                        q("A gym charges $35 signup + $20/month. Write cost C after m months.", "C = 20m + 35", listOf("C = 35m + 20", "C = 55m", "C = 20m − 35"), "Recurring rate ($20/month) = slope; one-time fee ($35) = b!", "y = rate·x + start.", "Rate = 20 per month.", "Initial fee = 35.", "C = 20m + 35.", "C = 20m + 35"),
                        q("Find slope of 2x + 4y = 12 by converting to y = mx + b.", "-1/2", listOf("2", "-2", "3"), "Subtract 2x, then divide every term by 4.", "4y = −2x + 12 → y = (−2/4)x + 3.", "Subtract 2x: 4y = −2x + 12.", "Divide by 4: y = −(1/2)x + 3.", "Slope m = −1/2.", "-1/2")
                    )
                ),
                buildCourseLesson(
                    id = "m78_u5_l2", unitId = 7805, orderIndex = 2,
                    title = "Systems of Linear Equations",
                    subtitle = "Intersection point, substitution & elimination",
                    standardCode = "8.PAR.4.2",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 8th Grade: Solve a System of Equations by Substitution",
                    ixlUrl = "https://www.ixl.com/math/grade-8/solve-a-system-of-equations-by-substitution",
                    miloTip = "Parallel lines (same slope, different y-intercept) NEVER cross → No Solution! Same line → Infinitely Many Solutions!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: y = 2x + 1 and y = x + 6",
                    watchSteps = listOf(
                        ws("Since both equal y:  2x + 1 = x + 6", "Set the two y-expressions equal to each other!", "Step 1: Substitute y"),
                        ws("2x − x + 1 = 6  →  x = 5", "Subtract x and subtract 1: x = 5!", "Step 2: Solve for x"),
                        ws("y = 5 + 6 = 11", "Plug x = 5 back into EITHER equation to get y = 11.", "Step 3: Solve for y"),
                        ws("Solution: (5, 11)  ✓", "Check both: 2(5)+1 = 11 and 5+6 = 11!", "Rule: Solution (x, y) is intersection")
                    ),
                    teachSteps = listOf(
                        TeachStep("Elimination Shortcut", "Add or subtract equations vertically to cancel one variable! In x + y = 10 and x − y = 4, adding gives 2x = 14 → x = 7, y = 3.", "Add equations to cancel +y and −y"),
                        TeachStep("Zero, One, or Infinite Intersections", "Different slopes → 1 solution. Same slope + different b → 0 solutions (parallel). Same slope + same b → ∞ solutions.", "Check slopes first!")
                    ),
                    pretest = listOf(
                        q("Solve the system: x + y = 12 and x − y = 2.", "(7, 5)", listOf("(5, 7)", "(8, 4)", "(6, 6)"), "Add the two equations vertically!", "2x = 14 → x = 7.", "Add: (x+x) + (y−y) = 14 → 2x = 14.", "x = 7.", "7 + y = 12 → y = 5.", "(7, 5)"),
                        q("How many solutions does y = 3x + 2 and y = 3x − 5 have?", "No solution (parallel lines)", listOf("One solution", "Infinitely many", "Two solutions"), "Compare slopes (3 vs 3) and y-intercepts (2 vs −5).", "Same slope, different y-intercepts!", "Slopes both equal 3.", "Intercepts differ (2 ≠ −5).", "Parallel lines never intersect.", "No solution (parallel lines)"),
                        q("Solve: y = 4x and 2x + y = 18.", "(3, 12)", listOf("(4, 16)", "(2, 8)", "(6, 24)"), "Substitute 4x in for y in the second equation.", "2x + 4x = 18.", "6x = 18 → x = 3.", "y = 4(3) = 12.", "Check: 2(3) + 12 = 18 ✓.", "(3, 12)")
                    ),
                    guided = q("Solve: y = 5x − 3 and y = 2x + 9.", "(4, 17)", listOf("(3, 12)", "(2, 7)", "(4, 11)"), "Set 5x − 3 = 2x + 9.", "3x = 12 → x = 4.", "5x − 3 = 2x + 9 → 3x = 12 → x = 4.", "y = 2(4) + 9 = 17.", "Check: 5(4) − 3 = 17 ✓.", "(4, 17)"),
                    practice = listOf(
                        q("Two movie clubs: Plan A costs $10 + $5/movie; Plan B costs $22 + $3/movie. When do they cost the same?", "6 movies", listOf("4 movies", "5 movies", "8 movies"), "Set 10 + 5m = 22 + 3m.", "2m = 12.", "Subtract 3m: 10 + 2m = 22.", "2m = 12 → m = 6 movies.", "Both cost $40 at 6 movies.", "6 movies"),
                        q("Is (2, −1) a solution to BOTH 3x + y = 5 and x − 2y = 4?", "Yes", listOf("No — fails first", "No — fails second", "No — fails both"), "Plug x = 2, y = −1 into BOTH equations!", "3(2)+(−1)=5 ✓; 2−2(−1)=4 ✓.", "Eq 1: 3(2) + (−1) = 6 − 1 = 5 ✓.", "Eq 2: 2 − 2(−1) = 2 + 2 = 4 ✓.", "Satisfies both!", "Yes"),
                        q("Solve by elimination: 2x + 3y = 19 and 2x + y = 11.", "(3.5, 4)", listOf("(4, 3)", "(2, 5)", "(5, 3)"), "Subtract the bottom equation from the top one!", "2y = 8 → y = 4.", "Subtract: 2y = 8 → y = 4.", "Plug into 2x + 4 = 11 → 2x = 7.", "x = 3.5.", "(3.5, 4)")
                    )
                )
            )
        ),

        // Unit 7806: Geometry, Pythagorean Theorem & Volume
        buildCourseUnit(
            id = 7806,
            title = "Transformations, Pythagorean Theorem & 3D Volume",
            subtitle = "Translations/rotations/dilations, parallel angles, a² + b² = c² & cylinders/cones/spheres",
            standardCodes = "8.GSR.8 • 7.GSR.5",
            domain = Domain.GEOMETRIC_SPATIAL,
            accentHex = 0xFF06B6D4,
            visualType = VisualToolType.POLYGON_NET,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u6_l1", unitId = 7806, orderIndex = 1,
                    title = "The Pythagorean Theorem (a² + b² = c²)",
                    subtitle = "Find missing hypotenuse c or leg a/b, plus 3D/grid distance",
                    standardCode = "8.GSR.8.2",
                    domain = Domain.GEOMETRIC_SPATIAL,
                    ixlSkillName = "IXL 8th Grade: Pythagorean Theorem — Find the Hypotenuse",
                    ixlUrl = "https://www.ixl.com/math/grade-8/pythagorean-theorem-find-the-hypotenuse",
                    miloTip = "c is ALWAYS the longest side across from the 90° box! ADD squares (a² + b²) to find c; SUBTRACT squares (c² − a²) to find a missing leg!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find Missing Leg b: a = 9, c = 15",
                    watchSteps = listOf(
                        ws("9² + b² = 15²", "Careful! 15 is the hypotenuse c (across from 90°), NOT a leg!", "Step 1: Label legs vs. hypotenuse"),
                        ws("81 + b² = 225", "Square 9 and 15.", "Step 2: Square known sides"),
                        ws("b² = 225 − 81 = 144", "Subtract 81 from 225 because we're hunting for a shorter LEG!", "Step 3: Subtract to isolate leg²"),
                        ws("b = √144 = 12  ✓   (3-4-5 triangle × 3!)", "Take the square root: b = 12!", "Rule: Leg = √(c² − a²)")
                    ),
                    teachSteps = listOf(
                        TeachStep("Famous Right-Triangle Triples", "Memorize (3, 4, 5), (5, 12, 13), (8, 15, 17), and multiples like (6, 8, 10) for instant speed!", "a² + b² = c²"),
                        TeachStep("Volume of Cylinders, Cones & Spheres", "Cylinder = πr²h | Cone = (1/3)πr²h (1/3 of cylinder!) | Sphere = (4/3)πr³. Watch Diameter vs. Radius (r = d ÷ 2)!", "V_cone = (1/3)πr²h")
                    ),
                    pretest = listOf(
                        q("Find hypotenuse c of a right triangle with legs 6 cm and 8 cm.", "10", listOf("14", "48", "28"), "c = √(6² + 8²).", "36 + 64 = 100.", "6² + 8² = 36 + 64 = 100.", "c = √100.", "c = 10 cm.", "Answer: 10.", true),
                        q("Find missing leg a when b = 12 and hypotenuse c = 13.", "5", listOf("25", "1", "17"), "a = √(13² − 12²).", "169 − 144 = 25.", "13² − 12² = 169 − 144 = 25.", "a = √25 = 5.", "Classic 5-12-13 right triangle!", "Answer: 5.", true),
                        q("Find distance between (1, 2) and (4, 6) on the coordinate plane.", "5", listOf("7", "12", "25"), "Horizontal run = 3, vertical rise = 4.", "Pythagorean distance: √(3² + 4²).", "Δx = 4 − 1 = 3.", "Δy = 6 − 2 = 4.", "d = √(3² + 4²) = √25 = 5.", "Answer: 5.", true)
                    ),
                    guided = q("Is a triangle with sides 7, 10, 12 a right triangle?", "No (49 + 100 = 149 ≠ 144)", listOf("Yes (7² + 10² = 12²)", "Yes (7 + 10 > 12)", "Cannot tell"), "Test the Pythagorean Converse: does a² + b² == c²?", "7² = 49, 10² = 100, 12² = 144.", "Compute 7² + 10² = 49 + 100 = 149.", "Compute 12² = 144.", "149 ≠ 144 → NOT a right triangle.", "No (49 + 100 = 149 ≠ 144)"),
                    practice = listOf(
                        q("A cylinder has radius 3 cm and height 10 cm. Volume in terms of π?", "90π", listOf("30π", "60π", "300π"), "V = πr²h.", "π(3²)(10).", "r² = 3² = 9.", "V = π × 9 × 10 = 90π cm³.", "If a cone had same r & h: 30π!", "90π"),
                        q("A cone has the EXACT same radius and height as a cylinder of volume 75 cm³. Cone volume?", "25", listOf("225", "37.5", "50"), "A cone is ALWAYS 1/3 the volume of a matching cylinder!", "75 ÷ 3.", "V_cone = (1/3) V_cylinder.", "75 ÷ 3 = 25 cm³.", "Three cones fill one cylinder!", "Answer: 25.", true),
                        q("Rotating (4, −2) 90° counterclockwise around the origin moves it to:", "(2, 4)", listOf("(-4, 2)", "(-2, -4)", "(4, 2)"), "90° CCW rule: (x, y) → (−y, x)!", "−(−2) = +2, x = 4.", "Apply rule (x, y) → (−y, x).", "−y = −(−2) = 2.", "New point: (2, 4) in Quadrant I.", "(2, 4)")
                    )
                )
            )
        ),

        // Unit 7807: Probability, Scatter Plots & Math 7/8 Capstone
        buildCourseUnit(
            id = 7807,
            title = "Probability, Scatter Plots & Math 7/8 Capstone",
            subtitle = "Compound probability, trend lines & ECMS Math 7/8 synthesis",
            standardCodes = "GMAS",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFFEAB308,
            visualType = VisualToolType.DOT_PLOT_MEAN,
            lessons = listOf(
                buildCourseLesson(
                    id = "m78_u7_l1", unitId = 7807, orderIndex = 1,
                    title = "Compound Probability & Scatter Plot Trends",
                    subtitle = "Independent vs. dependent events & lines of best fit",
                    standardCode = "7.PR.6 • 8.FGR",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Probability of Independent and Dependent Events",
                    ixlUrl = "https://www.ixl.com/math/grade-7/probability-of-independent-and-dependent-events",
                    miloTip = "For 'A AND THEN B', MULTIPLY the probabilities! Watch 'without replacement'—the denominator drops by 1 on the second draw!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: Two Red Marbles WITHOUT Replacement (3 Red, 5 Blue)",
                    watchSteps = listOf(
                        ws("Total = 3 + 5 = 8 marbles", "Count total marbles before the first draw.", "Step 1: Total outcomes"),
                        ws("1st Draw Red = 3 / 8", "3 red out of 8 total!", "Step 2: First draw P(A)"),
                        ws("2nd Draw Red (no replacement!) = 2 / 7", "1 red was kept out, leaving 2 reds and 7 total marbles!", "Step 3: Adjust remaining pool"),
                        ws("P(both red) = (3/8) × (2/7) = 6/56 = 3/28  ✓", "Multiply both probabilities together!", "Rule: P(A and B) = P(A) × P(B|A)")
                    ),
                    teachSteps = listOf(
                        TeachStep("Compound Probability", "Flipping a coin AND rolling a die: multiply P(H) × P(6) = (1/2)(1/6) = 1/12.", "AND = Multiply"),
                        TeachStep("Scatter Plot Association", "Points rising ↗ = Positive; falling ↘ = Negative; random cloud = No association. Use line of best fit y = mx + b to predict!", "Correlation ≠ Causation")
                    ),
                    pretest = listOf(
                        q("Probability of flipping Heads twice in a row?", "1/4", listOf("1/2", "1/3", "2/4"), "(1/2) × (1/2).", "Independent events multiply!", "P(H) = 1/2.", "P(H then H) = (1/2)(1/2) = 1/4.", "25% chance.", "1/4"),
                        q("As study hours increase, missed test questions decrease. What association is this?", "Negative association", listOf("Positive association", "No association", "Quadratic association"), "One goes UP while the other goes DOWN → Negative!", "Slope of trend line is negative.", "x rises while y falls.", "Graph slopes downward ↘.", "Negative association.", "Negative association"),
                        q("A spinner lands on Blue 3/10 of the time. Out of 200 spins, expect how many Blues?", "60", listOf("30", "20", "120"), "Multiply probability × total trials.", "(3/10) × 200.", "Expected = (3/10) × 200.", "200 ÷ 10 = 20; 20 × 3 = 60.", "60 Blue spins.", "Answer: 60.", true)
                    ),
                    guided = q("A bag holds 4 green and 6 yellow chips. Draw 2 WITHOUT replacement. P(both green)?", "2/15", listOf("4/25", "16/100", "2/9"), "(4/10) × (3/9).", "Simplify 12/90.", "First green: 4/10.", "Second green (kept out!): 3/9.", "(4/10)(3/9) = 12/90 = 2/15.", "2/15"),
                    practice = listOf(
                        q("Line of best fit for hot cocoa sales vs. temp (°F) is y = −2.5x + 240. Predict sales at 60°F.", "90", listOf("150", "120", "60"), "Plug x = 60 into y = −2.5x + 240.", "−2.5(60) = −150.", "y = −2.5(60) + 240.", "= −150 + 240.", "= 90 cups.", "Answer: 90.", true),
                        q("Which sample is BIASED for finding all ECMS students' favorite sport?", "Surveying only the school track team", listOf("Randomly picking 50 ID numbers", "Surveying every 10th student entering school", "Random sample from homerooms"), "Surveying only athletes skews results toward sports!", "Not representative of whole school.", "Random samples give every student an equal chance.", "Track-only excludes non-athletes.", "Biased sample!", "Surveying only the school track team"),
                        q("Solve 2(3x − 4) + 1 = 5x + 2 (Math 7/8 Capstone Check!).", "9", listOf("7", "11", "5"), "Distribute 2 → 6x − 8 + 1 = 5x + 2.", "6x − 7 = 5x + 2.", "6x − 7 = 5x + 2.", "Subtract 5x: x − 7 = 2.", "x = 9.", "Answer: 9.", true)
                    )
                )
            )
        )
    )

    // =========================================================================
    // 2. MATH 6/7 (ACCELERATED 6TH GRADE BRIDGE — UNITS 6701..6703)
    // =========================================================================
    val math67Units: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 6701,
            title = "6th Ratios, Percents & 7th Negative Operations",
            subtitle = "Compacted Grade 6 ratios/equations + Grade 7 signed rational fluency",
            standardCodes = "6.NR.4 • 7.NR.1",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF2563EB,
            visualType = VisualToolType.RATIO_TAPE,
            lessons = listOf(
                buildCourseLesson(
                    id = "m67_l1", unitId = 6701, orderIndex = 1,
                    title = "Proportional Ratios & Signed Arithmetic",
                    subtitle = "Bridge from 6th unit rates straight into 7th negative operations",
                    standardCode = "6.NR.4 • 7.NR.1",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Calculate Unit Rates with Fractions",
                    ixlUrl = "https://www.ixl.com/math/grade-7/calculate-unit-rates-with-fractions",
                    miloTip = "Math 6/7 moves fast: use Keep-Change-Flip for fraction unit rates and Keep-Change-Change for negative subtraction!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: 3/5 Mile in 1/4 Hour",
                    watchSteps = listOf(
                        ws("Speed = (3/5) ÷ (1/4)", "Unit rate divides miles by hours!", "Step 1: Distance ÷ Time"),
                        ws("= (3/5) × (4/1) = 12/5", "Keep 3/5, change to ×, flip 1/4 to 4/1!", "Step 2: Multiply by reciprocal"),
                        ws("12/5 = 2.4 mph", "2 and 2/5 miles per hour.", "Step 3: Convert to decimal"),
                        ws("Check: 2.4 × 0.25 hr = 0.6 mi = 3/5 mi  ✓", "Spot on!", "Rule: Complex unit rate = a/b ÷ c/d")
                    ),
                    teachSteps = listOf(
                        TeachStep("6/7 Accelerated Bridge", "Combine 6th ratio tables/percents with 7th negative rational ops so you're ready for Math 7/8!", "k = y / x"),
                        TeachStep("Negative Signs in Equations", "Solve −3x + 8 = 23 by subtracting 8 (−3x = 15) then dividing by −3 (x = −5)!", "x = −5")
                    ),
                    pretest = listOf(
                        q("Compute −15 − (−9).", "-6", listOf("-24", "6", "24"), "−15 + 9.", "15 − 9 = 6, keep negative.", "Keep-Change-Change: −15 + 9.", "15 − 9 = 6.", "Negative wins → −6.", "-6", true),
                        q("A recipe uses 3/4 cup sugar for 1/2 batch. Sugar per FULL batch?", "1.5", listOf("3/8", "2/3", "1.25"), "(3/4) ÷ (1/2).", "3/4 × 2 = 6/4 = 1.5.", "(3/4) × (2/1) = 6/4.", "6/4 = 3/2 = 1.5 cups.", "Twice 3/4 is 1.5.", "1.5", true),
                        q("Solve 4x − 5 = −21.", "-4", listOf("4", "-6.5", "6.5"), "Add 5 to −21 first!", "4x = −16.", "Add 5: 4x = −21 + 5 = −16.", "Divide by 4: x = −4.", "Check: 4(−4) − 5 = −21 ✓.", "-4", true)
                    ),
                    guided = q("Find the price of a $48 backpack after a 15% discount.", "40.8", listOf("7.2", "33", "42.5"), "48 × 0.85.", "10% is $4.80; 5% is $2.40 → $7.20 off.", "Discount = 0.15 × 48 = $7.20.", "48 − 7.20 = $40.80.", "48 × 0.85 = 40.8.", "40.8", true),
                    practice = listOf(
                        q("Evaluate (−2/3) × (−9/4).", "3/2", listOf("-3/2", "6/12", "-2/3"), "Negative × Negative = Positive!", "18/12 = 3/2.", "Sign is (+).", "(2 × 9)/(3 × 4) = 18/12.", "Simplify: 3/2 (or 1.5).", "3/2"),
                        q("Solve −2x > 14.", "x < -7", listOf("x > -7", "x < 7", "x > 7"), "Dividing by −2 flips > to <!", "14 ÷ (−2) = −7.", "Divide by −2.", "Flip > to <.", "x < −7.", "x < -7"),
                        q("What is 35% of 160?", "56", listOf("48", "64", "52"), "0.35 × 160.", "10% = 16 → 30% = 48, 5% = 8.", "30% of 160 = 48.", "5% of 160 = 8.", "48 + 8 = 56.", "56", true)
                    )
                )
            )
        )
    )

    // =========================================================================
    // 3. ENHANCED ALGEBRA: CONCEPTS & CONNECTIONS (MATH 8/9 HS CREDIT — 8901..8903)
    // =========================================================================
    val enhancedAlgebraUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 8901,
            title = "Linear Systems, Quadratics & Exponentials (Algebra I)",
            subtitle = "Factoring, Quadratic Formula, Exponential Growth/Decay & EOC Prep",
            standardCodes = "A.PAR.4 • A.PAR.6",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF8B5CF6,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "ea_l1", unitId = 8901, orderIndex = 1,
                    title = "Factoring Quadratics & Solving ax² + bx + c = 0",
                    subtitle = "Zero Product Property, vertex form & Quadratic Formula",
                    standardCode = "A.PAR.6.2",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Algebra 1: Solve a Quadratic Equation by Factoring",
                    ixlUrl = "https://www.ixl.com/math/algebra-1/solve-a-quadratic-equation-by-factoring",
                    miloTip = "For x² + bx + c = 0, hunt for two numbers that MULTIPLY to c and ADD to b—and don't forget to flip their signs for the roots!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Factor & Solve: x² − 5x − 14 = 0",
                    watchSteps = listOf(
                        ws("Find p · q = −14   and   p + q = −5", "We need two numbers multiplying to −14 and adding to −5!", "Step 1: Product-Sum hunt"),
                        ws("Try −7 and +2:  (−7)(2) = −14 ✓  |  −7 + 2 = −5 ✓", "−7 and +2 nail BOTH conditions!", "Step 2: Pair (−7, +2)"),
                        ws("(x − 7)(x + 2) = 0", "Factor into two binomials!", "Step 3: Factored form"),
                        ws("x = 7   or   x = −2  ✓", "Zero Product Property: set each factor = 0!", "Rule: Roots flip factor signs")
                    ),
                    teachSteps = listOf(
                        TeachStep("Difference of Squares & GCF", "Always pull out a GCF first! And a² − b² = (a − b)(a + b), like x² − 49 = (x − 7)(x + 7).", "x² − b² = (x−b)(x+b)"),
                        TeachStep("Exponential Functions y = a·bˣ", "b > 1 is Exponential Growth (e.g., 12% growth → b = 1.12); 0 < b < 1 is Decay (e.g., 15% decay → b = 0.85)!", "y = a(1 ± r)ˣ")
                    ),
                    pretest = listOf(
                        q("Factor x² + 7x + 12.", "(x + 3)(x + 4)", listOf("(x + 2)(x + 6)", "(x + 1)(x + 12)", "(x - 3)(x - 4)"), "Multiply to 12, add to 7!", "3 × 4 = 12 and 3 + 4 = 7.", "Product = 12, Sum = 7.", "3 and 4 work.", "Write (x + 3)(x + 4).", "(x + 3)(x + 4)"),
                        q("What are the solutions (zeros) of (x − 6)(x + 5) = 0?", "x = 6, −5", listOf("x = −6, 5", "x = 6, 5", "x = −30"), "Set x − 6 = 0 and x + 5 = 0.", "Signs flip!", "x − 6 = 0 → x = 6.", "x + 5 = 0 → x = −5.", "Zeros are 6 and −5.", "x = 6, −5"),
                        q("A population of 500 bacteria DOUBLES every hour. Equation after h hours?", "P = 500(2)^h", listOf("P = 500 + 2h", "P = 2(500)^h", "P = 500(0.5)^h"), "Exponential form: y = start · (growth factor)^time.", "Start = 500; factor = 2.", "Initial value a = 500.", "Multiplier b = 2.", "P = 500(2)^h.", "P = 500(2)^h")
                    ),
                    guided = q("Solve x² − 81 = 0 (positive root).", "9", listOf("81", "40.5", "3"), "Difference of squares: (x − 9)(x + 9) = 0.", "√81 = 9.", "x² = 81.", "x = ±√81 = ±9.", "Positive root is 9.", "Answer: 9.", true),
                    practice = listOf(
                        q("Find the vertex of the parabola y = 2(x − 3)² + 5.", "(3, 5)", listOf("(-3, 5)", "(3, -5)", "(2, 5)"), "Vertex form is a(x − h)² + k → vertex (h, k)!", "Watch the minus inside (x − 3)!", "Compare to a(x − h)² + k.", "h = +3 (opposite of −3!), k = +5.", "Vertex is (3, 5).", "(3, 5)"),
                        q("Simplify √72 completely.", "6√2", listOf("8√9", "36√2", "3√8"), "Pull out the largest perfect square factor of 72 (36!).", "√(36 × 2) = 6√2.", "72 = 36 × 2.", "√36 = 6.", "6√2.", "6√2"),
                        q("A car worth $24,000 loses 15% value per year. What is the decay base b?", "0.85", listOf("0.15", "1.15", "85"), "Losing 15% keeps 100% − 15% = 85% = 0.85!", "1 − 0.15 = 0.85.", "Decay multiplier b = 1 − r.", "1 − 0.15 = 0.85.", "Equation: V = 24000(0.85)^t.", "0.85", true)
                    )
                )
            )
        )
    )

    // =========================================================================
    // 0A. GRADE 7 MATH (STANDARD MIDDLE SCHOOL — UNITS 701..705)
    // =========================================================================
    val grade7Units: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 701,
            title = "Rational Numbers & Integer Ops",
            subtitle = "Add, subtract, multiply & divide positive and negative numbers",
            standardCodes = "7.NR.1",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF2563EB,
            visualType = VisualToolType.INTEGER_NUMBER_LINE,
            lessons = listOf(
                buildCourseLesson(
                    id = "g7_u1_l1", unitId = 701, orderIndex = 1,
                    title = "Add & Subtract Integers & Fractions",
                    subtitle = "Number lines, zero pairs & signed fraction arithmetic",
                    standardCode = "7.NR.1.2",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Add and Subtract Integers",
                    ixlUrl = "https://www.ixl.com/math/grade-7/add-and-subtract-integers",
                    miloTip = "Turn subtraction into adding the opposite: a − (−b) = a + b!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Solve: −8 − (−5)",
                    watchSteps = listOf(
                        ws("−8 − (−5)", "Subtracting a negative flips into addition!", "Step 1: Keep-Change-Change"),
                        ws("= −8 + 5", "Different signs: subtract 8 − 5 = 3.", "Step 2: Find difference"),
                        ws("= −3  ✓", "Since 8 > 5, keep the negative sign!", "Answer: −3")
                    ),
                    teachSteps = listOf(
                        TeachStep("Keep-Change-Change", "Subtracting −b is the same as adding +b.", "−7 − (−10) = −7 + 10 = 3", VisualToolType.INTEGER_NUMBER_LINE, mapOf("value" to "-7")),
                        TeachStep("Same vs. Different Signs", "Same signs add & keep sign; opposite signs subtract & take the larger magnitude's sign.", "|−9| > |4| → negative")
                    ),
                    pretest = listOf(
                        q("Compute −14 + 9.", "-5", listOf("5", "-23", "23"), "Opposite signs: 14 − 9.", "Keep negative sign.", "Compare 14 and 9.", "14 − 9 = 5.", "14 has negative sign.", "−5", true),
                        q("Compute −5 − (−12).", "7", listOf("-17", "-7", "17"), "Subtracting a negative becomes addition.", "−5 + 12.", "Rewrite as −5 + 12.", "12 − 5 = 7.", "Positive wins.", "7", true),
                        q("Evaluate −3.5 + (−2.5).", "-6", listOf("-1", "1", "6"), "Same negative signs add together.", "3.5 + 2.5 = 6.", "Both are negative.", "Add magnitudes: 3.5 + 2.5 = 6.", "Keep negative → −6.", "-6", true)
                    ),
                    guided = q("Compute −9 + 4.", "-5", listOf("5", "-13", "13"), "Start at −9 and move 4 right.", "9 − 4 = 5.", "Start at −9.", "Move 4 units right.", "Land on −5.", "-5", true),
                    practice = listOf(
                        q("Compute 6 − (−7).", "13", listOf("-1", "1", "-13"), "6 − (−7) becomes 6 + 7.", "Double negative makes plus.", "6 + 7.", "= 13.", "Check: 13.", "13", true),
                        q("A diver at −18 ft rises 11 ft. New depth?", "-7", listOf("7", "-29", "29"), "−18 + 11.", "18 − 11 = 7.", "Start −18.", "Add +11.", "−7 ft.", "-7", true),
                        q("Evaluate −1/4 + 3/4.", "1/2", listOf("-1", "1", "-1/2"), "3/4 − 1/4 = 2/4.", "Simplify 2/4.", "Common denominator 4.", "(−1 + 3)/4 = 2/4.", "2/4 = 1/2.", "1/2")
                    )
                ),
                buildCourseLesson(
                    id = "g7_u1_l2", unitId = 701, orderIndex = 2,
                    title = "Multiply & Divide Signed Numbers",
                    subtitle = "Sign rules for integer & rational products and quotients",
                    standardCode = "7.NR.1.8",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Multiply and Divide Integers",
                    ixlUrl = "https://www.ixl.com/math/grade-7/multiply-and-divide-integers",
                    miloTip = "Two matching signs make a POSITIVE; two opposite signs make a NEGATIVE!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Solve: (−6) × (−4)",
                    watchSteps = listOf(
                        ws("(−6) × (−4)", "Multiply magnitudes first: 6 × 4 = 24.", "Step 1: Multiply numbers"),
                        ws("(−) × (−) = (+)", "Same signs always produce a POSITIVE product!", "Step 2: Apply sign rule"),
                        ws("= +24  ✓", "Answer is +24!", "Rule: Same signs → +")
                    ),
                    teachSteps = listOf(
                        TeachStep("Product & Quotient Signs", "(+)(+) = +, (−)(−) = +, (+)(−) = −, (−)(+) = −.", "−36 ÷ 9 = −4"),
                        TeachStep("Three Factors", "Multiply signs two at a time—an odd count of negatives stays negative!", "(−2)(−3)(−1) = −6")
                    ),
                    pretest = listOf(
                        q("Compute (−7) × 6.", "-42", listOf("42", "-1", "-13"), "Different signs → negative.", "7 × 6 = 42.", "Opposite signs make negative.", "7 × 6 = 42.", "Combine sign & product.", "-42", true),
                        q("Compute (−54) ÷ (−9).", "6", listOf("-6", "9", "-9"), "Same signs → positive.", "54 ÷ 9 = 6.", "Negative ÷ negative = positive.", "54 ÷ 9 = 6.", "Answer: 6.", "6", true),
                        q("Evaluate (−2) × (−5) × (−3).", "-30", listOf("30", "-10", "10"), "Three negative factors → negative.", "2 × 5 × 3 = 30.", "(−2)(−5) = 10.", "10 × (−3) = −30.", "Final: −30.", "-30", true)
                    ),
                    guided = q("Compute (−48) ÷ 8.", "-6", listOf("6", "-8", "8"), "Different signs → negative.", "48 ÷ 8 = 6.", "Negative ÷ positive = negative.", "48 ÷ 8 = 6.", "Result: −6.", "-6", true),
                    practice = listOf(
                        q("Compute (−9) × (−8).", "72", listOf("-72", "17", "-17"), "Same signs → positive.", "9 × 8 = 72.", "Two negatives multiply to positive.", "9 × 8 = 72.", "Answer: 72.", "72", true),
                        q("Compute (−1/2) × (4/5).", "-2/5", listOf("2/5", "-4/7", "4/10"), "Multiply numerators & denominators, keep negative.", "−4/10 simplifies to −2/5.", "Different signs → negative.", "1×4 / 2×5 = 4/10.", "Simplify → −2/5.", "-2/5"),
                        q("Compute 60 ÷ (−12).", "-5", listOf("5", "-4", "4"), "Different signs → negative.", "60 ÷ 12 = 5.", "Positive ÷ negative = negative.", "60 ÷ 12 = 5.", "Answer: −5.", "-5", true)
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 702,
            title = "Proportional Relationships & Percents",
            subtitle = "Unit rates, constant k = y/x, percent change & markups",
            standardCodes = "7.PAR.4",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF10B981,
            visualType = VisualToolType.RATIO_TAPE,
            lessons = listOf(
                buildCourseLesson(
                    id = "g7_u2_l1", unitId = 702, orderIndex = 1,
                    title = "Constant of Proportionality (y = kx)",
                    subtitle = "Find k from tables, graphs & unit rates",
                    standardCode = "7.PAR.4.4",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 7th Grade: Find the Constant of Proportionality",
                    ixlUrl = "https://www.ixl.com/math/grade-7/find-the-constant-of-proportionality-from-a-table",
                    miloTip = "Always divide y ÷ x to find the constant k, and confirm every row gives the same ratio!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: (4, 18) & (6, 27)",
                    watchSteps = listOf(
                        ws("k = y ÷ x = 18 ÷ 4 = 4.5", "Divide y by x on the first point!", "Step 1: Compute y/x"),
                        ws("Check 27 ÷ 6 = 4.5 ✓", "Same constant! So the equation is y = 4.5x.", "Step 2: Write y = kx")
                    ),
                    teachSteps = listOf(
                        TeachStep("Formula k = y / x", "Proportional graphs always form a straight line passing through (0, 0).", "y = kx"),
                        TeachStep("Percent Change", "Percent change = |New − Old| ÷ Old × 100%.", "(Δ / Original) × 100%")
                    ),
                    pretest = listOf(
                        q("If y = 7.5x passes through (4, y), what is k?", "7.5", listOf("4", "30", "1.875"), "Look at the coefficient in y = kx.", "k is the multiplier before x.", "Compare to y = kx.", "k = 7.5.", "Check: 4 × 7.5 = 30.", "7.5", true),
                        q("A store marks up a $40 jacket by 25%. Sale price before tax?", "50", listOf("30", "42.5", "65"), "Find 25% of $40 and add it.", "0.25 × 40 = 10.", "25% of 40 = $10.", "40 + 10 = $50.", "New price: $50.", "50", true),
                        q("What is 30% of 120?", "36", listOf("40", "24", "3.6"), "0.30 × 120.", "10% is 12, so 30% is 3 × 12.", "Convert 30% = 0.30.", "0.30 × 120 = 36.", "Answer: 36.", "36", true)
                    ),
                    guided = q("A proportional line passes through (5, 35). What is k?", "7", listOf("30", "40", "175"), "Compute k = y ÷ x.", "35 ÷ 5.", "k = y / x.", "35 ÷ 5 = 7.", "y = 7x.", "7", true),
                    practice = listOf(
                        q("Tickets drop from $50 to $40. What percent decrease is that?", "20%", listOf("10%", "25%", "80%"), "Divide the drop ($10) by original ($50).", "10 ÷ 50 = 0.20.", "Drop = 50 − 40 = 10.", "10 / 50 = 0.20.", "= 20%.", "20%"),
                        q("If 3 notebooks cost $7.50, how much do 8 notebooks cost?", "20", listOf("18", "24", "15"), "Find unit price first: 7.50 ÷ 3 = 2.50.", "Multiply 2.50 × 8.", "Unit price = $2.50.", "8 × $2.50 = $20.", "Answer: $20.", "20", true),
                        q("Which equation is proportional?", "y = 3.2x", listOf("y = 3x + 2", "y = x²", "y = 5/x"), "Proportional equations have form y = kx with no +b.", "Only y = 3.2x passes through (0,0) linearly.", "Check y when x=0.", "Must equal 0 and be linear.", "y = 3.2x.", "y = 3.2x")
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 703,
            title = "Expressions & Two-Step Equations",
            subtitle = "Combine like terms, distribute & solve px + q = r",
            standardCodes = "7.PAR.2 • 7.PAR.3",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF8B5CF6,
            visualType = VisualToolType.BALANCE_SCALE,
            lessons = listOf(
                buildCourseLesson(
                    id = "g7_u3_l1", unitId = 703, orderIndex = 1,
                    title = "Solve Two-Step Equations",
                    subtitle = "Undo addition/subtraction first, then multiply/divide",
                    standardCode = "7.PAR.3.1",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 7th Grade: Solve Two-Step Equations",
                    ixlUrl = "https://www.ixl.com/math/grade-7/solve-two-step-equations",
                    miloTip = "Unwrap x in reverse PEMDAS order: undo + or − first, then ÷ or ×!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: 4x − 7 = 21",
                    watchSteps = listOf(
                        ws("4x − 7 = 21  →  +7 both sides", "Add 7 first to isolate 4x.", "Step 1: Undo subtraction"),
                        ws("4x = 28  →  ÷ 4  →  x = 7  ✓", "Divide both sides by 4!", "Step 2: Divide")
                    ),
                    teachSteps = listOf(
                        TeachStep("Reverse Order", "Undo +/− outside the variable term before undoing ×/÷.", "3x + 5 = 20 → 3x = 15 → x = 5", VisualToolType.BALANCE_SCALE, mapOf("lhs" to "3x+5", "rhs" to "20")),
                        TeachStep("Distributive Property", "Multiply the outside factor by EVERY term inside: a(b + c) = ab + ac.", "2(x − 4) = 2x − 8")
                    ),
                    pretest = listOf(
                        q("Solve for x: 3x + 5 = 26", "7", listOf("9", "6", "10"), "Subtract 5 first.", "21 ÷ 3 = 7.", "3x = 26 − 5 = 21.", "x = 21 ÷ 3.", "x = 7.", "7", true),
                        q("Expand 4(2x − 3).", "8x − 12", listOf("8x − 3", "6x − 12", "8x + 12"), "Multiply 4 by both 2x and −3.", "4·2x = 8x; 4·(−3) = −12.", "Distribute 4.", "8x − 12.", "Check signs.", "8x − 12"),
                        q("Solve for x: 5x − 9 = 16", "5", listOf("4", "7", "1.4"), "Add 9 first.", "25 ÷ 5.", "5x = 16 + 9 = 25.", "x = 25 ÷ 5 = 5.", "x = 5.", "5", true)
                    ),
                    guided = q("Solve for x: 2x + 8 = 22", "7", listOf("15", "11", "6"), "Subtract 8 from 22 first.", "14 ÷ 2.", "2x = 22 − 8 = 14.", "x = 14 ÷ 2 = 7.", "Verify: 2(7)+8=22.", "7", true),
                    practice = listOf(
                        q("Solve for x: 6x − 4 = 32", "6", listOf("5", "7", "4"), "Add 4 to 32 first.", "36 ÷ 6.", "6x = 36.", "x = 6.", "6(6)−4=32 ✓.", "6", true),
                        q("Combine like terms: 7x − 3 − 2x + 9", "5x + 6", listOf("9x + 6", "5x − 12", "11x"), "Group x terms and constant terms.", "7x−2x=5x; −3+9=6.", "7x − 2x = 5x.", "−3 + 9 = +6.", "5x + 6.", "5x + 6"),
                        q("Solve for x: 4x + 9 = 37", "7", listOf("8", "6", "11"), "Subtract 9 first.", "28 ÷ 4.", "4x = 28.", "x = 7.", "Check: 4(7)+9=37.", "7", true)
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 704,
            title = "Scale Drawings, Circles & Volume",
            subtitle = "Circumference, circle area πr², scale factor & prisms",
            standardCodes = "7.GSR.5",
            domain = Domain.GEOMETRIC_SPATIAL,
            accentHex = 0xFFF59E0B,
            visualType = VisualToolType.POLYGON_NET,
            lessons = listOf(
                buildCourseLesson(
                    id = "g7_u4_l1", unitId = 704, orderIndex = 1,
                    title = "Circles: Circumference & Area",
                    subtitle = "C = 2πr = πd and A = πr²",
                    standardCode = "7.GSR.5.4",
                    domain = Domain.GEOMETRIC_SPATIAL,
                    ixlSkillName = "IXL 7th Grade: Circumference and Area of Circles",
                    ixlUrl = "https://www.ixl.com/math/grade-7/area-and-circumference-of-circles",
                    miloTip = "Radius is HALF the diameter! Always check whether a problem gives r or d before plugging into πr²!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find Area for r = 5 cm",
                    watchSteps = listOf(
                        ws("A = π × r² = π × 5²", "Square the radius 5 first (5 × 5 = 25).", "Step 1: Square radius"),
                        ws("≈ 3.14 × 25 = 78.5 cm²  ✓", "Multiply 25 by π ≈ 3.14!", "Step 2: Multiply by π")
                    ),
                    teachSteps = listOf(
                        TeachStep("Circumference vs. Area", "Circumference (border) uses diameter: C = πd. Area (inside) squares radius: A = πr².", "r = d ÷ 2"),
                        TeachStep("Scale Drawings", "Multiply drawing measurements by the scale factor k to get actual size.", "Actual = Drawing × k")
                    ),
                    pretest = listOf(
                        q("A circle has radius r = 4 in. Exact area in terms of π?", "16π", listOf("8π", "4π", "32π"), "Use A = πr².", "4² = 16.", "r = 4.", "A = π(4²) = 16π.", "16π in².", "16π"),
                        q("A circle has diameter 10 cm. Exact circumference?", "10π", listOf("5π", "25π", "100π"), "Use C = πd.", "d = 10.", "C = π × d.", "10π cm.", "Answer: 10π.", "10π"),
                        q("Map scale is 1 in = 15 miles. How far is 3.5 inches?", "52.5", listOf("45", "35", "18.5"), "Multiply 3.5 × 15.", "3×15 + 0.5×15.", "3 × 15 = 45.", "0.5 × 15 = 7.5 → 52.5.", "52.5 miles.", "52.5", true)
                    ),
                    guided = q("Circle diameter = 12 m. What is its radius r?", "6", listOf("24", "12", "36"), "Radius is half the diameter.", "12 ÷ 2.", "r = d / 2.", "12 ÷ 2 = 6.", "r = 6 m.", "6", true),
                    practice = listOf(
                        q("Circle radius = 6. Exact area in terms of π?", "36π", listOf("12π", "6π", "72π"), "A = πr².", "6² = 36.", "r = 6.", "A = 36π.", "36π.", "36π"),
                        q("Scale factor from small shape to large shape is 3. If a side is 4 cm, new side?", "12", listOf("7", "1.33", "36"), "Multiply side × scale factor.", "4 × 3.", "Drawing side is 4 cm.", "Scale factor k = 3.", "4 × 3 = 12.", "New length = 12 cm.", true),
                        q("Volume of prism with base area 18 cm² and height 5 cm?", "90", listOf("23", "45", "180"), "V = B × h.", "18 × 5.", "V = Base Area × height.", "18 × 5 = 90.", "90 cm³.", "90", true)
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 705,
            title = "Probability & Random Sampling",
            subtitle = "Simple/compound events & comparing populations",
            standardCodes = "7.PR.6",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFFEC4899,
            visualType = VisualToolType.DOT_PLOT_MEAN,
            lessons = listOf(
                buildCourseLesson(
                    id = "g7_u5_l1", unitId = 705, orderIndex = 1,
                    title = "Simple & Compound Probability",
                    subtitle = "Sample spaces, theoretical vs. experimental chance",
                    standardCode = "7.PR.6.2",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 7th Grade: Probability of Simple Events",
                    ixlUrl = "https://www.ixl.com/math/grade-7/probability-of-simple-events",
                    miloTip = "Probability is ALWAYS between 0 (impossible) and 1 (certain): P(event) = Favorable ÷ Total!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: Bag of 3 Red, 5 Blue, 2 Green",
                    watchSteps = listOf(
                        ws("Total marbles = 3 + 5 + 2 = 10", "Count ALL items first for the denominator.", "Step 1: Total outcomes"),
                        ws("P(Red) = 3/10 = 0.30 (30%)  ✓", "Put 3 favorable red marbles over 10 total!", "Answer: 3/10")
                    ),
                    teachSteps = listOf(
                        TeachStep("Single Event Formula", "P(A) = Favorable outcomes ÷ Total equally likely outcomes.", "0 ≤ P(A) ≤ 1"),
                        TeachStep("Compound Independent Events", "Multiply probabilities together: P(A and B) = P(A) × P(B).", "(1/2) × (1/6) = 1/12")
                    ),
                    pretest = listOf(
                        q("Roll a standard 6-sided die. Probability of rolling an even number?", "1/2", listOf("1/6", "1/3", "2/3"), "Even numbers: 2, 4, 6 (3 out of 6).", "Simplify 3/6.", "Favorable: 3.", "Total: 6.", "3/6 = 1/2.", "1/2"),
                        q("Flip a coin AND roll a 6-sided die. Total outcomes?", "12", listOf("8", "6", "2"), "Fundamental Counting Principle: multiply 2 × 6.", "2 × 6 = 12.", "Coin has 2 outcomes.", "Die has 6 outcomes.", "2 × 6 = 12.", "12", true),
                        q("P(Rain) = 0.35. What is P(No Rain)?", "0.65", listOf("0.35", "1.35", "0.75"), "Complements add to 1.", "1 − 0.35.", "Total probability is 1.00.", "Subtract rain chance: 1.00 − 0.35.", "= 0.65.", "65% chance no rain.", true)
                    ),
                    guided = q("Spinner has 4 red, 4 blue, 2 yellow sections. P(yellow)?", "1/5", listOf("2/8", "1/2", "1/4"), "Total = 10 sections; 2 are yellow.", "Simplify 2/10.", "2 ÷ 10 = 2/10.", "Divide top & bottom by 2.", "1/5.", "1/5"),
                    practice = listOf(
                        q("Toss two fair coins. P(Heads on BOTH)?", "1/4", listOf("1/2", "1/3", "3/4"), "Multiply (1/2) × (1/2).", "4 outcomes total: HH, HT, TH, TT.", "(1/2) × (1/2) = 1/4.", "Only HH counts.", "1/4.", "1/4"),
                        q("A survey picks 50 random students from the whole cafeteria. Biased or Unbiased?", "Unbiased", listOf("Biased", "Impossible", "Too small to use"), "Randomly sampling across the whole school represents everyone!", "Everyone has equal chance.", "Random across all students.", "Fair representation.", "Unbiased.", "Unbiased"),
                        q("In 40 spins, Blue landed 12 times. Experimental P(Blue)?", "3/10", listOf("1/4", "12/28", "1/3"), "12 ÷ 40 simplifies by 4.", "12/40 = 3/10.", "12 favorable out of 40.", "12÷4 / 40÷4 = 3/10.", "3/10 (0.3).", "3/10")
                    )
                )
            )
        )
    )

    // =========================================================================
    // 0B. GRADE 8 MATH (STANDARD PRE-ALGEBRA — UNITS 801..805)
    // =========================================================================
    val grade8Units: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 801,
            title = "Exponents, Roots & Scientific Notation",
            subtitle = "Exponent laws, square/cube roots & irrational numbers",
            standardCodes = "8.NR.1 • 8.NR.2",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF2563EB,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "g8_u1_l1", unitId = 801, orderIndex = 1,
                    title = "Laws of Exponents & Roots",
                    subtitle = "Product/quotient rules, negative exponents & √ vs ∛",
                    standardCode = "8.NR.2.1",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 8th Grade: Multiplication and Division with Exponents",
                    ixlUrl = "https://www.ixl.com/math/grade-8/multiplication-and-division-with-exponents",
                    miloTip = "Same base multiplying → ADD exponents! Same base dividing → SUBTRACT exponents! Anything⁰ = 1!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Simplify: (x⁵ · x³) / x²",
                    watchSteps = listOf(
                        ws("x⁵ · x³ = x^(5+3) = x⁸", "Multiplying same base adds exponents!", "Step 1: Product rule"),
                        ws("x⁸ / x² = x^(8−2) = x⁶  ✓", "Dividing subtracts top exponent minus bottom exponent!", "Step 2: Quotient rule")
                    ),
                    teachSteps = listOf(
                        TeachStep("Zero & Negative Exponents", "x⁰ = 1 (for x ≠ 0), and negative exponent means reciprocal: x⁻ⁿ = 1/xⁿ.", "5⁻² = 1/25"),
                        TeachStep("Irrational vs. Rational", "√(perfect square) like √49 = 7 is rational; non-terminating non-repeating roots like √2 or π are irrational.", "√2 ≈ 1.414...")
                    ),
                    pretest = listOf(
                        q("Simplify 3⁴ × 3² as a power of 3.", "3^6", listOf("3^8", "9^6", "3^2"), "Same base → add exponents.", "4 + 2 = 6.", "Base stays 3.", "4 + 2 = 6.", "3^6.", "3^6"),
                        q("Evaluate √144.", "12", listOf("72", "14", "11"), "What positive number squared equals 144?", "12 × 12 = 144.", "12² = 144.", "√144 = 12.", "Answer: 12.", "12", true),
                        q("Which number is IRRATIONAL?", "√7", listOf("0.25", "√64", "-3/8"), "Non-perfect square roots never terminate or repeat.", "7 is not a square number.", "0.25, √64=8, and −3/8 are rational.", "√7 is irrational.", "√7.", "√7")
                    ),
                    guided = q("Simplify x⁷ / x³.", "x^4", listOf("x^10", "x^21", "1/x^4"), "Subtract exponents: 7 − 3.", "7 − 3 = 4.", "Quotient rule.", "7 − 3 = 4.", "x^4.", "x^4"),
                    practice = listOf(
                        q("Evaluate 9⁰.", "1", listOf("0", "9", "-1"), "Any nonzero number to the 0 power equals 1!", "x⁰ = 1.", "Exponent is 0.", "9⁰ = 1.", "Answer: 1.", "1", true),
                        q("Evaluate ∛27 (cube root of 27).", "3", listOf("9", "27", "81"), "What number cubed equals 27?", "3 × 3 × 3 = 27.", "3³ = 27.", "∛27 = 3.", "3.", "3", true),
                        q("Write 4,200,000 in scientific notation.", "4.2 × 10^6", listOf("42 × 10^5", "4.2 × 10^5", "0.42 × 10^7"), "Coefficient must be between 1 and 10.", "Move decimal 6 places left.", "4.2 is between 1 and 10.", "6 jumps left → 10^6.", "4.2 × 10^6.", "4.2 × 10^6")
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 802,
            title = "Linear Equations, Slope & Intercepts",
            subtitle = "Multi-step variables both sides & y = mx + b",
            standardCodes = "8.PAR.3 • 8.PAR.4",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF10B981,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "g8_u2_l1", unitId = 802, orderIndex = 1,
                    title = "Slope & y = mx + b",
                    subtitle = "Compute slope m = Δy/Δx & graph linear equations",
                    standardCode = "8.PAR.4.1",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 8th Grade: Slope-Intercept Form",
                    ixlUrl = "https://www.ixl.com/math/grade-8/slope-intercept-form-find-the-slope-and-y-intercept",
                    miloTip = "m is Rise over Run (y₂ − y₁)/(x₂ − x₁), and b is where the line crosses the y-axis at x = 0!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find Slope of (1, 3) & (4, 15)",
                    watchSteps = listOf(
                        ws("m = (15 − 3) / (4 − 1) = 12 / 3", "Subtract y values on top, x values in the SAME order on bottom!", "Step 1: Rise ÷ Run"),
                        ws("m = 4  ✓", "The slope is 4!", "Answer: 4")
                    ),
                    teachSteps = listOf(
                        TeachStep("Slope-Intercept Form", "In y = mx + b, m = slope (rate of change) and b = y-intercept (starting point at x = 0).", "y = −2x + 7 → m = −2, b = 7"),
                        TeachStep("Variables on Both Sides", "Move all variable terms to one side and constants to the other.", "5x − 2 = 2x + 10 → 3x = 12 → x = 4")
                    ),
                    pretest = listOf(
                        q("Find the slope of the line passing through (2, 5) and (5, 17).", "4", listOf("3", "6", "-4"), "Use (y₂−y₁)/(x₂−x₁).", "(17−5)/(5−2) = 12/3.", "Rise = 12.", "Run = 3.", "12 ÷ 3 = 4.", "4", true),
                        q("What is the y-intercept of y = −3x + 8?", "8", listOf("-3", "3", "-8"), "In y = mx + b, b is the y-intercept.", "Set x = 0 → y = 8.", "Look at constant term.", "b = 8.", "(0, 8).", "8", true),
                        q("Solve for x: 6x + 2 = 4x + 14", "6", listOf("8", "4", "12"), "Subtract 4x from both sides.", "2x + 2 = 14.", "2x = 12.", "x = 6.", "Check: 38 = 38 ✓.", "6", true)
                    ),
                    guided = q("What is the slope m of y = −5x + 11?", "-5", listOf("11", "5", "-11"), "Coefficient of x is slope m.", "Look before x.", "Compare with y = mx + b.", "m = −5.", "Answer: −5.", "-5", true),
                    practice = listOf(
                        q("Find the slope between (1, 2) and (3, 8).", "3", listOf("2", "6", "1/3"), "(8−2)/(3−1).", "6 ÷ 2.", "Rise = 6.", "Run = 2.", "m = 3.", "3", true),
                        q("A gym charges $30 signup plus $25/month. Equation for cost C after m months?", "C = 25m + 30", listOf("C = 30m + 25", "C = 55m", "C = 25m − 30"), "Monthly rate = slope, one-time fee = y-intercept.", "25 is per month.", "Slope = 25.", "Initial b = 30.", "C = 25m + 30.", "C = 25m + 30"),
                        q("Solve for x: 2x + 7 = 19", "6", listOf("5", "13", "8"), "Subtract 7, divide by 2.", "12 ÷ 2 = 6.", "2x = 12.", "x = 6.", "Answer: 6.", "6", true)
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 803,
            title = "Functions & Systems of Equations",
            subtitle = "Linear vs. nonlinear functions & solving 2-line intersections",
            standardCodes = "8.FGR.5 • 8.FGR.7",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF8B5CF6,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "g8_u3_l1", unitId = 803, orderIndex = 1,
                    title = "Functions & Systems Intersection",
                    subtitle = "Vertical Line Test, function rules & substitution",
                    standardCode = "8.FGR.7.1",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL 8th Grade: Solve a System of Equations",
                    ixlUrl = "https://www.ixl.com/math/grade-8/solve-a-system-of-equations-by-graphing",
                    miloTip = "Every input x in a function gets ONLY ONE output y! And a system's solution (x, y) makes BOTH equations true!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: y = 2x and y = x + 4",
                    watchSteps = listOf(
                        ws("2x = x + 4  →  x = 4", "Set both y-expressions equal!", "Step 1: Substitute"),
                        ws("y = 2(4) = 8  →  (4, 8)  ✓", "Plug x = 4 back in to find y = 8!", "Intersection: (4, 8)")
                    ),
                    teachSteps = listOf(
                        TeachStep("What Makes a Function?", "No input x can map to two different outputs y (Vertical Line Test on a graph).", "{(1,3), (2,3)} OK; {(1,3), (1,5)} NOT OK"),
                        TeachStep("System Solutions", "1 solution = lines cross; 0 solutions = parallel (same slope, different b); Infinite = identical lines.", "Parallel → No solution")
                    ),
                    pretest = listOf(
                        q("Given f(x) = 3x − 4, what is f(5)?", "11", listOf("15", "19", "1"), "Plug x = 5 into 3x − 4.", "15 − 4 = 11.", "3(5) = 15.", "15 − 4 = 11.", "f(5) = 11.", "11", true),
                        q("Where do y = 3x and y = x + 6 intersect?", "(3, 9)", listOf("(2, 6)", "(6, 12)", "(3, 6)"), "Solve 3x = x + 6.", "2x = 6 → x = 3.", "3x = x + 6 → x = 3.", "y = 3(3) = 9.", "(3, 9).", "(3, 9)"),
                        q("How many solutions do y = 4x + 1 and y = 4x − 5 have?", "No solution", listOf("One solution", "Two solutions", "Infinite solutions"), "Same slope (4) and different y-intercepts = parallel lines!", "Parallel lines never cross.", "Slopes both equal 4.", "Intercepts differ (1 vs −5).", "No solution.", "No solution")
                    ),
                    guided = q("Which function is NONLINEAR?", "y = x^2 + 1", listOf("y = 2x − 7", "y = 5", "y = −x/3"), "Linear functions never have exponents on x like x².", "Look for x².", "y = mx + b has power 1 on x.", "y = x^2 + 1 curves into a parabola.", "Nonlinear: y = x^2 + 1.", "y = x^2 + 1"),
                    practice = listOf(
                        q("Solve system: x + y = 10 and y = 4x. Find x.", "2", listOf("4", "8", "5"), "Substitute 4x for y: x + 4x = 10.", "5x = 10.", "x + 4x = 5x = 10.", "x = 2.", "Check: y = 8, 2+8=10.", "2", true),
                        q("Which relation is NOT a function?", "{(2, 1), (2, 4), (3, 5)}", listOf("{(1, 5), (2, 5), (3, 5)}", "{(0, 0), (1, 1), (2, 4)}", "{(5, 2), (6, 3), (7, 4)}"), "Check if any x-value repeats with different y-values.", "x = 2 repeats!", "Input 2 goes to BOTH 1 and 4.", "Fails function rule.", "{(2, 1), (2, 4), (3, 5)}.", "{(2, 1), (2, 4), (3, 5)}"),
                        q("Evaluate g(x) = −2x + 9 at x = 3.", "3", listOf("15", "6", "-3"), "−2(3) + 9.", "−6 + 9 = 3.", "−2 × 3 = −6.", "−6 + 9 = 3.", "Answer: 3.", "3", true)
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 804,
            title = "Pythagorean Theorem & Transformations",
            subtitle = "a² + b² = c², translations, reflections, rotations & dilations",
            standardCodes = "8.GSR.8",
            domain = Domain.GEOMETRIC_SPATIAL,
            accentHex = 0xFFF59E0B,
            visualType = VisualToolType.POLYGON_NET,
            lessons = listOf(
                buildCourseLesson(
                    id = "g8_u4_l1", unitId = 804, orderIndex = 1,
                    title = "Pythagorean Theorem (a² + b² = c²)",
                    subtitle = "Find hypotenuse c, missing legs & distance between points",
                    standardCode = "8.GSR.8.2",
                    domain = Domain.GEOMETRIC_SPATIAL,
                    ixlSkillName = "IXL 8th Grade: Pythagorean Theorem",
                    ixlUrl = "https://www.ixl.com/math/grade-8/pythagorean-theorem-find-the-length-of-the-hypotenuse",
                    miloTip = "c is ALWAYS the longest side across from the 90° box! Solve a² + b² = c², then don't forget √ at the end!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: Legs a = 6 and b = 8",
                    watchSteps = listOf(
                        ws("6² + 8² = c²  →  36 + 64 = 100", "Square both legs and add them!", "Step 1: a² + b²"),
                        ws("c = √100 = 10  ✓", "Take the square root to get c = 10!", "Step 2: Take √")
                    ),
                    teachSteps = listOf(
                        TeachStep("Find Hypotenuse vs. Leg", "Hypotenuse: c = √(a² + b²). Missing leg: b = √(c² − a²).", "3-4-5, 5-12-13, 6-8-10"),
                        TeachStep("Rigid Motions vs. Dilations", "Translations, reflections, rotations keep size/shape (congruent). Dilations multiply (x, y) by scale factor k (similar).", "Dilation: (kx, ky)")
                    ),
                    pretest = listOf(
                        q("Right triangle has legs 5 and 12. Hypotenuse c?", "13", listOf("17", "7", "169"), "5² + 12² = 25 + 144 = 169.", "Take √169.", "25 + 144 = 169.", "√169 = 13.", "c = 13.", "13", true),
                        q("Hypotenuse c = 10 and leg a = 6. Other leg b?", "8", listOf("4", "16", "12"), "b² = c² − a² = 100 − 36 = 64.", "Take √64.", "100 − 36 = 64.", "√64 = 8.", "b = 8.", "8", true),
                        q("Translate point (2, −3) right 4 and up 5. New point?", "(6, 2)", listOf("(-2, 2)", "(6, -8)", "(7, 1)"), "Add 4 to x and 5 to y.", "(2+4, −3+5).", "x = 2 + 4 = 6.", "y = −3 + 5 = 2.", "(6, 2).", "(6, 2)")
                    ),
                    guided = q("Right triangle legs are 3 and 4. Find hypotenuse c.", "5", listOf("7", "12", "25"), "3² + 4² = 9 + 16 = 25.", "√25 = 5.", "a² + b² = 25.", "√25 = 5.", "Classic 3-4-5 triangle!", "5", true),
                    practice = listOf(
                        q("Reflect point (−4, 7) across the y-axis.", "(4, 7)", listOf("(-4, -7)", "(4, -7)", "(7, -4)"), "Across y-axis: flip sign of x, keep y!", "(−x, y).", "Flip x from −4 to +4.", "Keep y = 7.", "(4, 7).", "(4, 7)"),
                        q("Dilate point (6, −9) by scale factor 1/3 centered at origin.", "(2, -3)", listOf("(18, -27)", "(3, -6)", "(-2, 3)"), "Multiply both coordinates by 1/3.", "6÷3=2, −9÷3=−3.", "x = 6 × 1/3 = 2.", "y = −9 × 1/3 = −3.", "(2, −3).", "(2, -3)"),
                        q("Distance between (0, 0) and (8, 15)?", "17", listOf("23", "7", "120"), "Right triangle legs are 8 and 15!", "8² + 15² = 64 + 225 = 289.", "√289.", "= 17.", "Distance = 17.", "17", true)
                    )
                )
            )
        ),
        buildCourseUnit(
            id = 805,
            title = "Volume of Cones, Cylinders & Spheres + Scatter Plots",
            subtitle = "V = πr²h, V = ⅓πr²h, V = 4/3πr³ & lines of best fit",
            standardCodes = "8.GSR.8.4 • 8.FGR.6",
            domain = Domain.GEOMETRIC_SPATIAL,
            accentHex = 0xFF06B6D4,
            visualType = VisualToolType.DOT_PLOT_MEAN,
            lessons = listOf(
                buildCourseLesson(
                    id = "g8_u5_l1", unitId = 805, orderIndex = 1,
                    title = "Cylinders, Cones & Spheres + Trend Lines",
                    subtitle = "Volume formulas & positive/negative associations",
                    standardCode = "8.GSR.8.4",
                    domain = Domain.GEOMETRIC_SPATIAL,
                    ixlSkillName = "IXL 8th Grade: Volume of Cylinders, Cones, and Spheres",
                    ixlUrl = "https://www.ixl.com/math/grade-8/volume-of-cylinders",
                    miloTip = "A cone is ALWAYS 1/3 the volume of a cylinder with the exact same radius and height!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Compare Cylinder vs. Cone",
                    watchSteps = listOf(
                        ws("Cylinder: V = π r² h = π(3²)(10) = 90π", "Multiply Base Area πr² times height h.", "Step 1: Cylinder volume"),
                        ws("Cone: V = (1/3) × 90π = 30π  ✓", "Divide the matching cylinder by 3 for the cone!", "Step 2: 1/3 for cone")
                    ),
                    teachSteps = listOf(
                        TeachStep("3D Curved Volumes", "Cylinder = πr²h | Cone = ⅓πr²h | Sphere = (4/3)πr³.", "Cone = Cylinder ÷ 3"),
                        TeachStep("Scatter Plots", "As x increases: y goes up = positive association; y goes down = negative; scattered = no association.", "y = mx + b trend line")
                    ),
                    pretest = listOf(
                        q("A cylinder has volume 60π cm³. What is the volume of a CONE with the same radius and height?", "20π", listOf("180π", "30π", "15π"), "Cone = 1/3 × Cylinder.", "60π ÷ 3 = 20π.", "Same r and h.", "60π ÷ 3.", "20π cm³.", "20π"),
                        q("Exact volume of a cylinder with r = 2 and h = 7?", "28π", listOf("14π", "49π", "56π"), "V = π r² h = π(4)(7).", "4 × 7 = 28.", "r² = 4.", "4 × 7 = 28.", "28π.", "28π"),
                        q("On a scatter plot, older used cars generally cost less money. What association is this?", "Negative association", listOf("Positive association", "No association", "Proportional"), "As age goes UP, price goes DOWN.", "Opposite directions = negative.", "x increases while y decreases.", "Downward trend.", "Negative association.", "Negative association")
                    ),
                    guided = q("Exact volume of sphere with r = 3?", "36π", listOf("27π", "108π", "12π"), "V = (4/3)π r³.", "3³ = 27; (4/3)×27 = 36.", "r³ = 27.", "(4/3) × 27 = 36.", "36π.", "36π"),
                    practice = listOf(
                        q("Trend line for hours studied (x) vs score (y) is y = 6x + 58. Predict score for 4 hours:", "82", listOf("64", "78", "88"), "Plug x = 4 into 6x + 58.", "24 + 58 = 82.", "6(4) = 24.", "24 + 58 = 82.", "Predicted score: 82.", "82", true),
                        q("Exact volume of cone with r = 3 and h = 8?", "24π", listOf("72π", "18π", "36π"), "V = (1/3)π(9)(8).", "72π ÷ 3 = 24π.", "r² = 9; 9×8 = 72.", "72 ÷ 3 = 24.", "24π.", "24π"),
                        q("Exact volume of cylinder with diameter 10 and height 4?", "100π", listOf("40π", "400π", "20π"), "Diameter 10 → radius r = 5!", "V = π(5²)(4) = 100π.", "r = 10 ÷ 2 = 5.", "25 × 4 = 100.", "100π.", "100π")
                    )
                )
            )
        )
    )

    fun unitsForCourse(courseId: String): List<UnitSpec> = when (courseId) {
        "grade_7" -> grade7Units
        "grade_8" -> grade8Units
        "math_7_8" -> math78Units
        "math_6_7" -> math67Units
        "enhanced_algebra" -> enhancedAlgebraUnits
        else -> emptyList()
    }
}
