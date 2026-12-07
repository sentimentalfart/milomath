package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit08Integers {
    private val D = Domain.NUMERICAL_REASONING

    private val lesson1 = LessonSpec(
        id = "u8_l1",
        unitId = 8,
        orderIndex = 1,
        title = "Positive & Negative Integers in Real Life",
        subtitle = "Anchor at 0 for sea level, money debits/credits, and temperature",
        standardCode = "6.NR.3.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Zero Is Your Reference Point!",
                body = "Positive (+) and negative (−) signs show opposite directions from 0:\n• Sea level = 0 (+ above, − below)\n• Account change $0 (+ deposit/credit, − withdrawal/debit)\n• Par in golf = 0 (− under par, + over par).",
                highlightFormula = "Below / Debit / Loss → (−)   |   Above / Credit / Gain → (+)",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "-6")
            ),
            TeachStep(
                headline = "Zero Means Neither Positive Nor Negative!",
                body = "0 is an integer, but it is NEITHER positive nor negative! In a story, 0 means sitting right at sea level or zero change in a balance.",
                highlightFormula = "0 = Exact Reference Level (No Gain, No Loss)",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "0")
            )
        ),
        pretestQuestions = listOf(
            numQ("u8_l1_pre1", 8, "u8_l1", "6.NR.3.1", D, "Write the integer for 35 feet BELOW sea level.", "-35",
                "Below sea level is negative.", "−35.",
                listOf("Sea level = 0.", "35 ft below 0 uses a minus sign.", "−35.")),
            numQ("u8_l1_pre2", 8, "u8_l1", "6.NR.3.1", D, "Write the integer for a $22 withdrawal from a bank account.", "-22",
                "A withdrawal removes money.", "−22.",
                listOf("Withdrawals decrease the account.", "Use negative sign.", "−22.")),
            mcq("u8_l1_pre3", 8, "u8_l1", "6.NR.3.1", D, "If +5 means 5 yards gained and −3 means 3 yards lost, what does 0 mean?",
                "No yards gained or lost on the play",
                listOf("Gaining 5 yards", "Losing 3 yards", "Scoring a touchdown"),
                "0 sits right between gain and loss.", "Zero net change.",
                listOf("Positive = gain, negative = loss.", "0 means zero change.", "No yards gained or lost."))
        ),
        guidedQuestion = numQ("u8_l1_gq", 8, "u8_l1", "6.NR.3.1", D,
            "A scuba diver swims 28 feet below sea level. Write the integer for the diver's elevation.", "-28",
            "Sea level is 0 ft; below sea level is negative.",
            "−28.",
            listOf("Sea level = 0 ft.", "Below sea level is negative.", "Elevation = −28."),
            VisualToolType.INTEGER_NUMBER_LINE, mapOf("value" to "-7")),
        practiceQuestions = listOf(
            mcq("u8_l1_p1", 8, "u8_l1", "6.NR.3.1", D, "In banking, +$45 is a deposit and −$20 is a withdrawal. What does $0 represent?",
                "Neither depositing nor withdrawing money",
                listOf("Depositing $20", "Owing $45", "Doubling the account"),
                "0 means zero money added or removed.", "No change in balance.",
                listOf("+ is deposit, − is withdrawal.", "0 means neither occurred.", "No change in balance.")),
            numQ("u8_l1_p2", 8, "u8_l1", "6.NR.3.1", D, "Write the integer for 6 degrees below 0°C.", "-6",
                "Below 0 is negative.", "−6.",
                listOf("0°C is reference.", "6 below 0 → −6.", "−6.")),
            mcq("u8_l1_p3", 8, "u8_l1", "6.NR.3.1", D, "Which situation is represented by −12.5?",
                "A debit of $12.50 from a lunch account",
                listOf("Earning $12.50", "Climbing 12.5 m up", "Gaining 12.5 lb"),
                "Look for a deduction or debit.", "Debit subtracts $12.50.",
                listOf("Debits deduct money.", "Earning/climbing/gaining are positive.", "Debit of $12.50 = −12.5.")),
            numQ("u8_l1_p4", 8, "u8_l1", "6.NR.3.1", D, "In golf, par is 0. Write the integer for 5 strokes UNDER par.", "-5",
                "Under par is negative.", "−5.",
                listOf("Par = 0.", "5 under par = −5.", "−5.")),
            numQ("u8_l1_p5", 8, "u8_l1", "6.NR.3.1", D, "Death Valley sits 282 feet below sea level. Write its elevation as an integer.", "-282",
                "Below sea level = negative.", "−282.",
                listOf("Sea level = 0.", "Below 0 is negative.", "−282."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u8_l2",
        unitId = 8,
        orderIndex = 2,
        title = "Opposites & Rational Numbers on Number Lines",
        subtitle = "Mirror numbers across zero and locate negative fractions & decimals",
        standardCode = "6.NR.3.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Opposites Sit Equally Far on Opposite Sides of 0",
                body = "The opposite of 6 is −6, the opposite of −4.2 is 4.2, and the opposite of 0 is 0! Double-opposite −(−9) reflects twice right back to 9!",
                highlightFormula = "Opposite of a is −a     |     −(−9) = 9",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "6")
            ),
            TeachStep(
                headline = "Locating Negative Decimals & Fractions",
                body = "Count AWAY from 0 in the negative direction! −2.5 sits halfway between −2 and −3 (NOT between −1 and −2!).",
                highlightFormula = "−3  <  −2.5  <  −2",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "-2.5")
            )
        ),
        pretestQuestions = listOf(
            numQ("u8_l2_pre1", 8, "u8_l2", "6.NR.3.2", D, "What is the opposite of −11?", "11",
                "Reflect −11 across 0.", "11.",
                listOf("−11 is 11 units left of 0.", "11 is 11 units right of 0.", "Opposite is 11.")),
            numQ("u8_l2_pre2", 8, "u8_l2", "6.NR.3.3", D, "Evaluate −(−15).", "15",
                "Opposite of −15.", "15.",
                listOf("Inner −15 is negative.", "Outer minus takes its opposite.", "15.")),
            mcq("u8_l2_pre3", 8, "u8_l2", "6.NR.3.2", D, "Between which two integers does −3.7 lie on a number line?",
                "Between −4 and −3", listOf("Between −3 and −2", "Between 3 and 4", "Between −5 and −4"),
                "Move 3 units left to −3, then 0.7 FURTHER left toward −4!", "Between −4 and −3.",
                listOf("Start at 0, go past −3 by 0.7.", "Lands before −4.", "Between −4 and −3."))
        ),
        guidedQuestion = numQ("u8_l2_gq", 8, "u8_l2", "6.NR.3.3", D,
            "What is the value of −(−9), the opposite of the opposite of 9?", "9",
            "Opposite of 9 is −9.",
            "Opposite of −9 returns to 9!",
            listOf("Opposite of 9 = −9.", "Opposite of −9 = 9.", "−(−9) = 9."),
            VisualToolType.INTEGER_NUMBER_LINE, mapOf("value" to "9")),
        practiceQuestions = listOf(
            numQ("u8_l2_p1", 8, "u8_l2", "6.NR.3.2", D, "What is the opposite of −4.2?", "4.2",
                "Same distance on the positive side of 0.", "4.2.",
                listOf("−4.2 is 4.2 left of 0.", "Opposite is 4.2 right of 0.", "4.2.")),
            mcq("u8_l2_p2", 8, "u8_l2", "6.NR.3.2", D, "Which number is a negative rational number that is NOT an integer?",
                "−3.5", listOf("−8", "0", "2.5"),
                "Integers have no decimal/fraction part.", "−3.5 is negative and has .5!",
                listOf("−8 and 0 are integers; 2.5 is positive.", "−3.5 = −7/2 is rational and non-integer.", "−3.5.")),
            mcq("u8_l2_p3", 8, "u8_l2", "6.NR.3.2", D, "Which number lies between −3 and −2 on a number line?",
                "−2.4", listOf("−3.4", "−1.8", "2.5"),
                "More negative than −2, less negative than −3.", "−2.4.",
                listOf("−3 < −2.4 < −2.", "−3.4 is left of −3; −1.8 is right of −2.", "−2.4.")),
            numQ("u8_l2_p4", 8, "u8_l2", "6.NR.3.2", D, "What is the opposite of 0?", "0",
                "0 is 0 units from 0!", "0.",
                listOf("0 sits right on the reference mark.", "0 is its own opposite.", "0.")),
            numQ("u8_l2_p5", 8, "u8_l2", "6.NR.3.2", D, "Write −1 3/4 as a decimal.", "-1.75",
                "3/4 = 0.75, and keep the negative sign!", "−1.75.",
                listOf("3/4 = 0.75.", "Combine whole 1 and .75 with negative sign.", "−1.75."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u8_l3",
        unitId = 8,
        orderIndex = 3,
        title = "Comparing & Ordering Rational Numbers",
        subtitle = "Right is ALWAYS greater—even when numbers are negative!",
        standardCode = "6.NR.3.4",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Further Right = Greater; Further Left = Less!",
                body = "On a horizontal number line, −2 sits to the RIGHT of −8, so −2 > −8! Think temperature: −2°F is warmer than −8°F.",
                highlightFormula = "−8 < −2     and     −2 > −8",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "-2")
            ),
            TeachStep(
                headline = "Convert Fractions to Decimals Before Ordering",
                body = "To compare −3/5 and −4/5, write −0.6 vs. −0.8. Since −0.6 sits closer to 0 (further right), −3/5 > −4/5!",
                highlightFormula = "−3/5 (−0.6)  >  −4/5 (−0.8)",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "-0.6")
            )
        ),
        pretestQuestions = listOf(
            mcq("u8_l3_pre1", 8, "u8_l3", "6.NR.3.4", D, "Which comparison is TRUE?",
                "−4 > −9", listOf("−9 > −4", "−4 > 2", "0 < −3"),
                "−4 is further right than −9.", "−4 > −9.",
                listOf("−4 is closer to 0 than −9.", "Right is greater.", "−4 > −9.")),
            mcq("u8_l3_pre2", 8, "u8_l3", "6.NR.3.4", D, "Compare −1/2 and −3/4.",
                "−1/2 > −3/4", listOf("−1/2 < −3/4", "−1/2 = −3/4", "−3/4 > 0"),
                "−0.5 vs. −0.75.", "−0.5 > −0.75.",
                listOf("−1/2 = −0.50 and −3/4 = −0.75.", "−0.50 is right of −0.75.", "−1/2 > −3/4.")),
            mcq("u8_l3_pre3", 8, "u8_l3", "6.NR.3.4", D, "Order −5, 2, −1, 0 from LEAST to GREATEST.",
                "−5, −1, 0, 2", listOf("0, −1, −5, 2", "−1, −5, 0, 2", "2, 0, −1, −5"),
                "Furthest left is −5!", "−5, −1, 0, 2.",
                listOf("Most negative first: −5, then −1.", "Then 0, then 2.", "−5, −1, 0, 2."))
        ),
        guidedQuestion = mcq("u8_l3_gq", 8, "u8_l3", "6.NR.3.4", D,
            "Which list orders the rational numbers from LEAST to GREATEST?",
            "−2.5, −1.2, 0, 1/2, 1.8",
            listOf("0, −1.2, −2.5, 1/2, 1.8", "−1.2, −2.5, 0, 1/2, 1.8", "1.8, 1/2, 0, −1.2, −2.5"),
            "Start with the number furthest LEFT (most negative): −2.5!",
            "Then −1.2, 0, 1/2 (0.5), and 1.8.",
            listOf("Negatives left to right: −2.5 < −1.2.", "Then 0 < 0.5 < 1.8.", "−2.5, −1.2, 0, 1/2, 1.8.")),
        practiceQuestions = listOf(
            mcq("u8_l3_p1", 8, "u8_l3", "6.NR.3.4", D, "Town lows: A (−8°F), B (−14°F), C (3°F), D (−2°F). Which town was COLDEST?",
                "Town B (−14°F)", listOf("Town A (−8°F)", "Town D (−2°F)", "Town C (3°F)"),
                "Coldest = least number.", "−14 is furthest below 0.",
                listOf("−14 < −8 < −2 < 3.", "Lowest temperature is −14°F.", "Town B.")),
            numQ("u8_l3_p2", 8, "u8_l3", "6.NR.3.4", D, "Between −3/5 and −4/5, enter the GREATER number.", "-3/5",
                "−0.6 vs. −0.8.", "−3/5 is closer to 0.",
                listOf("−3/5 = −0.6; −4/5 = −0.8.", "−0.6 > −0.8.", "−3/5.")),
            mcq("u8_l3_p3", 8, "u8_l3", "6.NR.3.4", D, "Which inequality is TRUE?",
                "−1.5 > −1.8", listOf("−1.8 > −1.5", "−2 > 0", "−5 > −1"),
                "−1.5 is right of −1.8.", "−1.5 > −1.8.",
                listOf("Compare tenths: −1.5 sits closer to 0 than −1.8.", "Right is greater.", "−1.5 > −1.8.")),
            mcq("u8_l3_p4", 8, "u8_l3", "6.NR.3.4", D, "Order −0.4, −3/4, 0.2, −1 from GREATEST to LEAST!",
                "0.2, −0.4, −3/4, −1", listOf("−1, −3/4, −0.4, 0.2", "0.2, −3/4, −0.4, −1", "−1, −0.4, −3/4, 0.2"),
                "Watch the direction: GREATEST to LEAST (right to left)!", "0.2 > −0.4 > −0.75 > −1.",
                listOf("−3/4 = −0.75.", "Greatest to least: 0.2, −0.4, −0.75, −1.", "0.2, −0.4, −3/4, −1.")),
            mcq("u8_l3_p5", 8, "u8_l3", "6.NR.3.4", D, "If a < −6, which value could be a?",
                "−9", listOf("−6", "−4", "0"),
                "Less than −6 means further LEFT than −6!", "−9 < −6.",
                listOf("Numbers less than −6 are more negative than −6.", "−9 sits 3 units left of −6.", "−9."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u8_l4",
        unitId = 8,
        orderIndex = 4,
        title = "Absolute Value & Distance in Context",
        subtitle = "Measure positive magnitude |x| for debts, depths, and elevation drops",
        standardCode = "6.NR.3.5",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "|x| Is Distance from 0 (Never Negative!)",
                body = "|−7| = 7 and |7| = 7 because both sit 7 units from 0. Watch signs OUTSIDE the bars: −|−8| = −(8) = −8!",
                highlightFormula = "|−7| = 7   |   |7| = 7   |   −|−8| = −8",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "-7")
            ),
            TeachStep(
                headline = "Debt Size & Depth Use Absolute Value!",
                body = "Balance −$65 < −$25 (Customer A has less money), BUT |−65| = $65 > |−25| = $25 (Customer A has the LARGER debt!).",
                highlightFormula = "Debt Size = |Balance|   |   Depth = |Elevation|",
                visualType = VisualToolType.INTEGER_NUMBER_LINE,
                visualConfig = mapOf("value" to "-8")
            )
        ),
        pretestQuestions = listOf(
            numQ("u8_l4_pre1", 8, "u8_l4", "6.NR.3.5", D, "Evaluate |−9.5|.", "9.5",
                "Distance of −9.5 from 0.", "9.5.",
                listOf("−9.5 is 9.5 units from 0.", "Distance is positive.", "9.5.")),
            numQ("u8_l4_pre2", 8, "u8_l4", "6.NR.3.5", D, "Evaluate |−12| + |−5|.", "17",
                "12 + 5.", "17.",
                listOf("|−12| = 12.", "|−5| = 5.", "12 + 5 = 17.")),
            numQ("u8_l4_pre3", 8, "u8_l4", "6.NR.3.5", D, "Evaluate −|16|.", "-16",
                "|16| = 16, with negative sign outside!", "−16.",
                listOf("Inside bars: |16| = 16.", "Apply outer minus sign.", "−16."))
        ),
        guidedQuestion = numQ("u8_l4_gq", 8, "u8_l4", "6.NR.3.5", D,
            "Evaluate: |−14| + |6|", "20",
            "Find |−14| = 14 and |6| = 6 first.",
            "Add 14 + 6 = 20.",
            listOf("|−14| = 14.", "|6| = 6.", "14 + 6 = 20."),
            VisualToolType.INTEGER_NUMBER_LINE, mapOf("value" to "-6")),
        practiceQuestions = listOf(
            mcq("u8_l4_p1", 8, "u8_l4", "6.NR.3.6", D, "Submarine Alpha is at −240 ft and Beta is at −180 ft. Which is TRUE?",
                "Alpha is deeper because |−240| > |−180|, even though −240 < −180",
                listOf("Alpha is higher up", "Beta is deeper because −180 > −240", "Equal depth"),
                "Depth is distance below sea level (|elevation|).", "240 ft > 180 ft!",
                listOf("−240 < −180 in elevation.", "|−240| = 240 ft > |−180| = 180 ft in depth.", "Alpha is deeper.")),
            numQ("u8_l4_p2", 8, "u8_l4", "6.NR.3.5", D, "Evaluate: −|−8|", "-8",
                "|−8| = 8 first, then apply outer minus!", "−8.",
                listOf("|−8| = 8.", "Outer minus gives −8.", "−8.")),
            numQ("u8_l4_p3", 8, "u8_l4", "6.NR.3.6", D, "A drone descends from +35 m to a canyon floor at −18 m. What total vertical distance did it descend?", "53",
                "|35| + |−18|.", "35 + 18 = 53.",
                listOf("35 m down to 0 m.", "18 m more down to −18 m.", "35 + 18 = 53 m.")),
            mcq("u8_l4_p4", 8, "u8_l4", "6.NR.3.5", D, "Order −6, 0, |−4|, |−9| from LEAST to GREATEST.",
                "−6, 0, |−4|, |−9|", listOf("|−9|, −6, |−4|, 0", "0, −6, |−4|, |−9|", "−6, |−4|, 0, |−9|"),
                "|−4| = 4 and |−9| = 9!", "−6, 0, 4, 9.",
                listOf("Evaluate: |−4| = 4 and |−9| = 9.", "Order −6 < 0 < 4 < 9.", "−6, 0, |−4|, |−9|.")),
            numQ("u8_l4_p5", 8, "u8_l4", "6.NR.3.5", D, "How many DIFFERENT numbers have an absolute value equal to 11?", "2",
                "+11 and −11 both sit 11 units from 0!", "2.",
                listOf("|11| = 11.", "|−11| = 11.", "There are 2 numbers."))
        )
    )

    val unit = UnitSpec(
        id = 8,
        title = "Integers, Rational Numbers & Absolute Value",
        subtitle = "Real-life integers, opposites, rational order & |x| distance",
        standardCodes = "6.NR.3",
        domain = D,
        accentHex = 0xFFF97316,
        visualType = VisualToolType.INTEGER_NUMBER_LINE,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u8_to_1", 8, "u8_l1", "6.NR.3.1", D, "Write the integer for 190 ft below a canyon rim.", "-190",
                "Below 0 is negative.", "−190.",
                listOf("Rim = 0.", "Below rim = −.", "−190.")),
            numQ("u8_to_2", 8, "u8_l2", "6.NR.3.3", D, "What is the opposite of −13.4?", "13.4",
                "Reflect across 0.", "13.4.",
                listOf("Opposite of negative is positive.", "Same distance 13.4.", "13.4.")),
            mcq("u8_to_3", 8, "u8_l3", "6.NR.3.4", D, "Select the inequality comparing −2.1 and −2.6 that is TRUE:",
                "−2.1 > −2.6", listOf("−2.6 > −2.1", "−3 > 1", "0 < −0.5"),
                "−2.1 is closer to 0.", "−2.1 > −2.6.",
                listOf("−2.1 sits right of −2.6.", "Right is greater.", "−2.1 > −2.6.")),
            numQ("u8_to_4", 8, "u8_l4", "6.NR.3.5", D, "Evaluate: |−19| − |7|", "12",
                "19 − 7.", "12.",
                listOf("|−19| = 19.", "|7| = 7.", "19 − 7 = 12.")),
            mcq("u8_to_5", 8, "u8_l4", "6.NR.3.6", D, "Account A is −$65 and Account B is −$25. Who owes MORE money?",
                "Account A, because |−65| > |−25|",
                listOf("Account B, because −25 > −65", "Neither owes money", "Both owe $90"),
                "|−65| = $65 debt.", "Account A.",
                listOf("|−65| = $65.", "|−25| = $25.", "Account A owes more."))
        ),
        miniTestQuestions = listOf(
            numQ("u8_mt_1", 8, "u8_l1", "6.NR.3.1", D, "Write the integer for a loss of 14 points.", "-14",
                "Loss = negative.", "−14.",
                listOf("Loss is below 0.", "Use minus sign.", "−14.")),
            numQ("u8_mt_2", 8, "u8_l2", "6.NR.3.3", D, "Evaluate −(−22).", "22",
                "Double opposite.", "22.",
                listOf("Opposite of 22 is −22.", "Opposite of −22 is 22.", "22.")),
            mcq("u8_mt_3", 8, "u8_l3", "6.NR.3.4", D, "Order |−7.5|, −8, 0, −(−4) from LEAST to GREATEST.",
                "−8, 0, −(−4), |−7.5|", listOf("−8, |−7.5|, 0, −(−4)", "0, −(−4), |−7.5|, −8", "|−7.5|, −8, 0, −(−4)"),
                "|−7.5| = 7.5 and −(−4) = 4.", "−8, 0, 4, 7.5.",
                listOf("|−7.5| = 7.5; −(−4) = 4.", "−8 < 0 < 4 < 7.5.", "−8, 0, −(−4), |−7.5|.")),
            numQ("u8_mt_4", 8, "u8_l4", "6.NR.3.6", D, "Sam's balance is −$42.50. How many dollars does Sam owe?", "42.5",
                "|−42.50|.", "42.5.",
                listOf("Debt magnitude = |−42.50|.", "Distance from 0 is positive.", "$42.50.")),
            mcq("u8_mt_5", 8, "u8_l4", "6.NR.3.6", D, "A bird at +18 ft and a fish at −18 ft are compared to sea level (0 ft). What is true?",
                "Both are 18 ft from sea level because |18| = |−18| = 18",
                listOf("Bird is 36 ft closer", "Fish is −18 ft away", "Both are at 0 ft"),
                "|18| = |−18| = 18.", "Equal distance.",
                listOf("|18| = 18 ft.", "|−18| = 18 ft.", "Equal distance from sea level.")),
            numQ("u8_mt_6", 8, "u8_l4", "6.NR.3.5", D, "Evaluate |−25| + |−10| − |5|.", "30",
                "25 + 10 − 5.", "30.",
                listOf("25 + 10 = 35.", "35 − 5 = 30.", "30.")),
            mcq("u8_mt_7", 8, "u8_l3", "6.NR.3.4", D, "Which rational number is LESS than −4.5?",
                "−4.8", listOf("−4.2", "−4.0", "0"),
                "Further left than −4.5!", "−4.8.",
                listOf("−4.8 sits 0.3 left of −4.5.", "Left is less.", "−4.8.")),
            numQ("u8_mt_8", 8, "u8_l4", "6.NR.3.6", D, "A climber starts at −12 m in a valley and climbs to +40 m on a ridge. How many vertical meters did she climb?", "52",
                "|−12| + |40|.", "12 + 40 = 52.",
                listOf("12 m up to 0 m.", "40 m up to +40 m.", "12 + 40 = 52 m."))
        )
    )
}
