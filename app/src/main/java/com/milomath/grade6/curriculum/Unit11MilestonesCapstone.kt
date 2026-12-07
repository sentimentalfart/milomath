package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit11MilestonesCapstone {
    private val NR = Domain.NUMERICAL_REASONING
    private val PAR = Domain.PATTERNING_ALGEBRAIC
    private val GSR = Domain.GEOMETRIC_SPATIAL

    private val lesson1 = LessonSpec(
        id = "u11_l1",
        unitId = 11,
        orderIndex = 1,
        title = "GMAS Synthesis: Ratios, Rates, Decimals & Algebra",
        subtitle = "Combine 6th-grade numerical fluency with equations & 2-point items",
        standardCode = "GMAS.NR.PAR",
        estimatedMinutes = 12,
        teachSteps = listOf(
            TeachStep(
                headline = "Break Multi-Step Milestones Problems into Step 1 → Step 2",
                body = "East Cobb Distinguished items connect two familiar skills—like finding a percent discount (Unit 4) and adding sales tax, or dividing mixed numbers (Unit 2) and multiplying by unit price!",
                highlightFormula = "Step 1: Intermediate Value  →  Step 2: Final Goal",
                visualType = VisualToolType.BALANCE_SCALE,
                visualConfig = mapOf("leftA" to "3", "rightB" to "120", "equation" to "3s = 120")
            ),
            TeachStep(
                headline = "2-Point Part A / Part B Strategy",
                body = "Part A usually builds the equation or finds the first quantity, and Part B solves or extends it. Always verify that your Part B answer works inside Part A!",
                highlightFormula = "Part A: Model  →  Part B: Solve & Sanity-Check!",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "5", "partB" to "3", "multiplier" to "6")
            )
        ),
        pretestQuestions = listOf(
            numQ("u11_l1_pre1", 11, "u4_l3", "6.NR.4", NR, "A $60 hoodie is 25% off, plus $3 tax added after the discount. What is the final price?", "48",
                "25% off $60 = $45 sale price.", "$45 + $3 = $48.",
                listOf("Discount = $15 → Sale = $45.", "Add $3 tax.", "$48.")),
            numQ("u11_l1_pre2", 11, "u5_l4", "6.PAR.6", PAR, "Evaluate 3(2x + 4) when x = 5.", "42",
                "2(5) + 4 = 14.", "3 × 14 = 42.",
                listOf("Inside: 10 + 4 = 14.", "Multiply by 3.", "42.")),
            numQ("u11_l1_pre3", 11, "u1_l4", "6.NR.1", NR, "Bells ring every 6 min and 15 min. After ringing together at 9:00 AM, how many minutes until they ring together next?", "30",
                "LCM(6, 15).", "30 minutes.",
                listOf("Multiples of 15: 15, 30.", "30 ÷ 6 = 5.", "30 minutes."))
        ),
        guidedQuestion = multiQ(
            id = "u11_l1_gq", unitId = 11, lessonId = "u6_l2", std = "6.PAR.7", domain = PAR,
            promptA = "Part A: East Cobb's robotics club needs $180. After setting aside $60 already saved, they sell stickers at $3 each to raise the remaining $120. Which equation finds s?",
            correctA = "3s = 120", wrongsA = listOf("s + 3 = 120", "120s = 3", "s / 3 = 120"),
            promptB = "Part B: How many stickers s must they sell?",
            correctB = "40 stickers", wrongsB = listOf("360 stickers", "117 stickers", "60 stickers"),
            hint1 = "Part A: $3 times s stickers = $120.",
            hint2 = "Part B: Divide 120 ÷ 3!",
            steps = listOf("Remaining goal = $180 − $60 = $120.", "Part A: 3s = 120.", "Part B: s = 120 ÷ 3 = 40 stickers."),
            visualType = VisualToolType.BALANCE_SCALE,
            visualConfig = mapOf("leftA" to "3", "rightB" to "120", "equation" to "3s = 120")
        ),
        practiceQuestions = listOf(
            multiQ("u11_l1_p1", 11, "u4_l3", "6.NR.4", NR,
                "Part A: A $50 pair of shoes is 20% off. How much is the discount?", "$10", listOf("$20", "$30", "$40"),
                "Part B: Including $2.40 tax added AFTER the discount, what is the final total?", "$42.40", listOf("$52.40", "$32.40", "$12.40"),
                "20% of $50 = $10.", "$40 + $2.40 = $42.40.",
                listOf("Part A: 0.20 × $50 = $10.", "Sale price = $40.", "Part B: $40 + $2.40 = $42.40.")),
            numQ("u11_l1_p2", 11, "u2_l3", "6.NR.1", NR,
                "Maya has 6 3/4 cups of oats, uses 3/4 cup per granola batch, and sells each batch for $4.50. How much does she earn selling all batches?", "40.5",
                "27/4 ÷ 3/4 = 9 batches.", "9 × $4.50 = $40.50.",
                listOf("Batches = (27/4) ÷ (3/4) = 9.", "Multiply 9 × $4.50.", "$40.50.")),
            multiQ("u11_l1_p3", 11, "u5_l4", "6.PAR.6", PAR,
                "Part A: Simplify 3(2x + 5) + 4(x − 2).", "10x + 7", listOf("10x + 17", "6x + 3", "7x + 7"),
                "Part B: Evaluate when x = 3.", "37", listOf("47", "21", "28"),
                "6x + 15 + 4x − 8 = 10x + 7.", "10(3) + 7 = 37.",
                listOf("Part A: 6x + 15 + 4x − 8 = 10x + 7.", "Substitute x = 3.", "Part B: 30 + 7 = 37.")),
            numQ("u11_l1_p4", 11, "u4_l1", "6.NR.4", NR,
                "Car A goes 195 mi in 3 hr; Car B goes 248 mi in 4 hr. Over 6 hours, how many MORE miles does Car A travel?", "18",
                "65 mph vs. 62 mph → 3 mph faster.", "3 × 6 = 18 miles.",
                listOf("Car A = 65 mph; Car B = 62 mph.", "Difference = 3 mph.", "3 × 6 = 18 miles.")),
            numQ("u11_l1_p5", 11, "u1_l4", "6.NR.1", NR,
                "Lights flash every 6 s and 15 s. How many times do they flash TOGETHER from t = 1 s to t = 120 s?", "4",
                "LCM(6, 15) = 30 s.", "120 ÷ 30 = 4.",
                listOf("LCM(6, 15) = 30 s.", "Together at 30, 60, 90, 120 s.", "4 times."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u11_l2",
        unitId = 11,
        orderIndex = 2,
        title = "GMAS Synthesis: Geometry, Data & Coordinate Plane",
        subtitle = "Crush spatial, statistical, and 4-quadrant multi-step EOG problems",
        standardCode = "GMAS.GSR.NR",
        estimatedMinutes = 12,
        teachSteps = listOf(
            TeachStep(
                headline = "Grid Polygons → Dimensions → Area → Cost",
                body = "Use absolute value on coordinates to find width & height, multiply for Area, and apply unit cost or material coverage!",
                highlightFormula = "Coordinates → Δx, Δy → Area → Total Cost",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "5", "targetY" to "4")
            ),
            TeachStep(
                headline = "Data Center + Spread & 3D Open-Top Check",
                body = "Compare BOTH center (mean/median) and spread (MAD/IQR)! On 3D boxes, check if it's open-top (5 faces) vs. closed (6 faces), or packing 1/2-unit cubes (×8 per cubic unit)!",
                highlightFormula = "1/2-unit cubes = 8 × Volume  |  Smaller MAD = More Consistent",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "4", "width" to "3", "height" to "2")
            )
        ),
        pretestQuestions = listOf(
            numQ("u11_l2_pre1", 11, "u9_l3", "6.PAR.8", PAR, "Find the area of the rectangle with corners (−2, 3), (4, 3), (4, −2), and (−2, −2).", "30",
                "Width = 6, Height = 5.", "30.",
                listOf("Width = 2 + 4 = 6.", "Height = 3 + 2 = 5.", "Area = 30.")),
            numQ("u11_l2_pre2", 11, "u7_l4", "6.GSR.5", GSR, "How many 1/2-ft cubes fit in a chest of volume 10 cubic feet?", "80",
                "8 per cubic foot × 10!", "80.",
                listOf("8 cubes of edge 1/2 ft per 1 ft³.", "10 × 8 = 80.", "80 cubes.")),
            numQ("u11_l2_pre3", 11, "u8_l4", "6.NR.3", NR, "Find the vertical distance from +25 m down to −15 m.", "40",
                "25 + 15.", "40.",
                listOf("25 m to 0.", "15 m below 0.", "40 m."))
        ),
        guidedQuestion = multiQ(
            id = "u11_l2_gq", unitId = 11, lessonId = "u9_l3", std = "6.PAR.8", domain = PAR,
            promptA = "Part A: A mural has corners (−3, 4), (5, 4), (5, −2), and (−3, −2) (1 unit = 1 ft). What is its AREA?",
            correctA = "48 sq ft", wrongsA = listOf("28 sq ft", "14 sq ft", "16 sq ft"),
            promptB = "Part B: Primer costs $0.50 per sq ft. How much does it cost to prime the mural?",
            correctB = "$24.00", wrongsB = listOf("$14.00", "$48.50", "$96.00"),
            hint1 = "Width = 8 ft, Height = 6 ft → 8 × 6.",
            hint2 = "48 × $0.50 = $24.00.",
            steps = listOf("Width = 3 + 5 = 8 ft; Height = 4 + 2 = 6 ft.", "Part A: Area = 48 sq ft.", "Part B: 48 × $0.50 = $24.00."),
            visualType = VisualToolType.COORDINATE_PLANE,
            visualConfig = mapOf("targetX" to "5", "targetY" to "4")
        ),
        practiceQuestions = listOf(
            multiQ("u11_l2_p1", 11, "u7_l4", "6.GSR.5", GSR,
                "Part A: Find the volume of a 4 ft × 2.5 ft × 2 ft wooden chest.", "20 cubic feet", listOf("46 cubic feet", "8.5 cubic feet", "16 cubic feet"),
                "Part B: How many 1/2-ft cube boxes fit completely inside?", "160 boxes", listOf("40 boxes", "80 boxes", "10 boxes"),
                "4 × 2.5 × 2 = 20.", "20 × 8 = 160.",
                listOf("Part A: V = 20 ft³.", "8 cubes per ft³.", "Part B: 20 × 8 = 160 boxes.")),
            multiQ("u11_l2_p2", 11, "u10_l4", "6.NR.2", NR,
                "Part A: Class 1 scores are {70, 80, 80, 80, 90}. Find Mean and MAD.", "Mean = 80, MAD = 4", listOf("Mean = 80, MAD = 20", "Mean = 82, MAD = 4", "Mean = 80, MAD = 0"),
                "Part B: Class 2 has Mean = 80, MAD = 11. Which is supported?",
                "Both classes have the same average, but Class 1 scores are much more consistent",
                listOf("Class 2 scored higher", "Class 2 is more consistent", "Class 1 range > 50"),
                "Distances from 80: 10,0,0,0,10 → 20÷5 = 4.", "Smaller MAD = more consistent.",
                listOf("Part A: Mean = 80, MAD = 4.", "4 < 11.", "Part B: Class 1 is more consistent.")),
            numQ("u11_l2_p3", 11, "u7_l3", "6.GSR.5", GSR,
                "An OPEN-TOP glass tank (no lid!) is 30 in × 10 in × 15 in tall. Find glass area for 1 bottom + 4 walls.", "1500",
                "300 + 2(450) + 2(150).", "1,500.",
                listOf("Bottom = 300 sq in.", "Front/Back = 900; Sides = 300.", "Total = 1,500 sq in.")),
            numQ("u11_l2_p4", 11, "u7_l2", "6.GSR.5", GSR,
                "A trapezoid lawn has parallel bases 20 yd and 32 yd and height 15 yd. Fertilizer covers 65 sq yd per bag. How many bags are needed?", "6",
                "Area = 1/2 × 52 × 15 = 390 sq yd.", "390 ÷ 65 = 6.",
                listOf("Area = 26 × 15 = 390 sq yd.", "Divide 390 ÷ 65.", "6 bags.")),
            multiQ("u11_l2_p5", 11, "u9_l2", "6.PAR.8", PAR,
                "Part A: Reflect P(−4, 3) across the y-axis to Q.", "(4, 3)", listOf("(−4, −3)", "(4, −3)", "(3, −4)"),
                "Part B: What is the distance between P(−4, 3) and Q(4, 3)?", "8 units", listOf("4 units", "6 units", "0 units"),
                "Keep y = 3, flip x → (4, 3).", "|−4| + |4| = 8.",
                listOf("Part A: Q = (4, 3).", "Add |−4| + |4|.", "Part B: 8 units."))
        )
    )

    val unit = UnitSpec(
        id = 11,
        title = "Georgia Milestones Final Mastery Capstone",
        subtitle = "Full EOG multi-step synthesis & 2-point Part A / Part B readiness",
        standardCodes = "GMAS",
        domain = NR,
        accentHex = 0xFFEAB308,
        visualType = VisualToolType.BALANCE_SCALE,
        lessons = listOf(lesson1, lesson2),
        testOutQuestions = listOf(
            multiQ("u11_to_1", 11, "u4_l3", "GMAS.NR", NR,
                "Part A: An $80 jacket is 25% off. What is the sale price?", "$60", listOf("$20", "$55", "$64"),
                "Part B: With 5% tax added to $60, what is the final total?", "$63", listOf("$65", "$66", "$84"),
                "$80 − $20 = $60.", "5% of $60 = $3 → $63.",
                listOf("Part A: $60.", "Tax = $3.", "Part B: $63.")),
            numQ("u11_to_2", 11, "u5_l2", "GMAS.PAR", PAR, "Evaluate: 4(3² − 2) + 6 ÷ 0.5", "40",
                "4(7) + 12.", "40.",
                listOf("3² − 2 = 7.", "28 + 12 = 40.", "40.")),
            numQ("u11_to_3", 11, "u7_l2", "GMAS.GSR", GSR, "Composite banner: 12 in × 6 in rectangle + triangle of base 6 in and height 8 in. Find total area.", "96",
                "72 + 24.", "96.",
                listOf("Rect = 72.", "Tri = 24.", "96 sq in.")),
            multiQ("u11_to_4", 11, "u3_l4", "GMAS.NR", NR,
                "Part A: Nuts to fruit is 5:3 in a 48-cup tub. How many cups are fruit?", "18 cups", listOf("30 cups", "16 cups", "24 cups"),
                "Part B: Packing the 48 cups into 3/4-cup pouches fills how many pouches?", "64 pouches", listOf("36 pouches", "24 pouches", "96 pouches"),
                "48 ÷ 8 = 6; 3 × 6 = 18.", "48 ÷ (3/4) = 64.",
                listOf("Part A: 18 cups.", "48 × 4/3 = 64.", "Part B: 64 pouches.")),
            multiQ("u11_to_5", 11, "u6_l2", "GMAS.PAR", PAR,
                "Part A: 12 months of gym dues m equal $216. Which equation finds m?", "12m = 216", listOf("m + 12 = 216", "m / 12 = 216", "216m = 12"),
                "Part B: Adding a $25 sign-up fee to the $216 dues gives what 1-year total?", "$241", listOf("$18", "$43", "$228"),
                "12m = 216.", "$216 + $25 = $241.",
                listOf("Part A: 12m = 216.", "Add $25 sign-up.", "Part B: $241."))
        ),
        miniTestQuestions = listOf(
            numQ("u11_mt_1", 11, "u7_l4", "GMAS.GSR", GSR, "Find the volume of a 5 in × 4 in × 3.5 in prism.", "70",
                "20 × 3.5.", "70.",
                listOf("5 × 4 = 20.", "20 × 3.5 = 70.", "70 cu in.")),
            numQ("u11_mt_2", 11, "u4_l3", "GMAS.NR", NR, "36 sixth graders bought yearbooks, which is 45% of the grade. How many 6th graders are there?", "80",
                "36 ÷ 0.45.", "80.",
                listOf("3,600 ÷ 45.", "80.", "80 students.")),
            mcq("u11_mt_3", 11, "u5_l4", "GMAS.PAR", PAR, "Simplify: 5(2k + 3) − 4k",
                "6k + 15", listOf("6k + 3", "14k + 15", "21k"),
                "10k + 15 − 4k.", "6k + 15.",
                listOf("10k + 15.", "Subtract 4k.", "6k + 15.")),
            numQ("u11_mt_4", 11, "u6_l2", "GMAS.PAR", PAR, "Solve (5/6)x = 35.", "42",
                "35 × 6 ÷ 5.", "42.",
                listOf("Multiply by 6/5.", "7 × 6 = 42.", "x = 42.")),
            numQ("u11_mt_5", 11, "u8_l4", "GMAS.NR", NR, "Evaluate |−22| + |14| − |−9|.", "27",
                "22 + 14 − 9.", "27.",
                listOf("22 + 14 = 36.", "36 − 9 = 27.", "27.")),
            numQ("u11_mt_6", 11, "u9_l3", "GMAS.PAR", PAR, "Find the distance between (−7.5, 4) and (4.5, 4).", "12",
                "7.5 + 4.5.", "12.",
                listOf("Opposite sides of y-axis.", "7.5 + 4.5 = 12.", "12 units.")),
            numQ("u11_mt_7", 11, "u10_l4", "GMAS.NR", NR, "Find the MAD of: 6, 8, 10, 12.", "2",
                "Mean = 9; distances = 3, 1, 1, 3.", "2.",
                listOf("Mean = 9.", "Sum = 8.", "8 ÷ 4 = 2.")),
            numQ("u11_mt_8", 11, "u2_l4", "GMAS.NR", NR, "Divide: 12.6 ÷ 0.35", "36",
                "1,260 ÷ 35.", "36.",
                listOf("Shift 2 places: 1,260 ÷ 35.", "35 × 36 = 1,260.", "36."))
        )
    )
}
