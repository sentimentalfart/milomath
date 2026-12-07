package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit05Expressions {
    private val D = Domain.PATTERNING_ALGEBRAIC

    private val lesson1 = LessonSpec(
        id = "u5_l1",
        unitId = 5,
        orderIndex = 1,
        title = "Exponents & Powers",
        subtitle = "Evaluate whole-number, fraction, and decimal bases with powers",
        standardCode = "6.PAR.6.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Base × Base × Base — NEVER Base × Exponent!",
                body = "In 2⁴, the base 2 multiplies by itself 4 times: 2 × 2 × 2 × 2 = 16 (NOT 8!). Any nonzero number to the 1st power is itself (7¹ = 7).",
                highlightFormula = "2⁴ = 2 × 2 × 2 × 2 = 16",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "2", "xCount" to "0", "unitCount" to "8", "expression" to "2^4 = 16")
            ),
            TeachStep(
                headline = "Powers of Fractions & Decimals",
                body = "(2/5)² = (2/5) × (2/5) = 4/25, and (0.3)² = 0.3 × 0.3 = 0.09 (watch the 2 decimal places!).",
                highlightFormula = "(2/5)² = 4/25     |     (0.3)² = 0.09",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "4", "den" to "25")
            )
        ),
        pretestQuestions = listOf(
            numQ("u5_l1_pre1", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate 5³.", "125",
                "5 × 5 × 5.", "25 × 5 = 125.",
                listOf("5³ = 5 × 5 × 5.", "5 × 5 = 25.", "25 × 5 = 125.")),
            numQ("u5_l1_pre2", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate (0.4)².", "0.16",
                "0.4 × 0.4 has TWO decimal places!", "4 × 4 = 16 → 0.16.",
                listOf("Multiply 0.4 × 0.4.", "4 × 4 = 16 with 2 decimal places.", "Result: 0.16.")),
            mcq("u5_l1_pre3", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate (1/3)³.",
                "1/27", listOf("1/9", "3/27", "1/6"),
                "(1/3) × (1/3) × (1/3).", "3 × 3 × 3 = 27.",
                listOf("Multiply numerator: 1×1×1 = 1.", "Multiply denominator: 3×3×3 = 27.", "Result: 1/27."))
        ),
        guidedQuestion = numQ("u5_l1_gq", 5, "u5_l1", "6.PAR.6.1", D,
            "Evaluate 3⁴.", "81",
            "3⁴ means 3 × 3 × 3 × 3 (pair them up: 9 × 9!).",
            "9 × 9 = 81.",
            listOf("Expand 3⁴ = 3 × 3 × 3 × 3.", "(3 × 3) × (3 × 3) = 9 × 9.", "9 × 9 = 81.")),
        practiceQuestions = listOf(
            numQ("u5_l1_p1", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate 2⁵.", "32",
                "2 × 2 × 2 × 2 × 2.", "16 × 2 = 32.",
                listOf("2⁴ = 16.", "Multiply by one more 2: 16 × 2 = 32.", "2⁵ = 32.")),
            mcq("u5_l1_p2", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate (2/5)².",
                "4/25", listOf("4/5", "2/25", "4/10"),
                "(2/5) × (2/5).", "2×2 = 4 and 5×5 = 25.",
                listOf("(2/5)² = (2/5) × (2/5).", "Numerator = 4, Denominator = 25.", "4/25.")),
            numQ("u5_l1_p3", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate 10⁴.", "10000",
                "Powers of 10 have as many zeros as the exponent!", "1 followed by 4 zeros = 10,000.",
                listOf("10⁴ = 10 × 10 × 10 × 10.", "1 followed by 4 zeros.", "10,000.")),
            numQ("u5_l1_p4", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate (0.5)³.", "0.125",
                "0.5 × 0.5 = 0.25, then multiply 0.25 × 0.5!", "3 decimal places → 0.125.",
                listOf("5 × 5 × 5 = 125.", "3 total decimal places.", "0.125.")),
            numQ("u5_l1_p5", 5, "u5_l1", "6.PAR.6.1", D, "A bacteria colony doubles every hour: after h hours there are 2ʰ cells. How many cells are there after 6 hours?", "64",
                "Compute 2⁶.", "2⁵ = 32 → 32 × 2 = 64!",
                listOf("Substitute h = 6 into 2ʰ: 2⁶.", "2 × 2 × 2 × 2 × 2 × 2 = 64.", "64 cells."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u5_l2",
        unitId = 5,
        orderIndex = 2,
        title = "Order of Operations (PEMDAS)",
        subtitle = "Follow Parentheses, Exponents, ×/÷ (L→R), and +/− (L→R)",
        standardCode = "6.PAR.6.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "The 4 Priority Tiers of PEMDAS",
                body = "1) Parentheses (grouping)\n2) Exponents\n3) Multiply & Divide from LEFT to RIGHT (equal rank!)\n4) Add & Subtract from LEFT to RIGHT (equal rank!).",
                highlightFormula = "() → xⁿ → ×/÷ (Left→Right) → +/− (Left→Right)",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "1", "xCount" to "0", "unitCount" to "18", "expression" to "24 / 4 * 3 = 18")
            ),
            TeachStep(
                headline = "Watch the Left-to-Right Trap!",
                body = "In 24 ÷ 4 × 3, division comes FIRST on the left: 24 ÷ 4 = 6, then 6 × 3 = 18 (NOT 24 ÷ 12 = 2!). Same for 20 − 7 + 3 = 13 + 3 = 16.",
                highlightFormula = "24 ÷ 4 × 3  =  6 × 3  =  18",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "3", "xCount" to "0", "unitCount" to "6", "expression" to "6 * 3 = 18")
            )
        ),
        pretestQuestions = listOf(
            numQ("u5_l2_pre1", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 3 + 2 × 4²", "35",
                "4² = 16 first, then 2 × 16 = 32!", "3 + 32 = 35.",
                listOf("Exponent: 4² = 16.", "Multiply: 2 × 16 = 32.", "Add: 3 + 32 = 35.")),
            numQ("u5_l2_pre2", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 24 ÷ 4 × 3", "18",
                "Go LEFT to RIGHT for ÷ and ×!", "24 ÷ 4 = 6, then 6 × 3 = 18.",
                listOf("Leftmost ×/÷: 24 ÷ 4 = 6.", "Multiply: 6 × 3 = 18.", "Answer: 18.")),
            numQ("u5_l2_pre3", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: (15 − 9)² ÷ 4 + 5", "14",
                "(15 − 9) = 6; 6² = 36.", "36 ÷ 4 = 9; 9 + 5 = 14.",
                listOf("Parentheses: 15 − 9 = 6.", "Exponent & divide: 36 ÷ 4 = 9.", "Add: 9 + 5 = 14."))
        ),
        guidedQuestion = numQ("u5_l2_gq", 5, "u5_l2", "6.PAR.6.1", D,
            "Evaluate: 40 − 2³ × 4 + 6", "14",
            "Start with 2³ = 8, then multiply 8 × 4 = 32.",
            "Now work left to right on 40 − 32 + 6!",
            listOf("Exponent: 2³ = 8.", "Multiply: 8 × 4 = 32 → 40 − 32 + 6.", "Left to right: 40 − 32 = 8, and 8 + 6 = 14.")),
        practiceQuestions = listOf(
            numQ("u5_l2_p1", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 18 − 12 ÷ 3 + 2²", "18",
                "2² = 4 and 12 ÷ 3 = 4.", "18 − 4 + 4 = 18!",
                listOf("Exponent: 2² = 4.", "Divide: 12 ÷ 3 = 4.", "Left to right: 18 − 4 + 4 = 18.")),
            numQ("u5_l2_p2", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 5 × (11 − 7)² − 30", "50",
                "Parentheses: 11 − 7 = 4; then 4² = 16!", "5 × 16 − 30 = 80 − 30.",
                listOf("(11 − 7) = 4; 4² = 16.", "Multiply: 5 × 16 = 80.", "Subtract: 80 − 30 = 50.")),
            numQ("u5_l2_p3", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 36 ÷ (2 + 4) × 5", "30",
                "Parentheses first: 2 + 4 = 6.", "Then left to right: 36 ÷ 6 = 6, and 6 × 5 = 30!",
                listOf("(2 + 4) = 6.", "36 ÷ 6 = 6.", "6 × 5 = 30.")),
            mcq("u5_l2_p4", 5, "u5_l2", "6.PAR.6.1", D, "Which operation should be performed FIRST in 50 − (8 + 2 × 3)²?",
                "2 × 3 inside the parentheses", listOf("8 + 2 inside the parentheses", "Squaring 3", "Subtracting from 50"),
                "Start inside the parentheses (8 + 2 × 3), and apply PEMDAS inside too!", "Inside (8 + 2 × 3), multiplication beats addition!",
                listOf("Go inside parentheses (8 + 2 × 3) first.", "Inside parentheses, multiplication precedes addition.", "Perform 2 × 3 first.")),
            numQ("u5_l2_p5", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: (0.6)² + 2.4 ÷ 0.5", "5.16",
                "(0.6)² = 0.36, and 2.4 ÷ 0.5 = 24 ÷ 5 = 4.8.", "Add 0.36 + 4.80!",
                listOf("Exponent: 0.6² = 0.36.", "Divide: 2.4 ÷ 0.5 = 4.8.", "Add: 0.36 + 4.80 = 5.16."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u5_l3",
        unitId = 5,
        orderIndex = 3,
        title = "Writing & Evaluating Algebraic Expressions",
        subtitle = "Identify terms, coefficients, turn-around words & substitute values",
        standardCode = "6.PAR.6.3",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Terms, Coefficients & Turn-Around Words",
                body = "In 5x + 8, 5 is the coefficient, x is the variable, and 8 is the constant. Watch '9 less than 4m'—subtract 9 AT THE END: 4m − 9!",
                highlightFormula = "'9 less than 4m'  →  4m − 9",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "1", "xCount" to "4", "unitCount" to "-9", "expression" to "4m - 9")
            ),
            TeachStep(
                headline = "Evaluating Formulas by Substitution",
                body = "Plug the given number in for the variable and follow PEMDAS! In 3k² + 5 when k = 2: square 2 first (4), multiply by 3 (12), then add 5 = 17!",
                highlightFormula = "k = 2  ⇒  3(2)² + 5 = 3(4) + 5 = 17",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "3", "xCount" to "4", "unitCount" to "5", "expression" to "3k^2 + 5")
            )
        ),
        pretestQuestions = listOf(
            mcq("u5_l3_pre1", 5, "u5_l3", "6.PAR.6.3", D, "Which expression means '7 less than the product of 3 and n'?",
                "3n − 7", listOf("7 − 3n", "3(n − 7)", "7n − 3"),
                "Product of 3 and n is 3n.", "'7 less than' subtracts 7 at the end!",
                listOf("Product of 3 and n = 3n.", "Subtract 7 from 3n.", "3n − 7.")),
            numQ("u5_l3_pre2", 5, "u5_l3", "6.PAR.6.3", D, "Evaluate 6x − 11 when x = 5.", "19",
                "6(5) − 11.", "30 − 11 = 19.",
                listOf("Substitute x = 5: 6(5) − 11.", "Multiply: 30 − 11.", "Result: 19.")),
            numQ("u5_l3_pre3", 5, "u5_l3", "6.PAR.6.2", D, "What is the coefficient of y in 9x + 7y + 14?", "7",
                "Look at the number multiplying y.", "In 7y, the coefficient is 7.",
                listOf("Locate the y-term: 7y.", "7 multiplies y.", "Coefficient is 7."))
        ),
        guidedQuestion = numQ("u5_l3_gq", 5, "u5_l3", "6.PAR.6.3", D,
            "Evaluate 2k² + 5 when k = 3.", "23",
            "Square k = 3 BEFORE multiplying by 2!",
            "3² = 9; 2 × 9 = 18; 18 + 5 = 23.",
            listOf("Substitute k = 3: 2(3)² + 5.", "Exponent first: 3² = 9.", "2(9) + 5 = 18 + 5 = 23.")),
        practiceQuestions = listOf(
            mcq("u5_l3_p1", 5, "u5_l3", "6.PAR.6.3", D, "Bowling costs a $4 shoe rental plus $5 per game g. Which expression gives total cost?",
                "5g + 4", listOf("4g + 5", "9g", "5(g + 4)"),
                "$5 per game is 5g.", "Add one-time $4 shoe rental!",
                listOf("Games cost 5g.", "Add constant $4.", "5g + 4.")),
            numQ("u5_l3_p2", 5, "u5_l3", "6.PAR.6.3", D, "Find the surface area of a cube using 6s² when s = 4.", "96",
                "4² = 16.", "6 × 16 = 96.",
                listOf("Substitute s = 4: 6(4)².", "4² = 16.", "6 × 16 = 96.")),
            numQ("u5_l3_p3", 5, "u5_l3", "6.PAR.6.2", D, "How many TERMS are in 4a + 9b + 2c + 15?", "4",
                "Count parts separated by + signs.", "4a, 9b, 2c, and 15.",
                listOf("Terms are separated by + or −.", "4a, 9b, 2c, 15.", "4 terms.")),
            numQ("u5_l3_p4", 5, "u5_l3", "6.PAR.6.3", D, "Use F = 1.8C + 32 to find F when C = 25.", "77",
                "1.8 × 25 = 45.", "45 + 32 = 77.",
                listOf("Substitute C = 25: 1.8(25) + 32.", "1.8 × 25 = 45.", "45 + 32 = 77.")),
            mcq("u5_l3_p5", 5, "u5_l3", "6.PAR.6.3", D, "Which phrase matches the expression (n / 4) + 10?",
                "10 more than the quotient of n and 4",
                listOf("4 divided by the sum of n and 10", "10 more than the product of 4 and n", "The quotient of n and 14"),
                "n / 4 is 'the quotient of n and 4'.", "+ 10 adds 10 more!",
                listOf("n / 4 represents the quotient of n and 4.", "+ 10 means 10 more than that quotient.", "'10 more than the quotient of n and 4'."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u5_l4",
        unitId = 5,
        orderIndex = 4,
        title = "Distributive Property & Combining Like Terms",
        subtitle = "Expand parentheses, merge matching variable powers, and factor out GCF",
        standardCode = "6.PAR.6.4",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "Distribute to EVERY Term Inside Parentheses",
                body = "3(2x + 5) means 3 groups of (2x + 5): multiply 3 · 2x AND 3 · 5 to get 6x + 15!",
                highlightFormula = "3(2x + 5) = 6x + 15",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "3", "xCount" to "2", "unitCount" to "5", "expression" to "3(2x + 5)")
            ),
            TeachStep(
                headline = "Combine Like Terms & Factor Back Out with GCF",
                body = "Merge matching variables (8x − 3x = 5x) and constants (4 + 7 = 11), keeping x-terms separate from constants! Reverse with GCF: 12x + 18 = 6(2x + 3).",
                highlightFormula = "12x + 18 = 6(2x + 3)",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "6", "xCount" to "2", "unitCount" to "3", "expression" to "6(2x + 3)")
            )
        ),
        pretestQuestions = listOf(
            mcq("u5_l4_pre1", 5, "u5_l4", "6.PAR.6.4", D, "Expand 4(3x + 2).",
                "12x + 8", listOf("12x + 2", "7x + 6", "20x"),
                "Multiply 4 × 3x and 4 × 2.", "12x + 8.",
                listOf("4 × 3x = 12x.", "4 × 2 = 8.", "12x + 8.")),
            mcq("u5_l4_pre2", 5, "u5_l4", "6.PAR.6.4", D, "Simplify: 9y + 4 − 3y + 7",
                "6y + 11", listOf("12y + 11", "6y + 3", "17y"),
                "9y − 3y = 6y and 4 + 7 = 11.", "6y + 11.",
                listOf("Combine y-terms: 9y − 3y = 6y.", "Combine constants: 4 + 7 = 11.", "6y + 11.")),
            mcq("u5_l4_pre3", 5, "u5_l4", "6.PAR.6.5", D, "Factor 15k + 25 completely using the GCF.",
                "5(3k + 5)", listOf("5(3k + 25)", "3(5k + 8)", "15(k + 10)"),
                "GCF(15, 25) = 5.", "5(3k + 5).",
                listOf("GCF(15, 25) = 5.", "Divide terms by 5: 3k and 5.", "5(3k + 5)."))
        ),
        guidedQuestion = mcq("u5_l4_gq", 5, "u5_l4", "6.PAR.6.4", D,
            "Simplify 4(2x + 3) + 5x.",
            "13x + 12", listOf("13x + 3", "8x + 17", "25x"),
            "First distribute 4 across (2x + 3) → 8x + 12.",
            "Now combine 8x + 5x!",
            listOf("Distribute: 4(2x + 3) = 8x + 12.", "Add 5x: 8x + 5x + 12.", "Simplified: 13x + 12."),
            VisualToolType.EXPRESSION_TILES, mapOf("groups" to "4", "xCount" to "2", "unitCount" to "3", "expression" to "4(2x + 3) + 5x")),
        practiceQuestions = listOf(
            mcq("u5_l4_p1", 5, "u5_l4", "6.PAR.6.5", D, "Factor 12x + 18 completely using the GCF.",
                "6(2x + 3)", listOf("3(4x + 6)", "2(6x + 9)", "6(2x + 18)"),
                "Greatest common factor of 12 and 18 is 6!", "12x ÷ 6 = 2x and 18 ÷ 6 = 3.",
                listOf("GCF(12, 18) = 6.", "Factor out 6.", "6(2x + 3).")),
            mcq("u5_l4_p2", 5, "u5_l4", "6.PAR.6.5", D, "A square has side length (x + 5). What is its perimeter?",
                "4x + 20", listOf("4x + 5", "x + 20", "x² + 25"),
                "Perimeter = 4(x + 5).", "Distribute 4!",
                listOf("P = 4(x + 5).", "Multiply 4·x + 4·5.", "4x + 20.")),
            numQ("u5_l4_p3", 5, "u5_l4", "6.PAR.6.4", D, "When x + x + x + 2(x + 4) is simplified to ax + 8, what is a?", "5",
                "3x + 2x + 8.", "3 + 2 = 5.",
                listOf("x + x + x = 3x.", "2(x + 4) = 2x + 8.", "3x + 2x + 8 = 5x + 8 → a = 5.")),
            mcq("u5_l4_p4", 5, "u5_l4", "6.PAR.6.4", D, "Simplify: 3(4m − 2) + 2(m + 5)",
                "14m + 4", listOf("14m + 3", "14m − 4", "6m + 4"),
                "Expand both: 12m − 6 + 2m + 10.", "12m + 2m = 14m, and 10 − 6 = 4!",
                listOf("Expand: 12m − 6 + 2m + 10.", "Combine m-terms: 14m.", "Combine constants: 10 − 6 = 4 → 14m + 4.")),
            mcq("u5_l4_p5", 5, "u5_l4", "6.PAR.6.5", D, "Which expression is NOT equivalent to 24x + 16?",
                "8(3x + 16)", listOf("8(3x + 2)", "4(6x + 4)", "16 + 24x"),
                "Expand each choice!", "8(3x + 16) = 24x + 128!",
                listOf("8(3x + 2) = 24x + 16 and 4(6x + 4) = 24x + 16.", "8(3x + 16) = 24x + 128.", "8(3x + 16) is NOT equivalent."))
        )
    )

    val unit = UnitSpec(
        id = 5,
        title = "Exponents, PEMDAS & Algebraic Expressions",
        subtitle = "Powers, order of operations, substitution & distributive property",
        standardCodes = "6.PAR.6",
        domain = D,
        accentHex = 0xFF8B5CF6,
        visualType = VisualToolType.EXPRESSION_TILES,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u5_to_1", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate 4³.", "64",
                "4 × 4 × 4.", "16 × 4 = 64.",
                listOf("4³ = 4 × 4 × 4.", "4 × 4 = 16.", "16 × 4 = 64.")),
            numQ("u5_to_2", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 40 − 2³ × 4", "8",
                "2³ = 8; 8 × 4 = 32.", "40 − 32 = 8.",
                listOf("2³ = 8.", "8 × 4 = 32.", "40 − 32 = 8.")),
            numQ("u5_to_3", 5, "u5_l3", "6.PAR.6.3", D, "Evaluate 5m² − 7 when m = 4.", "73",
                "4² = 16; 5 × 16 = 80.", "80 − 7 = 73.",
                listOf("4² = 16.", "5 × 16 = 80.", "80 − 7 = 73.")),
            mcq("u5_to_4", 5, "u5_l4", "6.PAR.6.4", D, "Simplify 3(4x + 5) − 2x.",
                "10x + 15", listOf("10x + 5", "14x + 15", "12x + 3"),
                "12x + 15 − 2x.", "10x + 15.",
                listOf("Distribute: 12x + 15.", "Subtract 2x.", "10x + 15.")),
            mcq("u5_to_5", 5, "u5_l4", "6.PAR.6.5", D, "Factor 18k + 42 completely using the GCF.",
                "6(3k + 7)", listOf("3(6k + 14)", "2(9k + 21)", "6(3k + 42)"),
                "GCF(18, 42) = 6.", "6(3k + 7).",
                listOf("GCF(18, 42) = 6.", "18k ÷ 6 = 3k and 42 ÷ 6 = 7.", "6(3k + 7)."))
        ),
        miniTestQuestions = listOf(
            numQ("u5_mt_1", 5, "u5_l1", "6.PAR.6.1", D, "Evaluate (0.3)² + 0.5.", "0.59",
                "0.3² = 0.09.", "0.09 + 0.50 = 0.59.",
                listOf("0.3 × 0.3 = 0.09.", "Add 0.50.", "0.59.")),
            numQ("u5_mt_2", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 30 ÷ 5 × 2 + 4", "16",
                "30 ÷ 5 = 6, then 6 × 2 = 12.", "12 + 4 = 16.",
                listOf("30 ÷ 5 = 6.", "6 × 2 = 12.", "12 + 4 = 16.")),
            mcq("u5_mt_3", 5, "u5_l3", "6.PAR.6.3", D, "Which expression means '12 less than half of w'?",
                "0.5w − 12", listOf("12 − 0.5w", "2w − 12", "0.5(w − 12)"),
                "Half of w is 0.5w.", "Subtract 12 at the end.",
                listOf("Half of w = 0.5w.", "12 less than 0.5w → 0.5w − 12.", "0.5w − 12.")),
            numQ("u5_mt_4", 5, "u5_l3", "6.PAR.6.3", D, "Evaluate (x + 7) ÷ 3 + 4x when x = 5.", "24",
                "12 ÷ 3 = 4, plus 4(5) = 20.", "4 + 20 = 24.",
                listOf("(5 + 7) ÷ 3 = 4.", "4(5) = 20.", "4 + 20 = 24.")),
            mcq("u5_mt_5", 5, "u5_l4", "6.PAR.6.4", D, "Expand 6(k + 4).",
                "6k + 24", listOf("6k + 4", "k + 24", "10k"),
                "6 × k and 6 × 4.", "6k + 24.",
                listOf("Multiply 6·k = 6k.", "Multiply 6·4 = 24.", "6k + 24.")),
            mcq("u5_mt_6", 5, "u5_l4", "6.PAR.6.4", D, "Simplify: 7p + 9 + 2p − 5",
                "9p + 4", listOf("9p + 14", "5p + 4", "13p"),
                "7p + 2p = 9p; 9 − 5 = 4.", "9p + 4.",
                listOf("7p + 2p = 9p.", "9 − 5 = 4.", "9p + 4.")),
            numQ("u5_mt_7", 5, "u5_l2", "6.PAR.6.1", D, "Evaluate: 3 × (9 − 5)²", "48",
                "9 − 5 = 4; 4² = 16.", "3 × 16 = 48.",
                listOf("(9 − 5) = 4.", "4² = 16.", "3 × 16 = 48.")),
            mcq("u5_mt_8", 5, "u5_l4", "6.PAR.6.5", D, "Factor 20n − 35 completely using the GCF.",
                "5(4n − 7)", listOf("5(4n − 35)", "4(5n − 9)", "10(2n − 3)"),
                "GCF(20, 35) = 5.", "5(4n − 7).",
                listOf("GCF(20, 35) = 5.", "20n ÷ 5 = 4n and 35 ÷ 5 = 7.", "5(4n − 7)."))
        )
    )
}
