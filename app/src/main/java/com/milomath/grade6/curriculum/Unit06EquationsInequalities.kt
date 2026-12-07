package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit06EquationsInequalities {
    private val D = Domain.PATTERNING_ALGEBRAIC

    private val lesson1 = LessonSpec(
        id = "u6_l1",
        unitId = 6,
        orderIndex = 1,
        title = "Addition & Subtraction Equations",
        subtitle = "Keep both pans level by applying inverse operations (+ ↔ −)",
        standardCode = "6.PAR.7.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Undo +a with −a, and Undo −a with +a!",
                body = "An equation is a balanced scale! To isolate x in x + 9 = 24, subtract 9 from BOTH sides (x = 15). To isolate n in n − 14 = 29, ADD 14 to BOTH sides (n = 43)!",
                highlightFormula = "x + 9 = 24  ⇒  x = 15   |   n − 14 = 29  ⇒  n = 43",
                visualType = VisualToolType.BALANCE_SCALE,
                visualConfig = mapOf("leftA" to "1", "leftConst" to "9", "rightB" to "24", "equation" to "x + 9 = 24")
            ),
            TeachStep(
                headline = "Plug Your Answer Back In to Verify!",
                body = "Check n = 43 in n − 14 = 29: 43 − 14 = 29 ✓. Checking catches accidental sign mistakes 100% of the time!",
                highlightFormula = "Check: (43) − 14 = 29 ✓",
                visualType = VisualToolType.BALANCE_SCALE,
                visualConfig = mapOf("leftA" to "1", "leftConst" to "0", "rightB" to "43", "equation" to "n = 43")
            )
        ),
        pretestQuestions = listOf(
            numQ("u6_l1_pre1", 6, "u6_l1", "6.PAR.7.2", D, "Solve for x: x + 13 = 31", "18",
                "Subtract 13 from both sides.", "31 − 13 = 18.",
                listOf("Subtract 13 from both sides.", "x = 31 − 13 = 18.", "Check: 18 + 13 = 31 ✓.")),
            numQ("u6_l1_pre2", 6, "u6_l1", "6.PAR.7.2", D, "Solve for m: m − 16 = 25", "41",
                "Add 16 to both sides.", "25 + 16 = 41.",
                listOf("Add 16 to both sides.", "m = 25 + 16 = 41.", "Check: 41 − 16 = 25 ✓.")),
            numQ("u6_l1_pre3", 6, "u6_l1", "6.PAR.7.2", D, "Solve for y: y + 2.4 = 9", "6.6",
                "Subtract 9.0 − 2.4.", "6.6.",
                listOf("Subtract 2.4 from both sides.", "y = 9.0 − 2.4 = 6.6.", "Check: 6.6 + 2.4 = 9 ✓."))
        ),
        guidedQuestion = numQ("u6_l1_gq", 6, "u6_l1", "6.PAR.7.2", D,
            "Solve for x: x + 7 = 19", "12",
            "Subtract 7 from both sides to keep the scale balanced.",
            "19 − 7 = 12.",
            listOf("Start with x + 7 = 19.", "Subtract 7 from both sides: x = 19 − 7.", "x = 12 (Check: 12 + 7 = 19 ✓)."),
            VisualToolType.BALANCE_SCALE, mapOf("leftA" to "1", "leftConst" to "7", "rightB" to "19", "equation" to "x + 7 = 19")),
        practiceQuestions = listOf(
            numQ("u6_l1_p1", 6, "u6_l1", "6.PAR.7.2", D, "Solve for n: n − 14 = 29", "43",
                "Add 14 to both sides!", "29 + 14 = 43.",
                listOf("Undo −14 by adding 14 to both sides.", "n = 29 + 14 = 43.", "Check: 43 − 14 = 29 ✓.")),
            numQ("u6_l1_p2", 6, "u6_l1", "6.PAR.7.2", D, "Solve for y: y + 3.6 = 10.1", "6.5",
                "10.1 − 3.6.", "6.5.",
                listOf("Subtract 3.6 from both sides.", "y = 10.1 − 3.6 = 6.5.", "Check: 6.5 + 3.6 = 10.1 ✓.")),
            mcq("u6_l1_p3", 6, "u6_l1", "6.PAR.7.3", D, "After spending $18 on a hoodie, Miles has $27 left. Which equation models his starting money m, and what was m?",
                "m − 18 = 27; m = $45", listOf("m + 18 = 27; m = $9", "18m = 27; m = $1.50", "m − 27 = 18; m = $9"),
                "Spending $18 subtracts 18 from m.", "m − 18 = 27 → m = 45!",
                listOf("Spending $18 gives m − 18 = 27.", "Add 18 to both sides.", "m = $45.")),
            numQ("u6_l1_p4", 6, "u6_l1", "6.PAR.7.2", D, "Solve for w: w + 2/7 = 6/7", "4/7",
                "Subtract 2/7 from 6/7.", "4/7.",
                listOf("Subtract 2/7 from both sides.", "w = 6/7 − 2/7 = 4/7.", "w = 4/7.")),
            numQ("u6_l1_p5", 6, "u6_l1", "6.PAR.7.1", D, "Which value from {12, 16, 18, 22} makes 35 − k = 17 true?", "18",
                "Test 35 − 18.", "35 − 18 = 17!",
                listOf("Substitute values from the set.", "35 − 18 = 17 is true.", "k = 18."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u6_l2",
        unitId = 6,
        orderIndex = 2,
        title = "Multiplication & Division Equations",
        subtitle = "Divide equal groups or multiply by the reciprocal to isolate x",
        standardCode = "6.PAR.7.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Undo ×a with ÷a, and Undo ÷a with ×a!",
                body = "In 3x = 12, divide both sides by 3 (x = 4). In m / 6 = 8, multiply both sides by 6 (m = 48)!",
                highlightFormula = "3x = 12  ⇒  x = 4   |   m / 6 = 8  ⇒  m = 48",
                visualType = VisualToolType.BALANCE_SCALE,
                visualConfig = mapOf("leftA" to "3", "rightB" to "12", "equation" to "3x = 12")
            ),
            TeachStep(
                headline = "Fractional Coefficient? Multiply by the Reciprocal!",
                body = "For (3/4)k = 18, multiply both sides by 4/3: k = 18 × (4/3) = 24!",
                highlightFormula = "(3/4)k = 18   ⇒   k = 18 × (4/3) = 24",
                visualType = VisualToolType.BALANCE_SCALE,
                visualConfig = mapOf("leftA" to "3", "rightB" to "72", "equation" to "(3/4)k = 18")
            )
        ),
        pretestQuestions = listOf(
            numQ("u6_l2_pre1", 6, "u6_l2", "6.PAR.7.2", D, "Solve for x: 7x = 63", "9",
                "Divide both sides by 7.", "63 ÷ 7 = 9.",
                listOf("Divide both sides by 7.", "x = 63 ÷ 7 = 9.", "Check: 7 × 9 = 63 ✓.")),
            numQ("u6_l2_pre2", 6, "u6_l2", "6.PAR.7.2", D, "Solve for n: n / 5 = 11", "55",
                "Multiply both sides by 5.", "11 × 5 = 55.",
                listOf("Multiply both sides by 5.", "n = 11 × 5 = 55.", "Check: 55 ÷ 5 = 11 ✓.")),
            numQ("u6_l2_pre3", 6, "u6_l2", "6.PAR.7.2", D, "Solve for k: (2/3)k = 14", "21",
                "Multiply 14 by 3/2.", "14 × 3 ÷ 2 = 21.",
                listOf("Multiply both sides by reciprocal 3/2.", "k = 14 × 3 / 2 = 21.", "Check: (2/3)(21) = 14 ✓."))
        ),
        guidedQuestion = numQ("u6_l2_gq", 6, "u6_l2", "6.PAR.7.2", D,
            "Solve for x: 4x = 36", "9",
            "Divide both sides by 4.",
            "36 ÷ 4 = 9.",
            listOf("Divide both sides of 4x = 36 by 4.", "x = 36 ÷ 4 = 9.", "Check: 4 × 9 = 36 ✓."),
            VisualToolType.BALANCE_SCALE, mapOf("leftA" to "4", "rightB" to "36", "equation" to "4x = 36")),
        practiceQuestions = listOf(
            numQ("u6_l2_p1", 6, "u6_l2", "6.PAR.7.2", D, "Solve for m: m / 6 = 8", "48",
                "Multiply both sides by 6.", "8 × 6 = 48.",
                listOf("Multiply both sides by 6.", "m = 8 × 6 = 48.", "Check: 48 ÷ 6 = 8 ✓.")),
            numQ("u6_l2_p2", 6, "u6_l2", "6.PAR.7.2", D, "Solve for p: 2.5p = 15", "6",
                "Divide 15 ÷ 2.5 (150 ÷ 25).", "6.",
                listOf("Divide both sides by 2.5.", "150 ÷ 25 = 6.", "p = 6.")),
            numQ("u6_l2_p3", 6, "u6_l2", "6.PAR.7.2", D, "Solve for k: (3/4)k = 18", "24",
                "Multiply 18 × (4/3).", "72 ÷ 3 = 24.",
                listOf("Multiply both sides by 4/3.", "18 × 4 ÷ 3 = 24.", "k = 24.")),
            mcq("u6_l2_p4", 6, "u6_l2", "6.PAR.7.3", D, "Six Flags tickets cost $42 each. A group paid $294 total. Which equation and solution find the tickets t?",
                "42t = 294; t = 7 tickets", listOf("t + 42 = 294; t = 252 tickets", "t / 42 = 294; t = 12,348 tickets", "42t = 294; t = 6 tickets"),
                "42 times t = 294.", "294 ÷ 42 = 7!",
                listOf("Model: 42t = 294.", "Divide by 42: t = 7.", "7 tickets.")),
            numQ("u6_l2_p5", 6, "u6_l2", "6.PAR.7.3", D, "A banner has area 54 sq ft and height 4.5 ft. Solve 4.5w = 54 for width w.", "12",
                "54 ÷ 4.5 = 540 ÷ 45.", "12.",
                listOf("Divide 54 ÷ 4.5.", "540 ÷ 45 = 12.", "w = 12 ft."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u6_l3",
        unitId = 6,
        orderIndex = 3,
        title = "One-Step Inequalities & Number Line Graphs",
        subtitle = "Model 'at least' / 'at most' and graph open vs. closed rays",
        standardCode = "6.PAR.7.4",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "Open Circle (<, >) vs. Closed Circle (≤, ≥)",
                body = "• < or >: OPEN circle ○ (boundary NOT included)\n• ≤ or ≥: CLOSED circle ● (boundary IS included)\n'At least / minimum' → ≥   |   'At most / no more than' → ≤.",
                highlightFormula = "< or > : Open ○     |     ≤ or ≥ : Closed ●",
                visualType = VisualToolType.NUMBER_LINE_INEQUALITY,
                visualConfig = mapOf("boundary" to "3", "operator" to ">")
            ),
            TeachStep(
                headline = "Solve First, Then Graph the Ray!",
                body = "For x + 5 ≤ 3, subtract 5 from both sides → x ≤ −2. Place a CLOSED circle at −2 and shade LEFT!",
                highlightFormula = "x + 5 ≤ 3   ⇒   x ≤ −2",
                visualType = VisualToolType.NUMBER_LINE_INEQUALITY,
                visualConfig = mapOf("boundary" to "-2", "operator" to "<=")
            )
        ),
        pretestQuestions = listOf(
            mcq("u6_l3_pre1", 6, "u6_l3", "6.PAR.7.4", D, "Riders must be AT LEAST 48 inches tall. Which inequality models allowed heights h?",
                "h ≥ 48", listOf("h > 48", "h ≤ 48", "h < 48"),
                "'At least 48' includes 48 and above.", "h ≥ 48.",
                listOf("48 inches is allowed, plus taller heights.", "Use ≥.", "h ≥ 48.")),
            ineqQ("u6_l3_pre2", 6, "u6_l3", "6.PAR.7.4",
                "Graph x < 4 on the number line.", "x < 4",
                "Move marker to 4.", "Open circle (<) and shade LEFT!",
                listOf("Boundary is 4.", "Strict < uses an open circle.", "Shade left for values less than 4.")),
            numQ("u6_l3_pre3", 6, "u6_l3", "6.PAR.7.1", D, "Which value from {2, 4, 5, 9} makes 2n + 1 > 15 true?", "9",
                "Test n = 9: 2(9) + 1 = 19 > 15!", "9.",
                listOf("Test each value in 2n + 1 > 15.", "For n = 9: 19 > 15 is true.", "n = 9."))
        ),
        guidedQuestion = ineqQ("u6_l3_gq", 6, "u6_l3", "6.PAR.7.4",
            "Graph the inequality x > 3 on the number line.", "x > 3",
            "Tap 3 on the number line.",
            "Choose OPEN circle and Shade Right →!",
            listOf("Boundary is 3.", "Strict > uses an open circle at 3.", "Shade right for values greater than 3.")),
        practiceQuestions = listOf(
            ineqQ("u6_l3_p1", 6, "u6_l3", "6.PAR.7.4",
                "Solve x + 5 ≤ 3 and graph the solution on the number line.", "x <= -2",
                "Subtract 5 from both sides: x ≤ −2.", "Closed circle at −2, shade LEFT!",
                listOf("Subtract 5: x ≤ −2.", "Closed circle at −2.", "Shade left.")),
            ineqQ("u6_l3_p2", 6, "u6_l3", "6.PAR.7.4",
                "Solve 2x ≥ 8 and graph the solution on the number line.", "x >= 4",
                "Divide by 2: x ≥ 4.", "Closed circle at 4, shade RIGHT!",
                listOf("Divide by 2: x ≥ 4.", "Closed circle at 4.", "Shade right.")),
            mcq("u6_l3_p3", 6, "u6_l3", "6.PAR.7.4", D, "You may bring NO MORE THAN 2 carry-on bags b. Which inequality models b?",
                "b ≤ 2", listOf("b < 2", "b ≥ 2", "b > 2"),
                "2 bags is allowed, 3 is not.", "b ≤ 2.",
                listOf("'No more than 2' means 2 or fewer.", "Includes 2.", "b ≤ 2.")),
            numQ("u6_l3_p4", 6, "u6_l3", "6.PAR.7.1", D, "Which value of n from {3, 5, 6, 8} makes 3n + 2 > 22 true?", "8",
                "3(8) + 2 = 26 > 22!", "8.",
                listOf("n = 6 gives 20 (false).", "n = 8 gives 26 > 22 (true).", "n = 8.")),
            mcq("u6_l3_p5", 6, "u6_l3", "6.PAR.7.4", D, "An open circle at −5 with arrow shaded right represents which inequality?",
                "x > −5", listOf("x ≥ −5", "x < −5", "x ≤ −5"),
                "Open circle = strict (> or <).", "Shaded right = > −5.",
                listOf("Open circle excludes −5.", "Arrow right means greater than.", "x > −5."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u6_l4",
        unitId = 6,
        orderIndex = 4,
        title = "Independent vs. Dependent Variables",
        subtitle = "Connect input x to output y in tables, graphs, and y = kx / y = x + b",
        standardCode = "6.PAR.7.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Cause (Independent x) Drives Effect (Dependent y)!",
                body = "If movie tickets cost $9 each (c = 9t), the number of tickets t is the INDEPENDENT variable (input you choose), and total cost c is the DEPENDENT variable (output that depends on t)!",
                highlightFormula = "Input (Independent x)  →  Rule  →  Output (Dependent y)",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "2", "targetY" to "6")
            ),
            TeachStep(
                headline = "Multiplicative (y = kx) vs. Additive (y = x + b) Tables",
                body = "Check EVERY row of a table!\n• If (1→5), (2→10), (3→15), every x multiplies by 5: y = 5x (passes through (0, 0)!).\n• If (1→5), (2→6), (3→7), every x adds 4: y = x + 4!",
                highlightFormula = "Multiplicative: y = kx   |   Additive: y = x + b",
                visualType = VisualToolType.BALANCE_SCALE,
                visualConfig = mapOf("leftA" to "5", "rightB" to "15", "equation" to "y = 5x")
            )
        ),
        pretestQuestions = listOf(
            mcq("u6_l4_pre1", 6, "u6_l4", "6.PAR.7.1", D, "A runner burns b calories based on m minutes spent running: b = 11m. Which is the DEPENDENT variable?",
                "b (calories burned)", listOf("m (minutes spent running)", "11", "Both are independent"),
                "Which quantity DEPENDS on how long the runner runs?", "Calories burned b depends on minutes m!",
                listOf("Minutes m is the input chosen.", "Calories burned b depends on m.", "b is the dependent variable.")),
            mcq("u6_l4_pre2", 6, "u6_l4", "6.PAR.7.1", D, "A table shows (x = 1, y = 7), (x = 2, y = 8), (x = 5, y = 11). Which equation matches ALL rows?",
                "y = x + 6", listOf("y = 7x", "y = 6x + 1", "x = y + 6"),
                "Don't stop at row 1! Test row 2: 7(2) = 14 ≠ 8, while 2 + 6 = 8!", "5 + 6 = 11 ✓.",
                listOf("Check every pair: 1+6=7, 2+6=8, 5+6=11.", "Each y is 6 more than x.", "Equation: y = x + 6.")),
            numQ("u6_l4_pre3", 6, "u6_l4", "6.PAR.7.1", D, "Using y = 4x, find y when x = 8.", "32",
                "Multiply 4 × 8.", "32.",
                listOf("Substitute x = 8 into y = 4x.", "y = 4 × 8 = 32.", "y = 32."))
        ),
        guidedQuestion = mcq("u6_l4_gq", 6, "u6_l4", "6.PAR.7.1", D,
            "A table shows (x = 2, y = 12), (x = 4, y = 24), (x = 7, y = 42). Which equation represents the relationship?",
            "y = 6x", listOf("y = x + 10", "y = 12x", "x = 6y"),
            "Test x = 2 AND x = 4! For x + 10, 4 + 10 = 14 ≠ 24.",
            "Every x multiplied by 6 gives y: 2×6=12, 4×6=24, 7×6=42!",
            listOf("Check ratio y ÷ x across all rows: 12÷2 = 6, 24÷4 = 6, 42÷7 = 6.", "Every output y is 6 times input x.", "Equation: y = 6x.")),
        practiceQuestions = listOf(
            mcq("u6_l4_p1", 6, "u6_l4", "6.PAR.7.1", D, "Priya is 4 years older than her brother Leo. If Leo is x years old and Priya is y years old, which equation models their ages?",
                "y = x + 4", listOf("y = 4x", "x = y + 4", "y = x − 4"),
                "Add 4 years to Leo's age x to get Priya's age y.", "y = x + 4.",
                listOf("Priya's age = Leo's age + 4.", "Substitute variables: y = x + 4.", "y = x + 4.")),
            mcq("u6_l4_p2", 6, "u6_l4", "6.PAR.7.1", D, "Nia earns d dollars for babysitting h hours at $12 per hour (d = 12h). Which is the INDEPENDENT variable?",
                "h (hours worked)", listOf("d (dollars earned)", "12", "Neither variable"),
                "Hours worked drives how many dollars she earns!", "h is independent; d depends on h.",
                listOf("Hours worked h is the input.", "Dollars earned d depends on h.", "h is the independent variable.")),
            numQ("u6_l4_p3", 6, "u6_l4", "6.PAR.7.1", D, "In the additive rule y = x + 13, find x when y = 30.", "17",
                "Substitute y = 30: 30 = x + 13.", "30 − 13 = 17.",
                listOf("30 = x + 13.", "Subtract 13 from both sides.", "x = 17.")),
            mcq("u6_l4_p4", 6, "u6_l4", "6.PAR.7.1", D, "Which equation represents a MULTIPLICATIVE relationship whose graph passes through (0, 0)?",
                "y = 3.5x", listOf("y = x + 3.5", "y = x + 1", "y = x − 3.5"),
                "Plug x = 0 into each choice to see which gives y = 0!", "3.5(0) = 0!",
                listOf("Multiplicative form is y = kx.", "When x = 0, y = 3.5(0) = 0.", "y = 3.5x.")),
            numQ("u6_l4_p5", 6, "u6_l4", "6.PAR.7.1", D, "A streaming service downloads g gigabytes in m minutes according to g = 0.8m. How many gigabytes download in 15 minutes?", "12",
                "Multiply 0.8 × 15.", "8 × 15 = 120 → 12.0!",
                listOf("Substitute m = 15: g = 0.8 × 15.", "0.8 × 15 = 12.", "12 gigabytes."))
        )
    )

    val unit = UnitSpec(
        id = 6,
        title = "Equations, Inequalities & Two-Variable Tables",
        subtitle = "Balance scales, inequality rays & y = kx / y = x + b models",
        standardCodes = "6.PAR.7",
        domain = D,
        accentHex = 0xFFEC4899,
        visualType = VisualToolType.BALANCE_SCALE,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u6_to_1", 6, "u6_l1", "6.PAR.7.2", D, "Solve for x: x − 17 = 38", "55",
                "Add 17 to both sides.", "38 + 17 = 55.",
                listOf("Add 17 to both sides.", "x = 38 + 17.", "x = 55.")),
            numQ("u6_to_2", 6, "u6_l2", "6.PAR.7.2", D, "Solve for y: (4/5)y = 20", "25",
                "Multiply by 5/4.", "20 × 5 ÷ 4 = 25.",
                listOf("Multiply both sides by 5/4.", "100 ÷ 4 = 25.", "y = 25.")),
            ineqQ("u6_to_3", 6, "u6_l3", "6.PAR.7.4",
                "Solve x − 2 < 1 and graph on the number line.", "x < 3",
                "Add 2 to both sides: x < 3.", "Open circle at 3, shade left!",
                listOf("Add 2: x < 3.", "Open circle at 3.", "Shade left.")),
            mcq("u6_to_4", 6, "u6_l3", "6.PAR.7.4", D, "A fundraiser aims to collect AT LEAST $500. With $320 collected and d more needed, which inequality models d?",
                "320 + d ≥ 500", listOf("320 + d > 500", "320 + d ≤ 500", "d − 320 ≥ 500"),
                "'At least' uses ≥.", "320 + d ≥ 500.",
                listOf("Total = 320 + d.", "At least 500 → ≥ 500.", "320 + d ≥ 500.")),
            mcq("u6_to_5", 6, "u6_l4", "6.PAR.7.1", D, "A table shows (2, 9), (5, 12), (10, 17). Which equation fits all pairs?",
                "y = x + 7", listOf("y = 4.5x", "y = 2x + 5", "x = y + 7"),
                "Check all three rows!", "2+7=9, 5+7=12, 10+7=17.",
                listOf("Each y is 7 greater than x.", "Test (10, 17): 10 + 7 = 17 ✓.", "y = x + 7."))
        ),
        miniTestQuestions = listOf(
            numQ("u6_mt_1", 6, "u6_l1", "6.PAR.7.2", D, "Solve for a: a + 16.4 = 25", "8.6",
                "25.0 − 16.4.", "8.6.",
                listOf("Subtract 16.4 from both sides.", "25.0 − 16.4 = 8.6.", "a = 8.6.")),
            numQ("u6_mt_2", 6, "u6_l2", "6.PAR.7.2", D, "Solve for b: 9b = 108", "12",
                "108 ÷ 9.", "12.",
                listOf("Divide by 9.", "108 ÷ 9 = 12.", "b = 12.")),
            mcq("u6_mt_3", 6, "u6_l3", "6.PAR.7.1", D, "Which values from {4, 6, 8, 10} satisfy 5x > 35?",
                "8 and 10", listOf("Only 6", "4 and 6", "All four values"),
                "5x > 35 → x > 7.", "8 and 10.",
                listOf("Divide by 5: x > 7.", "Pick numbers > 7 from the set.", "8 and 10.")),
            numQ("u6_mt_4", 6, "u6_l2", "6.PAR.7.3", D, "Elena put 14 pretzels in each of 5 bowls (p / 5 = 14). Find p.", "70",
                "14 × 5.", "70.",
                listOf("Multiply both sides by 5.", "14 × 5 = 70.", "70 pretzels.")),
            numQ("u6_mt_5", 6, "u6_l1", "6.PAR.7.2", D, "Solve for c: c − 3/8 = 5/8", "1",
                "5/8 + 3/8.", "8/8 = 1.",
                listOf("Add 3/8 to both sides.", "8/8 = 1.", "c = 1.")),
            numQ("u6_mt_6", 6, "u6_l2", "6.PAR.7.2", D, "Solve for n: n / 4.5 = 8", "36",
                "8 × 4.5.", "36.",
                listOf("Multiply by 4.5.", "8 × 4.5 = 36.", "n = 36.")),
            mcq("u6_mt_7", 6, "u6_l4", "6.PAR.7.1", D, "In w = 15h (wages w for hours h), which statement is true?",
                "w is the dependent variable and h is the independent variable",
                listOf("h is the dependent variable", "15 is the dependent variable", "Both w and h are constants"),
                "Wages depend on hours worked!", "w depends on h.",
                listOf("Input h = hours worked.", "Output w = wages earned depends on h.", "w is dependent, h is independent.")),
            numQ("u6_mt_8", 6, "u6_l1", "6.PAR.7.3", D, "After growing 4.5 in, Owen is 61 in tall (h + 4.5 = 61). Find h.", "56.5",
                "61.0 − 4.5.", "56.5.",
                listOf("Subtract 4.5 from 61.0.", "61.0 − 4.5 = 56.5.", "56.5 inches."))
        )
    )
}
