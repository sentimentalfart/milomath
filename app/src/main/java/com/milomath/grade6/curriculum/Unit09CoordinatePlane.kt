package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit09CoordinatePlane {
    private val D = Domain.PATTERNING_ALGEBRAIC

    private val lesson1 = LessonSpec(
        id = "u9_l1",
        unitId = 9,
        orderIndex = 1,
        title = "Plotting Rational Points in All 4 Quadrants",
        subtitle = "Move horizontally along x first, then vertically along y",
        standardCode = "6.PAR.8.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "(x, y): Left/Right FIRST, Then Up/Down!",
                body = "From the origin (0, 0), x moves right (+) or left (−), and y moves up (+) or down (−). Quadrants go counterclockwise like a giant 'C': QI (+,+), QII (−,+), QIII (−,−), QIV (+,−)!",
                highlightFormula = "QI (+,+)  |  QII (−,+)  |  QIII (−,−)  |  QIV (+,−)",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "-3", "targetY" to "4")
            ),
            TeachStep(
                headline = "Zero Coordinates Land Right ON an Axis!",
                body = "(−5, 0) moves 5 left and 0 vertically → ON the x-axis. (0, −6) moves 0 horizontally and 6 down → ON the y-axis!",
                highlightFormula = "(x, 0) → x-axis     |     (0, y) → y-axis",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "0", "targetY" to "-6")
            )
        ),
        pretestQuestions = listOf(
            mcq("u9_l1_pre1", 9, "u9_l1", "6.PAR.8.1", D, "In which quadrant is (−5, 8) located?",
                "Quadrant II", listOf("Quadrant I", "Quadrant III", "Quadrant IV"),
                "Left (−), then Up (+).", "Top-left is Quadrant II.",
                listOf("x = −5 goes left.", "y = +8 goes up.", "Top-left is Quadrant II.")),
            coordQ("u9_l1_pre2", 9, "u9_l1", "6.PAR.8.1",
                "Tap on the coordinate plane to plot (4, −3).", "4,-3",
                "Move 4 right, then 3 down.", "Quadrant IV at (4, −3).",
                listOf("Start at (0, 0).", "Move 4 right.", "Move 3 down to (4, −3).")),
            mcq("u9_l1_pre3", 9, "u9_l1", "6.PAR.8.1", D, "Where is (0, 7) located?",
                "On the y-axis", listOf("On the x-axis", "In Quadrant I", "In Quadrant II"),
                "x = 0 means no left/right movement!", "On the y-axis.",
                listOf("x = 0 stays on the vertical axis.", "Move 7 up.", "On the y-axis."))
        ),
        guidedQuestion = coordQ("u9_l1_gq", 9, "u9_l1", "6.PAR.8.1",
            "Tap on the coordinate plane to plot the ordered pair (−3, 4).", "-3,4",
            "Move 3 units LEFT along the x-axis first.",
            "Move 4 units UP into Quadrant II!",
            listOf("Start at (0, 0).", "Move 3 left for x = −3.", "Move 4 up for y = 4 → (−3, 4).")),
        practiceQuestions = listOf(
            coordQ("u9_l1_p1", 9, "u9_l1", "6.PAR.8.1",
                "Tap on the coordinate plane to plot (5, −2).", "5,-2",
                "5 right, 2 down.", "Quadrant IV.",
                listOf("Move 5 right.", "Move 2 down.", "Plotted (5, −2).")),
            mcq("u9_l1_p2", 9, "u9_l1", "6.PAR.8.1", D, "In which quadrant is (−4.5, −7.2)?",
                "Quadrant III", listOf("Quadrant I", "Quadrant II", "Quadrant IV"),
                "(−, −) moves left and down.", "Bottom-left is Quadrant III.",
                listOf("Negative x and negative y.", "Bottom-left region.", "Quadrant III.")),
            mcq("u9_l1_p3", 9, "u9_l1", "6.PAR.8.1", D, "Where is (0, −6) located?",
                "On the y-axis", listOf("On the x-axis", "In Quadrant III", "In Quadrant IV"),
                "x = 0 stays on the y-axis.", "On the y-axis.",
                listOf("x = 0.", "6 units straight down.", "On the y-axis.")),
            coordQ("u9_l1_p4", 9, "u9_l1", "6.PAR.8.1",
                "Tap on the coordinate plane to plot (−6, −4).", "-6,-4",
                "6 left, 4 down.", "Quadrant III.",
                listOf("Move 6 left.", "Move 4 down.", "Plotted (−6, −4).")),
            mcq("u9_l1_p5", 9, "u9_l1", "6.PAR.8.1", D, "Point P has positive x and negative y. Which quadrant is Point P in?",
                "Quadrant IV", listOf("Quadrant II", "Quadrant I", "Quadrant III"),
                "(+, −) goes right and down.", "Quadrant IV.",
                listOf("Positive x = right.", "Negative y = down.", "Quadrant IV."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u9_l2",
        unitId = 9,
        orderIndex = 2,
        title = "Reflections Across the x-Axis & y-Axis",
        subtitle = "Keep the named axis coordinate and flip the other sign!",
        standardCode = "6.PAR.8.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Across x-Axis: Keep x, Flip y!",
                body = "Folding over the horizontal x-axis jumps vertically: (3, 4) → (3, −4).",
                highlightFormula = "Across x-axis:  (x, y) → (x, −y)",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "3", "targetY" to "4", "reflect" to "x")
            ),
            TeachStep(
                headline = "Across y-Axis: Keep y, Flip x!",
                body = "Folding over the vertical y-axis jumps horizontally: (3, 4) → (−3, 4). Reflecting across BOTH axes flips both signs: (−x, −y)!",
                highlightFormula = "Across y-axis:  (x, y) → (−x, y)",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "3", "targetY" to "4", "reflect" to "y")
            )
        ),
        pretestQuestions = listOf(
            mcq("u9_l2_pre1", 9, "u9_l2", "6.PAR.8.2", D, "Reflect (5, −8) across the x-axis.",
                "(5, 8)", listOf("(−5, −8)", "(−5, 8)", "(8, −5)"),
                "Keep x = 5, flip y = −8 to +8.", "(5, 8).",
                listOf("Across x-axis keeps x.", "Flip y from −8 to 8.", "(5, 8).")),
            mcq("u9_l2_pre2", 9, "u9_l2", "6.PAR.8.2", D, "Reflect (−3, −7) across the y-axis.",
                "(3, −7)", listOf("(−3, 7)", "(3, 7)", "(−7, −3)"),
                "Keep y = −7, flip x = −3 to +3.", "(3, −7).",
                listOf("Across y-axis keeps y.", "Flip x from −3 to 3.", "(3, −7).")),
            mcq("u9_l2_pre3", 9, "u9_l2", "6.PAR.8.2", D, "Points (−4, 9) and (4, 9) are reflections across which axis?",
                "The y-axis", listOf("The x-axis", "Both axes", "Neither axis"),
                "y stayed 9 while x flipped sign!", "The y-axis.",
                listOf("y remained 9.", "x negated from −4 to 4.", "The y-axis."))
        ),
        guidedQuestion = coordQ("u9_l2_gq", 9, "u9_l2", "6.PAR.8.2",
            "Point A is at (3, 5). Tap where Point A lands after reflecting across the y-axis.", "-3,5",
            "Keep y = 5 and flip x = 3 to −3!",
            "Tap (−3, 5) in Quadrant II.",
            listOf("Across y-axis keeps y = 5.", "Flip x from 3 to −3.", "Reflected point is (−3, 5)."),
            mapOf("gridRange" to "10", "refX" to "3", "refY" to "5")),
        practiceQuestions = listOf(
            mcq("u9_l2_p1", 9, "u9_l2", "6.PAR.8.2", D, "Reflect (−4, 7) across the x-axis.",
                "(−4, −7)", listOf("(4, 7)", "(4, −7)", "(7, −4)"),
                "Keep x = −4, flip y = 7.", "(−4, −7).",
                listOf("Keep x = −4.", "Flip y = 7 to −7.", "(−4, −7).")),
            coordQ("u9_l2_p2", 9, "u9_l2", "6.PAR.8.2",
                "Point M is at (−2, −6). Tap the reflection of M across the y-axis.", "2,-6",
                "Keep y = −6, flip x = −2 to +2.", "Tap (2, −6).",
                listOf("Keep y = −6.", "Flip x = −2 to 2.", "(2, −6)."),
                mapOf("gridRange" to "10", "refX" to "-2", "refY" to "-6")),
            mcq("u9_l2_p3", 9, "u9_l2", "6.PAR.8.2", D, "Points (6, −3) and (6, 3) reflect across which axis?",
                "The x-axis", listOf("The y-axis", "Both axes", "Neither axis"),
                "x stayed 6, y flipped!", "The x-axis.",
                listOf("x stayed 6.", "y flipped −3 ↔ 3.", "The x-axis.")),
            numQ("u9_l2_p4", 9, "u9_l2", "6.PAR.8.2", D, "Point K(−5, 2.5) reflects across the x-axis AND THEN the y-axis. What is its new x-coordinate?", "5",
                "Both signs flip: (5, −2.5).", "5.",
                listOf("Across x: (−5, −2.5).", "Across y: (5, −2.5).", "New x = 5.")),
            mcq("u9_l2_p5", 9, "u9_l2", "6.PAR.8.2", D, "Reflecting a Quadrant II point across the x-axis lands in which quadrant?",
                "Quadrant III", listOf("Quadrant I", "Quadrant IV", "Quadrant II"),
                "(−, +) flips y to (−, −).", "Quadrant III.",
                listOf("QII is (−, +).", "Flip y → (−, −).", "Quadrant III."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u9_l3",
        unitId = 9,
        orderIndex = 3,
        title = "Distance Between Points, Perimeter & Polygons",
        subtitle = "Add absolute values across an axis; subtract on the same side!",
        standardCode = "6.PAR.8.3",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "Different Signs → ADD |a| + |b|; Same Signs → SUBTRACT!",
                body = "• (−4, 3) to (5, 3) crosses the y-axis: |−4| + |5| = 9 units.\n• (−3, −2) to (−3, −9) stays on the same side: |−9| − |−2| = 7 units!",
                highlightFormula = "Across Axis: |a| + |b|   |   Same Side: ||a| − |b||",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "-4", "targetY" to "3")
            ),
            TeachStep(
                headline = "Rectangles & Polygons on the Grid",
                body = "Pair matching x's and y's to find a missing 4th vertex, then compute Width = Δx and Height = Δy for Perimeter 2(w + h) and Area w · h!",
                highlightFormula = "P = 2(w + h)     |     A = w × h",
                visualType = VisualToolType.COORDINATE_PLANE,
                visualConfig = mapOf("targetX" to "5", "targetY" to "-2")
            )
        ),
        pretestQuestions = listOf(
            numQ("u9_l3_pre1", 9, "u9_l3", "6.PAR.8.3", D, "Find the distance between (−6.5, −3) and (2.5, −3).", "9",
                "Different signs on x: |−6.5| + |2.5|.", "6.5 + 2.5 = 9.",
                listOf("Opposite sides of y-axis.", "6.5 + 2.5 = 9.", "9 units.")),
            numQ("u9_l3_pre2", 9, "u9_l3", "6.PAR.8.3", D, "Find the distance between (−10, 4) and (−3, 4).", "7",
                "Same negative sign: |−10| − |−3|.", "10 − 3 = 7.",
                listOf("Same side of y-axis.", "10 − 3 = 7.", "7 units.")),
            numQ("u9_l3_pre3", 9, "u9_l3", "6.PAR.8.4", D, "Three corners of a rectangle are (2, 6), (8, 6), and (2, −1). What is the y-coordinate of (8, y)?", "-1",
                "Pair y-values {6, −1}!", "−1.",
                listOf("y = 6 used twice.", "4th corner needs y = −1.", "−1."))
        ),
        guidedQuestion = numQ("u9_l3_gq", 9, "u9_l3", "6.PAR.8.3", D,
            "Find the distance in units between (−4, 6) and (5, 6).", "9",
            "Both have y = 6; x = −4 and x = 5 sit on opposite sides of the y-axis.",
            "Add |−4| + |5| = 9!",
            listOf("Shared y = 6.", "Add |−4| + |5| = 4 + 5.", "9 units.")),
        practiceQuestions = listOf(
            numQ("u9_l3_p1", 9, "u9_l3", "6.PAR.8.3", D, "Find the vertical distance between (−3, −2) and (−3, −9).", "7",
                "Same negative sign: 9 − 2.", "7.",
                listOf("Both below x-axis.", "|−9| − |−2| = 7.", "7 units.")),
            coordQ("u9_l3_p2", 9, "u9_l3", "6.PAR.8.4",
                "Three vertices of a rectangle are (−3, 4), (5, 4), and (−3, −2). Tap the 4th vertex!", "5,-2",
                "Remaining x is 5, remaining y is −2.", "Tap (5, −2).",
                listOf("x-values {−3, 5}, y-values {4, −2}.", "Missing pair is (5, −2).", "Plotted (5, −2).")),
            numQ("u9_l3_p3", 9, "u9_l3", "6.PAR.8.4", D, "A rectangle has vertices (−2, 3), (4, 3), (4, −1), and (−2, −1). Find its PERIMETER.", "20",
                "Width = 6, Height = 4.", "2(6 + 4) = 20.",
                listOf("Width = 2 + 4 = 6.", "Height = 1 + 3 = 4.", "P = 2(10) = 20 units.")),
            numQ("u9_l3_p4", 9, "u9_l3", "6.PAR.8.4", D, "Marietta Library is at (−3, 2) and Bakery is at (−3, −5). How many grid blocks apart are they?", "7",
                "|2| + |−5|.", "7.",
                listOf("Opposite sides of x-axis.", "2 + 5 = 7.", "7 blocks.")),
            numQ("u9_l3_p5", 9, "u9_l3", "6.PAR.8.4", D, "A right triangle has vertices (1, 1), (7, 1), and (1, 9). Find its AREA.", "24",
                "Base = 6, Height = 8.", "1/2 × 6 × 8 = 24.",
                listOf("Base = 7 − 1 = 6.", "Height = 9 − 1 = 8.", "Area = 24 sq units."))
        )
    )

    val unit = UnitSpec(
        id = 9,
        title = "The 4-Quadrant Coordinate Plane",
        subtitle = "Plotting rational pairs, axis reflections & grid polygons",
        standardCodes = "6.PAR.8",
        domain = D,
        accentHex = 0xFF14B8A6,
        visualType = VisualToolType.COORDINATE_PLANE,
        lessons = listOf(lesson1, lesson2, lesson3),
        testOutQuestions = listOf(
            coordQ("u9_to_1", 9, "u9_l1", "6.PAR.8.1", "Tap to plot (−4, 2).", "-4,2",
                "4 left, 2 up.", "Quadrant II.",
                listOf("Move 4 left.", "Move 2 up.", "(−4, 2).")),
            mcq("u9_to_2", 9, "u9_l1", "6.PAR.8.1", D, "Where does (−7, 0) lie?",
                "On the x-axis", listOf("On the y-axis", "In Quadrant II", "In Quadrant III"),
                "y = 0.", "On the x-axis.",
                listOf("y = 0 means no vertical move.", "Sits on horizontal axis.", "On the x-axis.")),
            mcq("u9_to_3", 9, "u9_l2", "6.PAR.8.2", D, "Reflect (6, −2) across the y-axis.",
                "(−6, −2)", listOf("(6, 2)", "(−6, 2)", "(−2, 6)"),
                "Keep y = −2, flip x = 6.", "(−6, −2).",
                listOf("Keep y = −2.", "Flip x to −6.", "(−6, −2).")),
            numQ("u9_to_4", 9, "u9_l3", "6.PAR.8.3", D, "Find the distance between (4, −8) and (4, 5).", "13",
                "8 + 5.", "13.",
                listOf("Opposite sides of x-axis.", "|−8| + |5| = 13.", "13 units.")),
            numQ("u9_to_5", 9, "u9_l3", "6.PAR.8.4", D, "Find the AREA of the rectangle with vertices (−1, 5), (6, 5), (6, −2), and (−1, −2).", "49",
                "Width = 7, Height = 7.", "49.",
                listOf("Width = 1 + 6 = 7.", "Height = 2 + 5 = 7.", "Area = 49 sq units."))
        ),
        miniTestQuestions = listOf(
            mcq("u9_mt_1", 9, "u9_l1", "6.PAR.8.1", D, "In which quadrant is (−9, 3.5)?",
                "Quadrant II", listOf("Quadrant I", "Quadrant III", "Quadrant IV"),
                "(−, +).", "Quadrant II.",
                listOf("x < 0, y > 0.", "Top-left.", "Quadrant II.")),
            coordQ("u9_mt_2", 9, "u9_l1", "6.PAR.8.1", "Tap to plot (0, 5).", "0,5",
                "0 left/right, 5 up.", "y-axis.",
                listOf("Stay at x = 0.", "Move 5 up.", "(0, 5).")),
            mcq("u9_mt_3", 9, "u9_l2", "6.PAR.8.2", D, "Reflect (−8, −3) across the x-axis.",
                "(−8, 3)", listOf("(8, −3)", "(8, 3)", "(3, −8)"),
                "Keep x = −8, flip y.", "(−8, 3).",
                listOf("Keep x = −8.", "Flip y = −3 to 3.", "(−8, 3).")),
            numQ("u9_mt_4", 9, "u9_l3", "6.PAR.8.4", D, "A square has adjacent vertices (−2, 1) and (3, 1). Find its PERIMETER.", "20",
                "Side = 5; 4 × 5 = 20.", "20.",
                listOf("Side = |−2| + |3| = 5.", "4 equal sides.", "4 × 5 = 20.")),
            numQ("u9_mt_5", 9, "u9_l3", "6.PAR.8.3", D, "Find the distance between (2, 9) and (2, 3).", "6",
                "Same side: 9 − 3.", "6.",
                listOf("Both positive y.", "9 − 3 = 6.", "6 units.")),
            numQ("u9_mt_6", 9, "u9_l3", "6.PAR.8.4", D, "Rectangle vertices: (−5, 2), (3, 2), (3, −4), (−5, −4). Find perimeter.", "28",
                "Width = 8, Height = 6.", "28.",
                listOf("Width = 8, Height = 6.", "2(8 + 6) = 28.", "28 units.")),
            mcq("u9_mt_7", 9, "u9_l2", "6.PAR.8.2", D, "What happens when (4, −5) reflects across BOTH axes?",
                "It lands at (−4, 5)", listOf("It stays at (4, −5)", "It lands at (4, 5)", "It lands at (−4, −5)"),
                "Both signs flip!", "(−4, 5).",
                listOf("Flip x: 4 → −4.", "Flip y: −5 → 5.", "(−4, 5).")),
            numQ("u9_mt_8", 9, "u9_l3", "6.PAR.8.4", D, "Find the AREA of a rectangle with vertices (−3, 4), (2, 4), (2, −2), and (−3, −2).", "30",
                "Width = 5, Height = 6.", "30.",
                listOf("Width = 3 + 2 = 5.", "Height = 4 + 2 = 6.", "Area = 30 sq units."))
        )
    )
}
