package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit02FractionsDecimals {
    private val D = Domain.NUMERICAL_REASONING

    private val lesson1 = LessonSpec(
        id = "u2_l1",
        unitId = 2,
        orderIndex = 1,
        title = "Multiplying Fractions & Mixed Numbers",
        subtitle = "Multiply across, cross-simplify early, and convert mixed numbers",
        standardCode = "6.NR.1.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Fraction × Fraction: Multiply Numerators & Denominators",
                body = "3/4 × 2/5 means 3/4 OF 2/5! Multiply straight across: (3 × 2) / (4 × 5) = 6/20 = 3/10. Pro tip: cancel shared factors diagonally first (2 and 4 divide by 2) so numbers stay small!",
                highlightFormula = "(a/b) × (c/d) = (a × c) / (b × d)",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "3", "den" to "4", "num2" to "2", "den2" to "5")
            ),
            TeachStep(
                headline = "Mixed Numbers? Convert to Improper Fractions First!",
                body = "Never just multiply whole parts and fraction parts separately! Convert 1 1/2 × 2 2/3 into improper fractions first: (3/2) × (8/3) = 24/6 = 4.",
                highlightFormula = "1 1/2 × 2 2/3  =  (3/2) × (8/3)  =  4",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "3", "den" to "2", "num2" to "8", "den2" to "3")
            )
        ),
        pretestQuestions = listOf(
            numQ("u2_l1_pre1", 2, "u2_l1", "6.NR.1.2", D, "Multiply and simplify: (2/3) × (3/5)", "2/5",
                "Cancel the shared 3 in numerator and denominator!", "(2 × 3) / (3 × 5) = 6/15 = 2/5.",
                listOf("Multiply numerators and denominators: 6/15.", "Divide top and bottom by 3.", "Simplified product: 2/5.")),
            numQ("u2_l1_pre2", 2, "u2_l1", "6.NR.1.2", D, "Multiply: (1 1/2) × (2/3)", "1",
                "Convert 1 1/2 to 3/2 first!", "(3/2) × (2/3) = 6/6.",
                listOf("Rewrite 1 1/2 = 3/2.", "Multiply (3/2) × (2/3) = 6/6.", "6 ÷ 6 = 1.")),
            numQ("u2_l1_pre3", 2, "u2_l1", "6.NR.1.2", D, "Multiply: (2 1/4) × 4", "9",
                "2 1/4 = 9/4.", "(9/4) × (4/1) = 9!",
                listOf("Convert 2 1/4 to improper fraction 9/4.", "Multiply (9/4) × 4 = 36/4.", "36 ÷ 4 = 9."))
        ),
        guidedQuestion = numQ("u2_l1_gq", 2, "u2_l1", "6.NR.1.2", D,
            "A recipe calls for 1 3/4 cups of flour. Milo makes 2/7 of the recipe. How many cups of flour does he use?", "1/2",
            "Convert 1 3/4 to an improper fraction: (1×4 + 3)/4 = 7/4.",
            "Now multiply (7/4) × (2/7) and cancel the 7s!",
            listOf("Convert 1 3/4 = 7/4.", "Multiply (7/4) × (2/7) = 14/28.", "Simplify 14/28 = 1/2 (or 0.5) cup."),
            VisualToolType.FRACTION_BAR, mapOf("num" to "7", "den" to "4", "num2" to "2", "den2" to "7")),
        practiceQuestions = listOf(
            numQ("u2_l1_p1", 2, "u2_l1", "6.NR.1.2", D, "Multiply: (5/8) × (4/15)", "1/6",
                "Cross-simplify: 5 and 15 divide by 5; 4 and 8 divide by 4!", "(1/2) × (1/3) = 1/6.",
                listOf("Multiply across: (5 × 4) / (8 × 15) = 20/120.", "Divide top and bottom by GCF 20.", "Result: 1/6.")),
            numQ("u2_l1_p2", 2, "u2_l1", "6.NR.1.2", D, "Evaluate: (2 2/5) × (1 1/4)", "3",
                "Convert both mixed numbers: 2 2/5 = 12/5 and 1 1/4 = 5/4.", "Multiply (12/5) × (5/4)!",
                listOf("2 2/5 = 12/5 and 1 1/4 = 5/4.", "(12/5) × (5/4) = 60/20.", "60 ÷ 20 = 3.")),
            mcq("u2_l1_p3", 2, "u2_l1", "6.NR.1.2", D, "A rectangular poster is 3/4 yard wide and 5/6 yard tall. What is its area?",
                "5/8 sq yd", listOf("15/10 sq yd", "8/10 sq yd", "9/10 sq yd"),
                "Area = width × height = (3/4) × (5/6).", "15/24 simplifies by dividing by 3!",
                listOf("Multiply (3/4) × (5/6) = 15/24.", "Divide numerator and denominator by 3.", "Area = 5/8 sq yd.")),
            numQ("u2_l1_p4", 2, "u2_l1", "6.NR.1.2", D, "Owen ran 3 1/3 miles on Monday and 1 1/2 times as far on Tuesday. How many miles did he run on Tuesday?", "5",
                "Convert 3 1/3 = 10/3 and 1 1/2 = 3/2.", "Multiply (10/3) × (3/2)!",
                listOf("3 1/3 = 10/3 and 1 1/2 = 3/2.", "(10/3) × (3/2) = 30/6.", "30 ÷ 6 = 5 miles.")),
            mcq("u2_l1_p5", 2, "u2_l1", "6.NR.1.2", D, "Without calculating, how does 12 × (3/5) compare to 12?",
                "Less than 12, because 3/5 is less than 1",
                listOf("Greater than 12, because multiplication always increases numbers", "Equal to 12", "Greater than 20"),
                "3/5 is less than 1 whole.", "Taking 3/5 of 12 takes less than all of 12!",
                listOf("Multiplying a positive number by a fraction less than 1 scales it down.", "Since 3/5 < 1, 12 × (3/5) = 7.2 < 12.", "The product is less than 12."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u2_l2",
        unitId = 2,
        orderIndex = 2,
        title = "Dividing Fractions by Fractions",
        subtitle = "Visualize equal fractional scoops and multiply by the reciprocal",
        standardCode = "6.NR.1.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "3/4 ÷ 1/8 Asks: 'How Many 1/8s Fit Inside 3/4?'",
                body = "Give them a common denominator: 3/4 = 6/8. Six pieces of size 1/8 fit inside 6/8, so 3/4 ÷ 1/8 = 6!",
                highlightFormula = "3/4 ÷ 1/8 = 6/8 ÷ 1/8 = 6",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "3", "den" to "4", "num2" to "1", "den2" to "8")
            ),
            TeachStep(
                headline = "Keep, Change, Flip (Multiply by the Reciprocal)",
                body = "Dividing by c/d is always identical to multiplying by its reciprocal d/c! Keep the first fraction unchanged, change ÷ to ×, and flip the divisor.",
                highlightFormula = "(a/b) ÷ (c/d) = (a/b) × (d/c)",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "2", "den" to "3", "num2" to "4", "den2" to "9")
            )
        ),
        pretestQuestions = listOf(
            numQ("u2_l2_pre1", 2, "u2_l2", "6.NR.1.2", D, "Divide: (3/4) ÷ (3/8)", "2",
                "Multiply 3/4 by the reciprocal 8/3.", "(3/4) × (8/3) = 24/12.",
                listOf("Flip the divisor 3/8 to 8/3.", "(3/4) × (8/3) = 24/12.", "24 ÷ 12 = 2.")),
            numQ("u2_l2_pre2", 2, "u2_l2", "6.NR.1.2", D, "Divide: 5 ÷ (1/3)", "15",
                "How many thirds fit in 5 wholes?", "5 × (3/1) = 15.",
                listOf("Each 1 whole holds three 1/3s.", "5 ÷ (1/3) = 5 × 3 = 15.", "The quotient is 15.")),
            numQ("u2_l2_pre3", 2, "u2_l2", "6.NR.1.2", D, "Divide: (2/3) ÷ (4/9)", "3/2",
                "(2/3) × (9/4) = 18/12.", "Divide top and bottom by 6!",
                listOf("Multiply by reciprocal: (2/3) × (9/4) = 18/12.", "Divide by GCF 6.", "Result: 3/2 (or 1.5)."))
        ),
        guidedQuestion = numQ("u2_l2_gq", 2, "u2_l2", "6.NR.1.2", D,
            "How many 1/8-cup servings of almonds are in a 3/4-cup bag?", "6",
            "Compute (3/4) ÷ (1/8).",
            "(3/4) × (8/1) = 24/4.",
            listOf("Set up (3/4) ÷ (1/8).", "Multiply by reciprocal: (3/4) × 8 = 24/4.", "24 ÷ 4 = 6 servings."),
            VisualToolType.FRACTION_BAR, mapOf("num" to "3", "den" to "4", "num2" to "1", "den2" to "8")),
        practiceQuestions = listOf(
            numQ("u2_l2_p1", 2, "u2_l2", "6.NR.1.2", D, "Compute (5/6) ÷ (5/12).", "2",
                "(5/6) × (12/5).", "60 ÷ 30 = 2.",
                listOf("Multiply by reciprocal: (5/6) × (12/5).", "60 / 30 = 2.", "Quotient is 2.")),
            numQ("u2_l2_p2", 2, "u2_l2", "6.NR.1.2", D, "Compute (3/5) ÷ 3.", "1/5",
                "Write 3 as 3/1, so its reciprocal is 1/3.", "(3/5) × (1/3) = 3/15 = 1/5.",
                listOf("Rewrite ÷ 3 as × (1/3).", "(3/5) × (1/3) = 3/15.", "Simplify to 1/5.")),
            mcq("u2_l2_p3", 2, "u2_l2", "6.NR.1.2", D, "Which multiplication expression is equivalent to (7/10) ÷ (2/5)?",
                "(7/10) × (5/2)", listOf("(10/7) × (2/5)", "(7/10) × (2/5)", "(10/7) × (5/2)"),
                "Keep the first fraction (7/10) and flip ONLY the second fraction (2/5).", "Reciprocal of 2/5 is 5/2.",
                listOf("Keep dividend 7/10 unchanged.", "Flip divisor 2/5 to 5/2.", "Equivalent expression: (7/10) × (5/2).")),
            numQ("u2_l2_p4", 2, "u2_l2", "6.NR.1.2", D, "A 9/10-meter wire is cut into pieces that are each 3/20 meter long. How many pieces are made?", "6",
                "Divide (9/10) ÷ (3/20).", "(9/10) × (20/3) = 180/30.",
                listOf("Set up (9/10) ÷ (3/20).", "Multiply by reciprocal: (9/10) × (20/3) = 180/30.", "180 ÷ 30 = 6 pieces.")),
            numQ("u2_l2_p5", 2, "u2_l2", "6.NR.1.2", D, "A rectangle has area 7/12 sq ft and width 2/3 ft. Find its length in feet.", "7/8",
                "Length = Area ÷ width = (7/12) ÷ (2/3).", "(7/12) × (3/2) = 21/24 → divide top and bottom by 3!",
                listOf("Divide (7/12) ÷ (2/3) = (7/12) × (3/2).", "Multiply: 21/24.", "Simplify by 3: 7/8 ft."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u2_l3",
        unitId = 2,
        orderIndex = 3,
        title = "Dividing Mixed Numbers Word Problems",
        subtitle = "Convert mixed numbers to improper fractions and solve real-world problems",
        standardCode = "6.NR.1.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Convert Mixed Numbers BEFORE Flipping!",
                body = "For 4 1/2 ÷ 1 1/8, convert BOTH mixed numbers to improper fractions first: 4 1/2 = 9/2 and 1 1/8 = 9/8. NOW flip the second: (9/2) × (8/9) = 8/2 = 4!",
                highlightFormula = "4 1/2 ÷ 1 1/8  =  (9/2) ÷ (9/8)  =  (9/2) × (8/9)  =  4",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "9", "den" to "2", "num2" to "9", "den2" to "8")
            ),
            TeachStep(
                headline = "Which Number Gets Divided by Which?",
                body = "Ask: 'What total is being split up?' Total Ribbon ÷ Length per Bow = Number of Bows. Total Miles ÷ Hours = Miles per Hour!",
                highlightFormula = "Total Amount ÷ Size of 1 Group = Number of Groups",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "9", "partB" to "2", "multiplier" to "1")
            )
        ),
        pretestQuestions = listOf(
            numQ("u2_l3_pre1", 2, "u2_l3", "6.NR.1.2", D, "Divide: (4 1/2) ÷ (3/4)", "6",
                "4 1/2 = 9/2.", "(9/2) × (4/3) = 36/6 = 6.",
                listOf("Convert 4 1/2 = 9/2.", "(9/2) × (4/3) = 36/6.", "36 ÷ 6 = 6.")),
            numQ("u2_l3_pre2", 2, "u2_l3", "6.NR.1.2", D, "Divide: (3 1/3) ÷ (1 2/3)", "2",
                "3 1/3 = 10/3 and 1 2/3 = 5/3.", "(10/3) ÷ (5/3) = 10 ÷ 5.",
                listOf("Convert to 10/3 and 5/3.", "(10/3) × (3/5) = 30/15.", "30 ÷ 15 = 2.")),
            numQ("u2_l3_pre3", 2, "u2_l3", "6.NR.1.2", D, "How many 1 1/2-cup bowls can be filled from a 7 1/2-cup pot of soup?", "5",
                "7 1/2 = 15/2 and 1 1/2 = 3/2.", "(15/2) ÷ (3/2) = 15 ÷ 3.",
                listOf("Convert to 15/2 and 3/2.", "(15/2) × (2/3) = 5.", "5 bowls can be filled."))
        ),
        guidedQuestion = numQ("u2_l3_gq", 2, "u2_l3", "6.NR.1.2", D,
            "Caleb has a 6 3/4-foot wooden plank and cuts it into shelves that are each 1 1/8 feet long. How many shelves does he cut?", "6",
            "Convert 6 3/4 = 27/4 and 1 1/8 = 9/8.",
            "Multiply (27/4) × (8/9): 27÷9 = 3 and 8÷4 = 2!",
            listOf("6 3/4 = 27/4 and 1 1/8 = 9/8.", "(27/4) ÷ (9/8) = (27/4) × (8/9).", "Simplify (3/1) × (2/1) = 6 shelves.")),
        practiceQuestions = listOf(
            numQ("u2_l3_p1", 2, "u2_l3", "6.NR.1.2", D, "Evaluate: (5 1/4) ÷ (1 3/4)", "3",
                "5 1/4 = 21/4 and 1 3/4 = 7/4.", "(21/4) × (4/7) = 21/7.",
                listOf("Convert: 5 1/4 = 21/4 and 1 3/4 = 7/4.", "(21/4) × (4/7) = 21/7.", "21 ÷ 7 = 3.")),
            numQ("u2_l3_p2", 2, "u2_l3", "6.NR.1.2", D, "Priya hiked 8 1/4 miles in 2 3/4 hours at a constant pace. How many miles per hour did she hike?", "3",
                "8 1/4 = 33/4 and 2 3/4 = 11/4.", "(33/4) ÷ (11/4) = 33 ÷ 11.",
                listOf("Convert to 33/4 miles and 11/4 hours.", "Divide (33/4) × (4/11) = 33/11.", "Speed = 3 miles per hour.")),
            mcq("u2_l3_p3", 2, "u2_l3", "6.NR.1.2", D, "A pitcher holds 2 2/3 quarts of iced tea. Each glass holds 1/3 quart. How many glasses can be filled?",
                "8 glasses", listOf("6 glasses", "4 glasses", "9 glasses"),
                "2 2/3 = 8/3 quarts.", "(8/3) ÷ (1/3) = 8.",
                listOf("Convert 2 2/3 = 8/3.", "(8/3) × (3/1) = 8.", "8 glasses can be filled.")),
            numQ("u2_l3_p4", 2, "u2_l3", "6.NR.1.2", D, "A rectangular mural has area 10 1/2 sq ft and height 2 1/3 ft. What is its width in feet?", "4.5",
                "10 1/2 = 21/2 and 2 1/3 = 7/3.", "(21/2) × (3/7) = 9/2 (enter 9/2 or 4.5!).",
                listOf("Convert 10 1/2 = 21/2 and 2 1/3 = 7/3.", "Width = (21/2) × (3/7) = 63/14 = 9/2.", "9/2 = 4.5 feet.")),
            numQ("u2_l3_p5", 2, "u2_l3", "6.NR.1.2", D, "A 3D printer uses 1 1/5 meters of filament per toy and has 9 meters left. How many FULL toys can it print?", "7",
                "Compute 9 ÷ (6/5) = 9 × (5/6) = 45/6 = 7 1/2.", "Can you sell half a printed toy? Take the whole number of full toys!",
                listOf("1 1/5 = 6/5; 9 ÷ (6/5) = 45/6 = 7.5 toys.", "Half a toy is incomplete, so drop the 0.5.", "It can print 7 full toys."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u2_l4",
        unitId = 2,
        orderIndex = 4,
        title = "Multi-Digit Decimal Operations",
        subtitle = "Add, subtract, multiply, and divide decimals with precision",
        standardCode = "6.NR.1.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Add/Subtract: Line Up Dots! Multiply: Count Total Places!",
                body = "• For + and −: line up decimal points vertically and annex trailing zeros (15.20 − 6.84 = 8.36).\n• For ×: multiply whole digits first, then count TOTAL digits after the decimal in both factors (2.4 × 0.35 → 3 places → 0.84)!",
                highlightFormula = "15.20 − 6.84 = 8.36   |   2.4 × 0.35 = 0.84",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "84", "den" to "100")
            ),
            TeachStep(
                headline = "Dividing Decimals: Shift Both Equally!",
                body = "Multiply BOTH dividend and divisor by 10, 100, or 1,000 so the divisor becomes a whole number! 7.2 ÷ 0.12 → shift both 2 places right → 720 ÷ 12 = 60.",
                highlightFormula = "7.2 ÷ 0.12  =  720 ÷ 12  =  60",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "720", "den" to "12")
            )
        ),
        pretestQuestions = listOf(
            numQ("u2_l4_pre1", 2, "u2_l4", "6.NR.1.1", D, "Subtract: 14.3 − 5.75", "8.55",
                "Write 14.3 as 14.30.", "14.30 − 5.75 = 8.55.",
                listOf("Annex a zero: 14.30 − 5.75.", "Subtract hundredths and tenths with regrouping.", "14.30 − 5.75 = 8.55.")),
            numQ("u2_l4_pre2", 2, "u2_l4", "6.NR.1.1", D, "Multiply: 2.5 × 1.6", "4",
                "25 × 16 = 400.", "Count 2 decimal places: 4.00 = 4.",
                listOf("Multiply 25 × 16 = 400.", "Place decimal 2 digits from the right: 4.00.", "Result is 4.")),
            numQ("u2_l4_pre3", 2, "u2_l4", "6.NR.1.1", D, "Divide: 6.3 ÷ 0.09", "70",
                "Shift both decimals 2 places right: 630 ÷ 9!", "630 ÷ 9 = 70.",
                listOf("Multiply both by 100: 6.3 → 630 and 0.09 → 9.", "Divide 630 ÷ 9 = 70.", "Quotient is 70."))
        ),
        guidedQuestion = numQ("u2_l4_gq", 2, "u2_l4", "6.NR.1.1", D,
            "Divide: 4.8 ÷ 0.16", "30",
            "Shift the decimal 2 places right in BOTH numbers (don't forget the zero on 4.8 → 480!).",
            "Compute 480 ÷ 16.",
            listOf("Multiply both numbers by 100: 4.8 → 480 and 0.16 → 16.", "Divide 480 ÷ 16 = 30.", "The quotient is 30.")),
        practiceQuestions = listOf(
            numQ("u2_l4_p1", 2, "u2_l4", "6.NR.1.1", D, "Nia paid with a $20 bill for a $4.75 notebook and $6.89 markers. How much change did she get?", "8.36",
                "Add 4.75 + 6.89 = 11.64.", "Subtract 20.00 − 11.64.",
                listOf("Total spent = 4.75 + 6.89 = 11.64.", "Subtract from 20.00: 20.00 − 11.64 = 8.36.", "Change is $8.36.")),
            numQ("u2_l4_p2", 2, "u2_l4", "6.NR.1.1", D, "Multiply: 0.45 × 0.8", "0.36",
                "45 × 8 = 360.", "3 total decimal places → 0.360 = 0.36!",
                listOf("45 × 8 = 360.", "Count 2 + 1 = 3 decimal places.", "0.360 = 0.36.")),
            numQ("u2_l4_p3", 2, "u2_l4", "6.NR.1.1", D, "Divide: 9.6 ÷ 0.15", "64",
                "Shift 2 places right: 960 ÷ 15.", "15 × 60 = 900 and 15 × 4 = 60!",
                listOf("Shift 2 places: 960 ÷ 15.", "900 ÷ 15 = 60 and 60 ÷ 15 = 4.", "60 + 4 = 64.")),
            mcq("u2_l4_p4", 2, "u2_l4", "6.NR.1.1", D, "Georgia peaches cost $2.40 per pound. How much do 2.5 pounds cost?",
                "$6.00", listOf("$4.90", "$5.40", "$60.00"),
                "Multiply 2.40 × 2.5.", "24 × 25 = 600 → $6.00!",
                listOf("Multiply 2.4 × 2.5.", "24 × 25 = 600 with 2 decimal places → 6.00.", "Total cost is $6.00.")),
            numQ("u2_l4_p5", 2, "u2_l4", "6.NR.1.1", D, "A 13.65-mile trail run took 3.5 hours. What was the runner's average speed in miles per hour?", "3.9",
                "Shift 1 place right: 136.5 ÷ 35.", "35 × 3 = 105, leaving 31.5; 35 × 0.9 = 31.5!",
                listOf("13.65 ÷ 3.5 = 136.5 ÷ 35.", "136 ÷ 35 = 3 R 31.", "31.5 ÷ 35 = 0.9 → 3.9 mph."))
        )
    )

    val unit = UnitSpec(
        id = 2,
        title = "Fractions & Decimals Mastery",
        subtitle = "Multiplying & dividing fractions, mixed numbers & decimals",
        standardCodes = "6.NR.1, 6.NR.2",
        domain = D,
        accentHex = 0xFF10B981,
        visualType = VisualToolType.FRACTION_BAR,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u2_to_1", 2, "u2_l1", "6.NR.1.2", D, "Multiply: (1 3/5) × (2 1/2)", "4",
                "8/5 × 5/2.", "40 ÷ 10 = 4.",
                listOf("1 3/5 = 8/5 and 2 1/2 = 5/2.", "(8/5) × (5/2) = 40/10.", "40 ÷ 10 = 4.")),
            numQ("u2_to_2", 2, "u2_l2", "6.NR.1.2", D, "Divide: (9/10) ÷ (3/5)", "1.5",
                "(9/10) × (5/3) = 45/30.", "Simplify to 3/2 or 1.5.",
                listOf("(9/10) × (5/3) = 45/30.", "Divide top and bottom by 15.", "3/2 = 1.5.")),
            numQ("u2_to_3", 2, "u2_l3", "6.NR.1.2", D, "How many 3/4-ft boards can be cut from a 5 1/4-ft plank?", "7",
                "5 1/4 = 21/4.", "(21/4) ÷ (3/4) = 21 ÷ 3.",
                listOf("5 1/4 = 21/4.", "(21/4) × (4/3) = 21/3.", "21 ÷ 3 = 7 boards.")),
            numQ("u2_to_4", 2, "u2_l4", "6.NR.1.1", D, "Multiply: 3.25 × 1.2", "3.9",
                "325 × 12 = 3,900.", "3 decimal places → 3.900 = 3.9.",
                listOf("325 × 12 = 3,900.", "Count 2 + 1 = 3 decimal places.", "3.900 = 3.9.")),
            numQ("u2_to_5", 2, "u2_l4", "6.NR.1.1", D, "Divide: 8.4 ÷ 0.24", "35",
                "Shift 2 places: 840 ÷ 24.", "24 × 30 = 720, plus 24 × 5 = 120!",
                listOf("8.4 ÷ 0.24 = 840 ÷ 24.", "720 ÷ 24 = 30 and 120 ÷ 24 = 5.", "Quotient is 35."))
        ),
        miniTestQuestions = listOf(
            numQ("u2_mt_1", 2, "u2_l1", "6.NR.1.2", D, "Multiply: (4/9) × (3/8)", "1/6",
                "12/72.", "Divide by 12 → 1/6.",
                listOf("(4 × 3) / (9 × 8) = 12/72.", "Divide top and bottom by 12.", "Result: 1/6.")),
            numQ("u2_mt_2", 2, "u2_l2", "6.NR.1.2", D, "How many 2/5-mile laps make a 6-mile run?", "15",
                "6 × (5/2).", "30 ÷ 2 = 15.",
                listOf("6 ÷ (2/5) = 6 × (5/2).", "30 / 2 = 15.", "15 laps.")),
            numQ("u2_mt_3", 2, "u2_l3", "6.NR.1.2", D, "Evaluate: (3 1/3) ÷ (5/6)", "4",
                "3 1/3 = 10/3.", "(10/3) × (6/5) = 60/15.",
                listOf("3 1/3 = 10/3.", "(10/3) × (6/5) = 60/15.", "60 ÷ 15 = 4.")),
            numQ("u2_mt_4", 2, "u2_l4", "6.NR.1.1", D, "Subtract: 25 − 8.63", "16.37",
                "Write 25 as 25.00.", "25.00 − 8.63 = 16.37.",
                listOf("Annex zeros: 25.00 − 8.63.", "Regroup across tenths and hundredths.", "Result: 16.37.")),
            numQ("u2_mt_5", 2, "u2_l4", "6.NR.1.1", D, "Multiply: 0.35 × 0.4", "0.14",
                "35 × 4 = 140.", "3 decimal places → 0.140 = 0.14.",
                listOf("35 × 4 = 140.", "Count 2 + 1 = 3 decimal places.", "0.140 = 0.14.")),
            numQ("u2_mt_6", 2, "u2_l4", "6.NR.1.1", D, "A 5.4-liter pitcher fills cups holding 0.18 liter each. How many cups are filled?", "30",
                "540 ÷ 18.", "18 × 30 = 540.",
                listOf("Shift 2 places: 540 ÷ 18.", "54 ÷ 18 = 3, so 540 ÷ 18 = 30.", "30 cups.")),
            mcq("u2_mt_7", 2, "u2_l2", "6.NR.1.2", D, "Which expression equals (7/9) ÷ (2/3)?",
                "(7/9) × (3/2)", listOf("(9/7) × (2/3)", "(7/9) × (2/3)", "(9/7) × (3/2)"),
                "Keep 7/9, flip 2/3.", "Reciprocal of 2/3 is 3/2.",
                listOf("Keep first fraction 7/9.", "Multiply by reciprocal of 2/3, which is 3/2.", "(7/9) × (3/2).")),
            numQ("u2_mt_8", 2, "u2_l3", "6.NR.1.2", D, "Trail mix uses 3/8 cup of walnuts per batch. How many batches can be made from 4 1/2 cups of walnuts?", "12",
                "4 1/2 = 9/2.", "(9/2) × (8/3) = 72/6.",
                listOf("Convert 4 1/2 = 9/2.", "(9/2) ÷ (3/8) = (9/2) × (8/3) = 72/6.", "72 ÷ 6 = 12 batches."))
        )
    )
}
