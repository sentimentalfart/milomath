package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit07Geometry {
    private val D = Domain.GEOMETRIC_SPATIAL

    private val lesson1 = LessonSpec(
        id = "u7_l1",
        unitId = 7,
        orderIndex = 1,
        title = "Area of Parallelograms & Triangles",
        subtitle = "Use perpendicular height (never slanted sides!) for bh and 1/2 bh",
        standardCode = "6.GSR.5.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Parallelogram Area: A = b × h",
                body = "Slide the corner right triangle of a parallelogram to the opposite side—it makes a rectangle with base b and perpendicular height h! Ignore slanted side lengths!",
                highlightFormula = "Parallelogram:  A = b × h",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "8", "width" to "5", "height" to "5")
            ),
            TeachStep(
                headline = "Triangle Area: A = (b × h) ÷ 2",
                body = "Two identical triangles always fit together to form one parallelogram of area b × h, so one triangle has half that area!",
                highlightFormula = "Triangle:  A = 1/2 × b × h",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "10", "width" to "6", "height" to "6")
            )
        ),
        pretestQuestions = listOf(
            numQ("u7_l1_pre1", 7, "u7_l1", "6.GSR.5.1", D, "Find the area of a parallelogram with base 11 cm, slanted side 7 cm, and perpendicular height 5 cm.", "55",
                "Use base × perpendicular height (ignore slanted 7 cm!).", "11 × 5 = 55.",
                listOf("Use b = 11 cm and perpendicular h = 5 cm.", "A = 11 × 5 = 55.", "55 sq cm.")),
            numQ("u7_l1_pre2", 7, "u7_l1", "6.GSR.5.1", D, "Find the area of a triangle with base 14 in and height 6 in.", "42",
                "(14 × 6) ÷ 2.", "84 ÷ 2 = 42.",
                listOf("A = 1/2 × 14 × 6.", "7 × 6 = 42.", "42 sq in.")),
            numQ("u7_l1_pre3", 7, "u7_l1", "6.GSR.5.1", D, "A triangle has area 30 sq ft and base 10 ft. What is its height in feet?", "6",
                "Double the area first: 2 × 30 = 60!", "60 ÷ 10 = 6.",
                listOf("30 = 1/2 × 10 × h → 60 = 10h.", "Divide 60 ÷ 10 = 6.", "Height is 6 ft."))
        ),
        guidedQuestion = numQ("u7_l1_gq", 7, "u7_l1", "6.GSR.5.1", D,
            "A triangle has base 12 cm, perpendicular height 7 cm, and slanted side 9 cm. Find its area in sq cm.", "42",
            "Ignore the slanted 9 cm side! Use b = 12 and h = 7.",
            "(12 × 7) ÷ 2 = 42.",
            listOf("Use A = (b × h) ÷ 2 with b = 12, h = 7.", "12 × 7 = 84.", "84 ÷ 2 = 42 sq cm.")),
        practiceQuestions = listOf(
            numQ("u7_l1_p1", 7, "u7_l1", "6.GSR.5.1", D, "Find the area of a parallelogram with base 15 m, slanted side 8 m, and perpendicular height 6 m.", "90",
                "15 × 6.", "90.",
                listOf("Ignore slanted 8 m.", "A = 15 × 6 = 90.", "90 sq m.")),
            numQ("u7_l1_p2", 7, "u7_l1", "6.GSR.5.1", D, "A pennant triangle has area 36 sq in and base 9 in. Find its height in inches.", "8",
                "2 × 36 = 72.", "72 ÷ 9 = 8.",
                listOf("Double area: 72 = 9h.", "72 ÷ 9 = 8.", "8 inches.")),
            numQ("u7_l1_p3", 7, "u7_l1", "6.GSR.5.1", D, "Find the area of a right triangle with perpendicular legs 6.5 ft and 4 ft.", "13",
                "1/2 × 4 × 6.5.", "2 × 6.5 = 13.",
                listOf("Right-angle legs are base and height.", "1/2 × 4 × 6.5 = 13.", "13 sq ft.")),
            mcq("u7_l1_p4", 7, "u7_l1", "6.GSR.5.1", D, "Why is a triangle's area 1/2 bh?",
                "Two congruent copies of the triangle combine to form a parallelogram of area bh",
                listOf("Triangles have 3 sides", "Slanted sides cut the base in half", "Perimeter is divided by 2"),
                "Picture putting two identical triangles together!", "They form a parallelogram of area bh.",
                listOf("Joining two identical triangles forms a parallelogram.", "Parallelogram area = bh.", "One triangle = 1/2 bh.")),
            numQ("u7_l1_p5", 7, "u7_l1", "6.GSR.5.1", D, "A parallelogram has area 84 sq cm and height 7 cm. What is its base in cm?", "12",
                "Divide 84 ÷ 7.", "12.",
                listOf("84 = b × 7.", "84 ÷ 7 = 12.", "Base is 12 cm."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u7_l2",
        unitId = 7,
        orderIndex = 2,
        title = "Area of Trapezoids & Composite Polygons",
        subtitle = "Average parallel bases or slice L-shapes & house shapes cleanly",
        standardCode = "6.GSR.5.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Trapezoid Formula: A = 1/2 × (b₁ + b₂) × h",
                body = "Add the two PARALLEL bases (b₁ + b₂), take half, and multiply by perpendicular height h! For bases 8 and 14 with height 5: 1/2 × (8 + 14) × 5 = 11 × 5 = 55.",
                highlightFormula = "Trapezoid:  A = 1/2 × (b₁ + b₂) × h",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "14", "width" to "8", "height" to "5")
            ),
            TeachStep(
                headline = "Composite Figures: Add Pieces or Subtract Cutouts!",
                body = "Split L-shapes or house shapes into rectangles + triangles and add their areas—or take an outer rectangle and subtract a cutout hole!",
                highlightFormula = "Composite Area = Piece 1 + Piece 2   (or Outer − Cutout)",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "10", "width" to "8", "height" to "3")
            )
        ),
        pretestQuestions = listOf(
            numQ("u7_l2_pre1", 7, "u7_l2", "6.GSR.5.1", D, "Find the area of a trapezoid with parallel bases 6 cm and 10 cm and height 4 cm.", "32",
                "1/2 × (6 + 10) × 4.", "8 × 4 = 32.",
                listOf("b₁ + b₂ = 16.", "1/2 × 16 × 4 = 32.", "32 sq cm.")),
            numQ("u7_l2_pre2", 7, "u7_l2", "6.GSR.5.1", D, "An L-shape splits into a 6 ft × 4 ft rectangle and a 5 ft × 2 ft rectangle. What is its total area?", "34",
                "24 + 10.", "34.",
                listOf("Piece 1 = 6 × 4 = 24.", "Piece 2 = 5 × 2 = 10.", "Total = 34 sq ft.")),
            numQ("u7_l2_pre3", 7, "u7_l2", "6.GSR.5.1", D, "A 10 m × 8 m lawn has a 3 m × 2 m shed inside it. How many sq m of grass remain?", "74",
                "80 − 6.", "74.",
                listOf("Outer = 80 sq m.", "Shed = 6 sq m.", "80 − 6 = 74 sq m."))
        ),
        guidedQuestion = numQ("u7_l2_gq", 7, "u7_l2", "6.GSR.5.1", D,
            "A trapezoid has parallel bases of 8 in and 14 in, and perpendicular height 5 in. Find its area in sq in.", "55",
            "Add parallel bases: 8 + 14 = 22.",
            "Half of 22 is 11; multiply 11 × 5!",
            listOf("Sum of bases = 8 + 14 = 22.", "1/2 × 22 = 11.", "11 × 5 = 55 sq in.")),
        practiceQuestions = listOf(
            numQ("u7_l2_p1", 7, "u7_l2", "6.GSR.5.1", D, "A wall combines a 10 ft × 8 ft rectangle and a top triangle of base 10 ft and height 3 ft. Find total area in sq ft.", "95",
                "80 + 15.", "95.",
                listOf("Rectangle = 80 sq ft.", "Triangle = 1/2 × 10 × 3 = 15 sq ft.", "80 + 15 = 95 sq ft.")),
            numQ("u7_l2_p2", 7, "u7_l2", "6.GSR.5.1", D, "Find the area of a trapezoid with bases 9 m and 15 m and height 7 m.", "84",
                "9 + 15 = 24; half is 12.", "12 × 7 = 84.",
                listOf("Bases sum = 24.", "1/2 × 24 × 7 = 12 × 7.", "84 sq m.")),
            numQ("u7_l2_p3", 7, "u7_l2", "6.GSR.5.1", D, "A 12 m × 10 m patio has a 3 m × 4 m fountain cut out. Find paved area in sq m.", "108",
                "120 − 12.", "108.",
                listOf("Outer = 120 sq m.", "Cutout = 12 sq m.", "120 − 12 = 108 sq m.")),
            numQ("u7_l2_p4", 7, "u7_l2", "6.GSR.5.1", D, "A composite arrow combines a 6 cm × 3 cm rectangle with a triangle of base 8 cm and height 5 cm. Find total area in sq cm.", "38",
                "Rectangle = 18; Triangle = 1/2 × 8 × 5 = 20.", "18 + 20 = 38.",
                listOf("Rectangle = 18 sq cm.", "Triangle = 20 sq cm.", "18 + 20 = 38 sq cm.")),
            numQ("u7_l2_p5", 7, "u7_l2", "6.GSR.5.1", D, "A trapezoid has area 45 sq in, bases 7 in and 11 in, and height h. Find h in inches.", "5",
                "1/2 × (7 + 11) = 9.", "45 ÷ 9 = 5!",
                listOf("1/2 × (7 + 11) × h = 9h.", "45 = 9h.", "h = 5 inches."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u7_l3",
        unitId = 7,
        orderIndex = 3,
        title = "3D Figures, Nets & Surface Area",
        subtitle = "Unfold prisms and pyramids into flat 2D nets to sum every face",
        standardCode = "6.GSR.5.2",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "Rectangular Prism Net: 3 Pairs of Matching Faces",
                body = "Unfolding an l × w × h box gives 6 rectangles: Top/Bottom (2lw), Front/Back (2lh), and Left/Right (2wh)!",
                highlightFormula = "Prism SA = 2(lw + lh + wh)",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "5", "width" to "3", "height" to "4")
            ),
            TeachStep(
                headline = "Pyramids & Triangular Prisms",
                body = "• Square Pyramid net = 1 square base + 4 congruent triangles.\n• Triangular Prism net = 2 congruent triangle bases + 3 rectangles!",
                highlightFormula = "Pyramid: 1 Base + Triangles  |  Tri. Prism: 2 Tri. + 3 Rect.",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "6", "width" to "6", "height" to "5")
            )
        ),
        pretestQuestions = listOf(
            numQ("u7_l3_pre1", 7, "u7_l3", "6.GSR.5.2", D, "What is the surface area of a cube with edge length 5 in?", "150",
                "6 square faces, each 5 × 5 = 25.", "6 × 25 = 150.",
                listOf("1 face = 25 sq in.", "6 × 25 = 150.", "150 sq in.")),
            mcq("u7_l3_pre2", 7, "u7_l3", "6.GSR.5.2", D, "Which 3D solid has a net made of 2 triangles and 3 rectangles?",
                "Triangular prism", listOf("Square pyramid", "Rectangular prism", "Triangular pyramid"),
                "2 parallel triangle bases + 3 rectangular sides.", "Triangular prism.",
                listOf("2 bases are triangles.", "3 lateral faces are rectangles.", "Triangular prism.")),
            numQ("u7_l3_pre3", 7, "u7_l3", "6.GSR.5.2", D, "Find the surface area of a 4 cm × 3 cm × 2 cm rectangular prism.", "52",
                "2(12 + 8 + 6).", "2 × 26 = 52.",
                listOf("lw=12, lh=8, wh=6 → sum = 26.", "Double: 2 × 26 = 52.", "52 sq cm."))
        ),
        guidedQuestion = numQ("u7_l3_gq", 7, "u7_l3", "6.GSR.5.2", D,
            "Find the surface area of a gift box measuring 5 in long, 3 in wide, and 4 in tall.", "94",
            "Compute lw = 15, lh = 20, wh = 12, and add them (47).",
            "Multiply 2 × 47!",
            listOf("Pairs: 5×3 = 15, 5×4 = 20, 3×4 = 12.", "Sum = 47.", "SA = 2 × 47 = 94 sq in."),
            VisualToolType.POLYGON_NET, mapOf("length" to "5", "width" to "3", "height" to "4")),
        practiceQuestions = listOf(
            numQ("u7_l3_p1", 7, "u7_l3", "6.GSR.5.2", D, "A square pyramid has a 6 cm × 6 cm base and 4 triangles each with base 6 cm and slant height 5 cm. Find its surface area.", "96",
                "Base = 36; each triangle = 1/2 × 6 × 5 = 15.", "36 + 4(15) = 96.",
                listOf("Base = 36 sq cm.", "4 triangles = 4 × 15 = 60 sq cm.", "36 + 60 = 96 sq cm.")),
            numQ("u7_l3_p2", 7, "u7_l3", "6.GSR.5.2", D, "A cube has total surface area 54 sq in. What is the area of ONE face?", "9",
                "Divide by 6 identical faces.", "54 ÷ 6 = 9.",
                listOf("Cube has 6 equal faces.", "54 ÷ 6 = 9.", "9 sq in.")),
            numQ("u7_l3_p3", 7, "u7_l3", "6.GSR.5.2", D, "An OPEN-TOP bin (no top lid!) is 8 ft long, 4 ft wide, and 3 ft tall. Find the area of its 1 bottom + 4 walls.", "104",
                "1 bottom (8×4 = 32) + 2(8×3 = 24) + 2(4×3 = 12).", "32 + 48 + 24 = 104!",
                listOf("Bottom = 32 sq ft.", "Front/Back = 48 sq ft; Sides = 24 sq ft.", "Total = 32 + 48 + 24 = 104 sq ft.")),
            mcq("u7_l3_p4", 7, "u7_l3", "6.GSR.5.2", D, "A net consists of 1 square and 4 congruent triangles. What solid does it fold into?",
                "Square pyramid", listOf("Triangular prism", "Cube", "Rectangular prism"),
                "1 square base + 4 triangles meeting at an apex.", "Square pyramid.",
                listOf("1 square base.", "4 triangular lateral faces.", "Square pyramid.")),
            numQ("u7_l3_p5", 7, "u7_l3", "6.GSR.5.2", D, "Find the surface area of a rectangular prism measuring 7 m × 2 m × 5 m.", "118",
                "2(14 + 35 + 10).", "2 × 59 = 118.",
                listOf("Pairs: 14 + 35 + 10 = 59.", "2 × 59 = 118.", "118 sq m."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u7_l4",
        unitId = 7,
        orderIndex = 4,
        title = "Volume with Fractional Edge Lengths",
        subtitle = "Apply V = lwh = Bh and pack 1/2-unit or 1/3-unit cubes",
        standardCode = "6.GSR.5.3",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Volume Fills 3D Space: V = l × w × h = B × h",
                body = "Multiply length × width × height even when edges are fractions or decimals! For 4 m × 2.5 m × 3 m: V = 30 m³.",
                highlightFormula = "V = l × w × h  =  Base Area (B) × h",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "4", "width" to "3", "height" to "3")
            ),
            TeachStep(
                headline = "Packing Tiny Fractional Cubes!",
                body = "Eight 1/2-unit cubes fit inside 1 cubic unit (2×2×2 = 8), and twenty-seven 1/3-unit cubes fit inside 1 cubic unit (3×3×3 = 27)!",
                highlightFormula = "1/2-unit cubes = 8 × Volume  |  1/3-unit cubes = 27 × Volume",
                visualType = VisualToolType.POLYGON_NET,
                visualConfig = mapOf("length" to "2", "width" to "2", "height" to "2")
            )
        ),
        pretestQuestions = listOf(
            numQ("u7_l4_pre1", 7, "u7_l4", "6.GSR.5.3", D, "Find the volume of a prism measuring 5 ft × 2 ft × 3.5 ft.", "35",
                "5 × 2 = 10, then 10 × 3.5.", "35.",
                listOf("5 × 2 = 10.", "10 × 3.5 = 35.", "35 cubic feet.")),
            numQ("u7_l4_pre2", 7, "u7_l4", "6.GSR.5.3", D, "How many 1/2-inch cubes fit inside a 1 in × 1 in × 1 in cube?", "8",
                "2 × 2 × 2.", "8.",
                listOf("2 along length, 2 along width, 2 along height.", "2 × 2 × 2 = 8.", "8 cubes.")),
            numQ("u7_l4_pre3", 7, "u7_l4", "6.GSR.5.3", D, "Find the volume of a box 3/4 ft × 2/3 ft × 1/2 ft.", "1/4",
                "6/24.", "1/4.",
                listOf("Multiply tops: 6; bottoms: 24.", "Simplify 6/24.", "1/4 cubic ft."))
        ),
        guidedQuestion = numQ("u7_l4_gq", 7, "u7_l4", "6.GSR.5.3", D,
            "How many 1/2-inch cubes pack a rectangular box measuring 3 in by 2 in by 1 1/2 in?", "72",
            "Count 1/2-in cubes along each edge: 6 along 3 in, 4 along 2 in, and 3 along 1.5 in!",
            "Multiply 6 × 4 × 3!",
            listOf("Edge counts: 6 × 4 × 3.", "6 × 4 = 24.", "24 × 3 = 72 cubes.")),
        practiceQuestions = listOf(
            numQ("u7_l4_p1", 7, "u7_l4", "6.GSR.5.3", D, "Find the volume of a prism with length 2.5 ft, width 2 ft, and height 3.2 ft.", "16",
                "2.5 × 2 = 5.", "5 × 3.2 = 16.",
                listOf("2.5 × 2 = 5.", "5 × 3.2 = 16.", "16 cubic ft.")),
            numQ("u7_l4_p2", 7, "u7_l4", "6.GSR.5.3", D, "A tank has base area B = 18.5 sq in and volume 111 cu in. Find height h.", "6",
                "111 ÷ 18.5.", "6.",
                listOf("h = V ÷ B = 111 ÷ 18.5.", "1,110 ÷ 185 = 6.", "6 inches.")),
            mcq("u7_l4_p3", 7, "u7_l4", "6.GSR.5.3", D, "How many 1/3-ft cubes fit inside 1 cubic foot?",
                "27", listOf("3", "9", "6"),
                "3 × 3 × 3.", "27.",
                listOf("3 fit along each edge.", "3 × 3 × 3 = 27.", "27 cubes.")),
            numQ("u7_l4_p4", 7, "u7_l4", "6.GSR.5.3", D, "Find the volume of a prism 5/6 yd × 3/5 yd × 2/3 yd.", "1/3",
                "30/90.", "1/3.",
                listOf("Multiply numerators = 30, denominators = 90.", "Simplify 30/90.", "1/3 cubic yd.")),
            mcq("u7_l4_p5", 7, "u7_l4", "6.GSR.5.3", D, "Which real-life task measures VOLUME instead of surface area?",
                "Filling a rectangular aquarium with water",
                listOf("Wrapping a birthday box in paper", "Painting four bedroom walls", "Putting trim around a bulletin board"),
                "Volume fills 3D interior capacity.", "Aquarium water.",
                listOf("Wrapping and painting cover 2D surface area.", "Filling an aquarium fills 3D interior space.", "Filling an aquarium."))
        )
    )

    val unit = UnitSpec(
        id = 7,
        title = "Area, 3D Nets, Surface Area & Volume",
        subtitle = "Polygons, composite shapes, unfolding nets & fractional volume",
        standardCodes = "6.GSR.5",
        domain = D,
        accentHex = 0xFF06B6D4,
        visualType = VisualToolType.POLYGON_NET,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u7_to_1", 7, "u7_l1", "6.GSR.5.1", D, "A triangle has area 45 sq ft and height 9 ft. Find its base in ft.", "10",
                "90 ÷ 9.", "10.",
                listOf("2 × 45 = 90.", "90 ÷ 9 = 10.", "10 ft.")),
            numQ("u7_to_2", 7, "u7_l2", "6.GSR.5.1", D, "Find the area of a trapezoid with bases 6 cm and 12 cm and height 7 cm.", "63",
                "9 × 7.", "63.",
                listOf("1/2 × (6+12) = 9.", "9 × 7 = 63.", "63 sq cm.")),
            numQ("u7_to_3", 7, "u7_l3", "6.GSR.5.2", D, "Find total surface area of a 6 cm × 4 cm × 2 cm rectangular prism.", "88",
                "2(24 + 12 + 8).", "88.",
                listOf("24 + 12 + 8 = 44.", "2 × 44 = 88.", "88 sq cm.")),
            numQ("u7_to_4", 7, "u7_l4", "6.GSR.5.3", D, "Find the volume of a prism 3.5 ft × 2 ft × 4 ft.", "28",
                "7 × 4.", "28.",
                listOf("3.5 × 2 = 7.", "7 × 4 = 28.", "28 cu ft.")),
            numQ("u7_to_5", 7, "u7_l4", "6.GSR.5.3", D, "How many 1/2-cm cubes fill a 2 cm × 1 cm × 1.5 cm box?", "24",
                "4 × 2 × 3.", "24.",
                listOf("Edge counts: 4, 2, 3.", "4 × 2 × 3 = 24.", "24 cubes."))
        ),
        miniTestQuestions = listOf(
            numQ("u7_mt_1", 7, "u7_l1", "6.GSR.5.1", D, "Find the area of a triangle with base 16 in and height 5 in.", "40",
                "8 × 5.", "40.",
                listOf("1/2 × 16 = 8.", "8 × 5 = 40.", "40 sq in.")),
            numQ("u7_mt_2", 7, "u7_l1", "6.GSR.5.1", D, "A parallelogram has area 72 sq cm and base 9 cm. Find height.", "8",
                "72 ÷ 9.", "8.",
                listOf("72 = 9h.", "72 ÷ 9 = 8.", "8 cm.")),
            numQ("u7_mt_3", 7, "u7_l2", "6.GSR.5.1", D, "An L-hallway combines 7 ft × 4 ft and 5 ft × 3 ft rectangles. Find total area.", "43",
                "28 + 15.", "43.",
                listOf("28 + 15.", "43.", "43 sq ft.")),
            numQ("u7_mt_4", 7, "u7_l3", "6.GSR.5.2", D, "A square pyramid has a 4 m × 4 m base and 4 triangles of base 4 m and slant height 6 m. Find SA.", "64",
                "16 + 4(12).", "64.",
                listOf("Base = 16.", "4 triangles = 48.", "16 + 48 = 64 sq m.")),
            numQ("u7_mt_5", 7, "u7_l3", "6.GSR.5.2", D, "Find the surface area of a cube with edge 4.5 cm.", "121.5",
                "6 × 20.25.", "121.5.",
                listOf("1 face = 4.5² = 20.25.", "6 × 20.25 = 121.5.", "121.5 sq cm.")),
            numQ("u7_mt_6", 7, "u7_l4", "6.GSR.5.3", D, "A bin has volume 60 cu ft, length 5 ft, and width 2.5 ft. Find height.", "4.8",
                "60 ÷ 12.5.", "4.8.",
                listOf("Base area = 12.5.", "60 ÷ 12.5 = 4.8.", "4.8 ft.")),
            numQ("u7_mt_7", 7, "u7_l2", "6.GSR.5.1", D, "Find the area of a trapezoid with bases 10 yd and 18 yd and height 6 yd.", "84",
                "14 × 6.", "84.",
                listOf("1/2 × 28 = 14.", "14 × 6 = 84.", "84 sq yd.")),
            numQ("u7_mt_8", 7, "u7_l4", "6.GSR.5.3", D, "How many 1/2-ft cubes fit inside a 2 ft × 2 ft × 2 ft cube?", "64",
                "4 × 4 × 4.", "64.",
                listOf("4 fit per edge.", "4 × 4 × 4 = 64.", "64 cubes."))
        )
    )
}
