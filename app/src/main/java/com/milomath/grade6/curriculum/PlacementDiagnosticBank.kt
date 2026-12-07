package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.MathQuestion

/**
 * 20-Question Starting Placement Diagnostic Bank:
 * Exactly 2 diagnostic items per core Cobb County 6th Grade unit (Units 1..10),
 * testing foundational understanding (Q1) and full grade-level application (Q2).
 */
internal object PlacementDiagnosticBank {
    private val NR = Domain.NUMERICAL_REASONING
    private val PAR = Domain.PATTERNING_ALGEBRAIC
    private val GSR = Domain.GEOMETRIC_SPATIAL

    val rawQuestions: List<MathQuestion> = listOf(
        // Unit 1: Whole Numbers, Prime Factors, GCF & LCM
        numQ("place_u1_q1", 1, "u1_l3", "6.NR.1.3", NR,
            "What is the Greatest Common Factor (GCF) of 36 and 54?", "18",
            "Find the largest number that divides both 36 and 54 evenly.", "36 = 18 × 2 and 54 = 18 × 3.",
            listOf("List factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36.", "54 ÷ 18 = 3 evenly.", "GCF(36, 54) = 18.")),
        mcq("place_u1_q2", 1, "u1_l4", "6.NR.1.3", NR,
            "Buses arrive every 8 minutes and 12 minutes. After arriving together, in how many minutes do they next arrive together, and what is 24 + 40 factored by GCF?",
            "24 minutes; 8(3 + 5)", listOf("96 minutes; 8(3 + 5)", "24 minutes; 4(6 + 10)", "4 minutes; 8(3 + 40)"),
            "LCM(8, 12) = 24, and GCF(24, 40) = 8!", "24 + 40 = 8(3 + 5).",
            listOf("LCM(8, 12) = 24 minutes.", "GCF(24, 40) = 8.", "24 + 40 = 8(3 + 5).")),

        // Unit 2: Fractions & Decimals Mastery
        numQ("place_u2_q1", 2, "u2_l2", "6.NR.1.2", NR,
            "How many 3/8-cup scoops fit inside 3 cups of flour?", "8",
            "Compute 3 ÷ (3/8).", "3 × (8/3) = 8.",
            listOf("Divide 3 ÷ (3/8).", "Multiply by reciprocal: 3 × (8/3).", "24 ÷ 3 = 8 scoops.")),
        numQ("place_u2_q2", 2, "u2_l4", "6.NR.1.1", NR,
            "Divide: 7.5 ÷ 0.25", "30",
            "Shift both decimals 2 places right: 750 ÷ 25.", "75 ÷ 25 = 3 → 30.",
            listOf("Shift 2 places: 750 ÷ 25.", "75 ÷ 25 = 3.", "750 ÷ 25 = 30.")),

        // Unit 3: Ratios & Equivalent Ratios
        mcq("place_u3_q1", 3, "u3_l1", "6.NR.4.1", NR,
            "A club has 10 sixth graders and 15 seventh graders. What is the simplified ratio of sixth graders to TOTAL club members?",
            "2:5", listOf("2:3", "3:5", "10:15"),
            "Total members = 10 + 15 = 25.", "Simplify 10:25 by dividing by 5!",
            listOf("Total members = 25.", "Ratio = 10:25.", "Divide by 5 → 2:5.")),
        numQ("place_u3_q2", 3, "u3_l4", "6.NR.4.3", NR,
            "Blue and gold beads are mixed in a 3:5 ratio. If a jar holds 64 beads TOTAL, how many gold beads are in the jar?", "40",
            "3 + 5 = 8 tape boxes = 64.", "64 ÷ 8 = 8 per box; 5 × 8 = 40.",
            listOf("Total boxes = 8.", "1 box = 64 ÷ 8 = 8 beads.", "Gold beads = 5 × 8 = 40.")),

        // Unit 4: Unit Rates, Percentages & Conversions
        numQ("place_u4_q1", 4, "u4_l1", "6.NR.4.4", NR,
            "A runner covers 27 miles in 4.5 hours. What is the runner's unit rate in miles per hour?", "6",
            "Divide 27 ÷ 4.5 (270 ÷ 45).", "45 × 6 = 270.",
            listOf("Speed = 27 ÷ 4.5.", "270 ÷ 45 = 6.", "6 miles per hour.")),
        numQ("place_u4_q2", 4, "u4_l3", "6.NR.4.6", NR,
            "18 questions right is 75% of a quiz. How many total questions are on the quiz?", "24",
            "18 ÷ 0.75 (or 3/4 of quiz = 18 → 1/4 = 6).", "6 × 4 = 24.",
            listOf("75% = 3/4 = 18.", "1/4 = 6.", "Whole quiz = 24 questions.")),

        // Unit 5: Exponents, PEMDAS & Algebraic Expressions
        numQ("place_u5_q1", 5, "u5_l2", "6.PAR.6.1", PAR,
            "Evaluate: 20 − 2³ × 2 + 5", "9",
            "2³ = 8; 8 × 2 = 16.", "20 − 16 + 5 = 9.",
            listOf("Exponent: 2³ = 8.", "Multiply: 8 × 2 = 16.", "Left to right: 20 − 16 + 5 = 9.")),
        mcq("place_u5_q2", 5, "u5_l4", "6.PAR.6.4", PAR,
            "Simplify: 3(2x + 4) + 5x",
            "11x + 12", listOf("11x + 4", "6x + 17", "23x"),
            "Distribute 3 → 6x + 12.", "Combine 6x + 5x = 11x.",
            listOf("Distribute: 6x + 12.", "Add 5x.", "11x + 12.")),

        // Unit 6: Equations, Inequalities & Two-Variable Tables
        numQ("place_u6_q1", 6, "u6_l2", "6.PAR.7.2", PAR,
            "Solve for x: (3/5)x = 24", "40",
            "Multiply both sides by 5/3.", "24 × 5 ÷ 3 = 40.",
            listOf("Multiply by reciprocal 5/3.", "24 ÷ 3 = 8; 8 × 5 = 40.", "x = 40.")),
        mcq("place_u6_q2", 6, "u6_l3", "6.PAR.7.4", PAR,
            "A box holds AT MOST 30 pounds w, and a table shows (x=2, y=10), (x=5, y=25). Which pair matches both?",
            "w ≤ 30 and y = 5x", listOf("w < 30 and y = x + 8", "w ≥ 30 and y = 5x", "w ≤ 30 and y = x + 8"),
            "'At most 30' is w ≤ 30.", "(2,10) and (5,25) multiply by 5 → y = 5x!",
            listOf("'At most 30' → w ≤ 30.", "10÷2 = 5 and 25÷5 = 5 → y = 5x.", "w ≤ 30 and y = 5x.")),

        // Unit 7: Area, 3D Nets, Surface Area & Volume
        numQ("place_u7_q1", 7, "u7_l2", "6.GSR.5.1", GSR,
            "Find the area of a trapezoid with parallel bases 7 cm and 13 cm and perpendicular height 6 cm.", "60",
            "1/2 × (7 + 13) × 6.", "10 × 6 = 60.",
            listOf("7 + 13 = 20.", "1/2 × 20 × 6 = 60.", "60 sq cm.")),
        numQ("place_u7_q2", 7, "u7_l4", "6.GSR.5.3", GSR,
            "Find the volume of a rectangular prism measuring 4 ft by 2.5 ft by 3.5 ft.", "35",
            "4 × 2.5 = 10.", "10 × 3.5 = 35.",
            listOf("4 × 2.5 = 10.", "10 × 3.5 = 35.", "35 cubic feet.")),

        // Unit 8: Integers, Rational Numbers & Absolute Value
        mcq("place_u8_q1", 8, "u8_l3", "6.NR.3.4", NR,
            "Which comparison of rational numbers is TRUE?",
            "−1.4 > −1.9", listOf("−1.9 > −1.4", "−3 > 0", "−0.5 < −2.5"),
            "Closer to 0 on the negative side is further right (greater)!", "−1.4 > −1.9.",
            listOf("−1.4 sits right of −1.9.", "Right is greater.", "−1.4 > −1.9.")),
        numQ("place_u8_q2", 8, "u8_l4", "6.NR.3.6", NR,
            "Evaluate |−18| + |−7|.", "25",
            "18 + 7.", "25.",
            listOf("|−18| = 18.", "|−7| = 7.", "18 + 7 = 25.")),

        // Unit 9: The 4-Quadrant Coordinate Plane
        mcq("place_u9_q1", 9, "u9_l2", "6.PAR.8.2", PAR,
            "What are the coordinates of (−5, 3) after reflecting across the x-axis?",
            "(−5, −3)", listOf("(5, 3)", "(5, −3)", "(3, −5)"),
            "Keep x = −5, flip y = 3 to −3.", "(−5, −3).",
            listOf("Across x-axis keeps x.", "Flip y from 3 to −3.", "(−5, −3).")),
        numQ("place_u9_q2", 9, "u9_l3", "6.PAR.8.3", PAR,
            "Find the distance in units between (−6, 4) and (5, 4).", "11",
            "|−6| + |5|.", "11.",
            listOf("Opposite sides of y-axis.", "6 + 5 = 11.", "11 units.")),

        // Unit 10: Statistics, Data Displays & Variability
        numQ("place_u10_q1", 10, "u10_l2", "6.NR.2.3", NR,
            "Find the median of: 14, 22, 9, 18, 25, 16.", "17",
            "Sort: 9, 14, 16, 18, 22, 25.", "(16 + 18) ÷ 2 = 17.",
            listOf("Sorted: 9, 14, 16, 18, 22, 25.", "Average 16 and 18.", "17.")),
        numQ("place_u10_q2", 10, "u10_l4", "6.NR.2.3", NR,
            "Find the Mean Absolute Deviation (MAD) of: 4, 6, 8, 10.", "2",
            "Mean = 7; distances from 7 are 3, 1, 1, 3.", "8 ÷ 4 = 2.",
            listOf("Mean = 7.", "Distances: 3 + 1 + 1 + 3 = 8.", "8 ÷ 4 = 2."))
    )
}
