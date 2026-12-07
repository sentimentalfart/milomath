package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.model.WatchExampleStep

/**
 * Elementary (Kindergarten through Grade 5) Foundations — 100% No-Calculator fluency
 * with visual teaching, 3-Q Pretests, Watch-First examples, and direct IXL grade links.
 */
object ElementaryCourses {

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
        isNum: Boolean = false
    ) = QuickQSpec(
        prompt = prompt,
        correct = correct,
        wrongs = wrongs,
        hint1 = h1,
        hint2 = h2,
        steps = listOf(s1, s2, s3, s4),
        isNumeric = isNum
    )

    private fun ws(m: String, s: String, n: String) = WatchExampleStep(m, s, n)

    // ==================== KINDERGARTEN ====================
    val kindergartenUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 101,
            title = "Counting, Making 10 & Shapes",
            subtitle = "Count up to 20, add within 10 & spot flat vs. 3D shapes",
            standardCodes = "K.NR.1 • K.GSR",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF2563EB,
            visualType = VisualToolType.INTEGER_NUMBER_LINE,
            lessons = listOf(
                buildCourseLesson(
                    id = "k_l1", unitId = 101, orderIndex = 1,
                    title = "Counting & Making 10",
                    subtitle = "Partners that add together to make 10",
                    standardCode = "K.NR.1",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL Kindergarten: Make a Number Using Addition (Sums up to 10)",
                    ixlUrl = "https://www.ixl.com/math/kindergarten/make-a-number-using-addition-sums-up-to-10",
                    miloTip = "Hold up 10 fingers! Fold down the number you have—the standing fingers tell what makes 10!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Make 10: 6 + ? = 10",
                    watchSteps = listOf(
                        ws("Start with 6 stars: ★ ★ ★ ★ ★ ★", "Count 6 stars on our ten-frame!", "Step 1: Count what we have"),
                        ws("4 empty boxes left: □ □ □ □", "A full ten-frame holds 10 boxes, and 4 boxes are still empty.", "Step 2: Count empty boxes"),
                        ws("6 + 4 = 10", "Put 6 and 4 together to fill all 10 boxes!", "Step 3: Join partners of 10"),
                        ws("Missing partner = 4  ✓", "6 and 4 are ten-buddies!", "Rule: Partners of 10")
                    ),
                    teachSteps = listOf(
                        TeachStep("Ten-Frame Magic", "Every ten-frame has 2 rows of 5 boxes = 10 total. Count the empty spaces to make 10!", "6 + 4 = 10  |  7 + 3 = 10  |  8 + 2 = 10"),
                        TeachStep("One More, One Less", "Counting forward adds 1; counting backward takes away 1.", "After 14 comes 15")
                    ),
                    pretest = listOf(
                        q("What number + 7 makes 10?", "3", listOf("2", "4", "5"), "Count up from 7 to 10.", "8, 9, 10 is 3 steps!", "Start at 7.", "Count up to 10: 8, 9, 10.", "That took 3 steps.", "7 + 3 = 10.", true),
                        q("Which number comes right after 18?", "19", listOf("17", "20", "16"), "Add 1 to 18.", "18, __, 20.", "Say 17, 18, 19, 20.", "Right after 18 is 19.", "18 + 1 = 19.", "Answer: 19.", true),
                        q("You have 5 apples and get 4 more. How many total?", "9", listOf("8", "10", "7"), "Start at 5 and count up 4.", "5 → 6, 7, 8, 9.", "Start with 5.", "Count 4 more: 6, 7, 8, 9.", "You land on 9.", "5 + 4 = 9.", true)
                    ),
                    guided = q("How many empty spots are left to make 10 if you have 8 stickers?", "2", listOf("1", "3", "4"), "Count from 8 up to 10.", "9, 10 is 2 spots.", "Start with 8.", "Count to 10: 9, 10.", "2 spots remain.", "8 + 2 = 10.", true),
                    practice = listOf(
                        q("What is 9 − 3?", "6", listOf("5", "7", "4"), "Start at 9 and count back 3.", "8, 7, 6!", "Start at 9.", "Count back 3 steps: 8, 7, 6.", "Subtraction takes away.", "9 − 3 = 6.", true),
                        q("Which shape has 3 straight sides and 3 corners?", "Triangle", listOf("Circle", "Square", "Hexagon"), "Think of 'tri' = three!", "A slice of pizza!", "Count the sides.", "Triangles always have 3 sides and 3 vertices.", "Squares have 4; circles have 0.", "Answer: Triangle."),
                        q("Which number is GREATER: 16 or 12?", "16", listOf("12", "They are equal", "10"), "Both start with 1 ten—compare the ones!", "6 ones > 2 ones.", "Compare tens: 1 ten each.", "Compare ones: 6 > 2.", "16 comes after 12.", "16 is greater.")
                    )
                )
            )
        )
    )

    // ==================== GRADES 1–2 ====================
    val grade12Units: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 201,
            title = "Place Value, Regrouping & Mental Math",
            subtitle = "Hundreds/tens/ones, 2-digit addition & subtraction, skip-counting",
            standardCodes = "2.NR.1 • 2.NR.2",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF10B981,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "g12_l1", unitId = 201, orderIndex = 1,
                    title = "Place Value & 2-Digit Regrouping",
                    subtitle = "Trade 10 ones for 1 ten when adding & subtracting",
                    standardCode = "2.NR.2",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 2nd Grade: Add Two-Digit Numbers With Regrouping",
                    ixlUrl = "https://www.ixl.com/math/grade-2/add-two-digit-numbers-with-regrouping",
                    miloTip = "Always add the ONES column first! If ones total 10 or more, carry 1 ten over to the tens column!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Add: 47 + 36",
                    watchSteps = listOf(
                        ws("Ones column: 7 + 6 = 13", "Start on the right! 7 ones + 6 ones = 13 ones.", "Step 1: Add ones"),
                        ws("13 = 1 ten + 3 ones", "Write 3 in the ones spot and carry 1 ten up top!", "Step 2: Regroup 10 ones -> 1 ten"),
                        ws("Tens column: 1 + 4 + 3 = 8 tens", "Add the carried 1 ten + 4 tens + 3 tens = 8 tens (80).", "Step 3: Add tens"),
                        ws("47 + 36 = 83  ✓", "8 tens and 3 ones make 83!", "Rule: Carry 1 when ones >= 10")
                    ),
                    teachSteps = listOf(
                        TeachStep("Hundreds, Tens, Ones", "In 358, 3 means 300, 5 means 50, and 8 means 8 ones.", "358 = 300 + 50 + 8"),
                        TeachStep("Borrowing on Subtraction", "If the top ones digit is smaller (like 52 − 18), trade 1 ten for 10 ones so 2 becomes 12!", "52 = 4 tens + 12 ones")
                    ),
                    pretest = listOf(
                        q("What is the value of the digit 6 in 462?", "60", listOf("6", "600", "46"), "Check which place 6 sits in.", "Hundreds - TENS - Ones!", "4 is hundreds, 6 is tens, 2 is ones.", "6 tens = 6 × 10.", "60.", "Value of 6 is 60.", true),
                        q("What is 38 + 25?", "63", listOf("53", "62", "513"), "Add ones first: 8 + 5 = 13.", "Carry 1 ten to 3 + 2!", "8 + 5 = 13 (write 3, carry 1).", "1 + 3 + 2 = 6 tens.", "6 tens + 3 ones.", "Answer: 63.", true),
                        q("What is 61 − 24?", "37", listOf("43", "47", "36"), "Borrow 1 ten from 6 so 1 becomes 11.", "11 − 4 = 7; 5 − 2 = 3.", "Regroup 61 as 5 tens + 11 ones.", "Ones: 11 − 4 = 7.", "Tens: 5 − 2 = 3.", "Answer: 37.", true)
                    ),
                    guided = q("Solve 56 + 29.", "85", listOf("75", "84", "715"), "6 + 9 = 15. Write 5 and carry 1.", "1 + 5 + 2 = 8 tens.", "Ones: 6 + 9 = 15 (write 5, carry 1).", "Tens: 1 + 5 + 2 = 8.", "Combine 8 tens and 5 ones.", "56 + 29 = 85.", true),
                    practice = listOf(
                        q("Solve 74 − 38.", "36", listOf("44", "46", "34"), "4 < 8, so regroup 74 into 6 tens + 14 ones.", "14 − 8 = 6; 6 − 3 = 3.", "Trade 1 ten from 7 → 6 tens + 14 ones.", "14 − 8 = 6 ones.", "6 − 3 = 3 tens.", "Answer: 36.", true),
                        q("3 quarters and 2 dimes equal how many cents?", "95", listOf("75", "85", "105"), "Quarter = 25¢, Dime = 10¢.", "3 × 25 = 75; 2 × 10 = 20.", "3 quarters = 25 + 25 + 25 = 75¢.", "2 dimes = 10 + 10 = 20¢.", "75 + 20 = 95¢.", "Answer: 95.", true),
                        q("Skip-count by 5s: 35, 40, 45, ___, 55", "50", listOf("46", "48", "60"), "Add 5 to 45.", "45 + 5 = ?", "Pattern adds +5 each step.", "45 + 5 = 50.", "50 + 5 = 55 checks out!", "Answer: 50.", true)
                    )
                )
            )
        )
    )

    // ==================== GRADES 3–4 ====================
    val grade34Units: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 301,
            title = "Multiplication, Division & Equivalent Fractions",
            subtitle = "Multi-digit multiplication, area/perimeter & comparing fractions",
            standardCodes = "3.PAR • 4.NR.4",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFFF59E0B,
            visualType = VisualToolType.FRACTION_BAR,
            lessons = listOf(
                buildCourseLesson(
                    id = "g34_l1", unitId = 301, orderIndex = 1,
                    title = "Multi-Digit Multiplication & Area",
                    subtitle = "Break 2-digit numbers into tens + ones (area model)",
                    standardCode = "4.NR.2",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 4th Grade: Multiply 2-Digit Numbers Using Area Models",
                    ixlUrl = "https://www.ixl.com/math/grade-4/multiply-2-digit-numbers-by-2-digit-numbers-using-area-models",
                    miloTip = "Split tricky multiplications into friendly tens + ones boxes, then add all boxes up!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Solve: 24 × 6",
                    watchSteps = listOf(
                        ws("Split 24 = 20 + 4", "Break 24 into tens (20) and ones (4)!", "Step 1: Expand tens & ones"),
                        ws("20 × 6 = 120   |   4 × 6 = 24", "Multiply 6 by each part separately.", "Step 2: Multiply each part"),
                        ws("120 + 24", "Now add the partial products back together!", "Step 3: Add boxes"),
                        ws("24 × 6 = 144  ✓", "120 + 24 = 144!", "Rule: Partial products")
                    ),
                    teachSteps = listOf(
                        TeachStep("Area vs. Perimeter", "Area covers the INSIDE (Length × Width). Perimeter walks the OUTSIDE fence (Add all 4 sides)!", "A = l × w  |  P = 2l + 2w"),
                        TeachStep("Equivalent Fractions", "Multiply top and bottom by the SAME number to rename a fraction without changing its size!", "2/3 = (2×4)/(3×4) = 8/12")
                    ),
                    pretest = listOf(
                        q("What is 27 × 4?", "108", listOf("98", "104", "88"), "Split 27 = 20 + 7.", "20×4 = 80 and 7×4 = 28.", "20 × 4 = 80.", "7 × 4 = 28.", "80 + 28 = 108.", "27 × 4 = 108.", true),
                        q("A rectangle is 9 cm long and 5 cm wide. What is its PERIMETER?", "28", listOf("45", "14", "18"), "Perimeter adds all 4 sides!", "9 + 5 + 9 + 5.", "Two lengths = 9 + 9 = 18.", "Two widths = 5 + 5 = 10.", "18 + 10 = 28 cm.", "Perimeter = 28.", true),
                        q("Which fraction is equivalent to 3/4?", "9/12", listOf("6/12", "4/5", "8/10"), "Multiply top & bottom of 3/4 by the same number.", "Try × 3: 3×3 / 4×3.", "Take 3/4.", "Multiply numerator & denominator by 3.", "3×3 = 9, 4×3 = 12.", "9/12 = 3/4.")
                    ),
                    guided = q("Multiply 36 × 5.", "180", listOf("150", "175", "190"), "Split 36 into 30 + 6.", "30×5 = 150; 6×5 = 30.", "30 × 5 = 150.", "6 × 5 = 30.", "150 + 30 = 180.", "Answer: 180.", true),
                    practice = listOf(
                        q("What is 96 ÷ 8?", "12", listOf("11", "13", "14"), "Think: 8 × ? = 96.", "8 × 10 = 80, 16 left.", "8 × 10 = 80 leaves 16.", "16 ÷ 8 = 2.", "10 + 2 = 12.", "96 ÷ 8 = 12.", true),
                        q("A garden is 12 ft by 7 ft. What is its AREA?", "84", listOf("38", "19", "74"), "Area = Length × Width.", "12 × 7.", "10 × 7 = 70.", "2 × 7 = 14.", "70 + 14 = 84 sq ft.", "Area = 84.", true),
                        q("Which is larger: 2/3 or 5/8?", "2/3", listOf("5/8", "Equal", "Cannot tell"), "Use common denominator 24!", "2/3 = 16/24; 5/8 = 15/24.", "Rename 2/3 × 8/8 = 16/24.", "Rename 5/8 × 3/3 = 15/24.", "16/24 > 15/24.", "2/3 is larger.")
                    )
                )
            )
        )
    )

    // ==================== GRADE 5 ====================
    val grade5Units: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 501,
            title = "Decimals, Unlike Fractions & Volume",
            subtitle = "Powers of 10, adding unlike fractions & V = l × w × h",
            standardCodes = "5.NR.3 • 5.GSR.8",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFF06B6D4,
            visualType = VisualToolType.FRACTION_BAR,
            lessons = listOf(
                buildCourseLesson(
                    id = "g5_l1", unitId = 501, orderIndex = 1,
                    title = "Powers of 10 & Adding Unlike Fractions",
                    subtitle = "Decimal shifts & finding common denominators",
                    standardCode = "5.NR.3",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL 5th Grade: Add Fractions with Unlike Denominators",
                    ixlUrl = "https://www.ixl.com/math/grade-5/add-fractions-with-unlike-denominators",
                    miloTip = "Never add different denominators directly—give both fractions matching denominators first!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Add: 2/3 + 1/4",
                    watchSteps = listOf(
                        ws("2/3 + 1/4  →  LCD(3, 4) = 12", "3 and 4 both fit into 12!", "Step 1: Common denominator"),
                        ws("2/3 = 8/12   |   1/4 = 3/12", "Scale 2/3 by 4/4 and 1/4 by 3/3.", "Step 2: Rename both"),
                        ws("8/12 + 3/12", "Now add ONLY the numerators; keep 12!", "Step 3: Add numerators"),
                        ws("11/12  ✓", "8 + 3 = 11 twelfths!", "Rule: Match bottoms, add tops")
                    ),
                    teachSteps = listOf(
                        TeachStep("Multiplying & Dividing by 10ⁿ", "× 100 shifts the decimal 2 places RIGHT; ÷ 100 shifts 2 places LEFT!", "4.7 × 10² = 470"),
                        TeachStep("Volume of a Prism", "Pack unit cubes: Volume = Length × Width × Height (in cubic units³).", "V = l × w × h")
                    ),
                    pretest = listOf(
                        q("What is 3.45 × 100?", "345", listOf("34.5", "3450", "0.0345"), "100 has 2 zeros → shift decimal 2 places RIGHT.", "3.45 → 34.5 → 345.", "× 10 moves 1 right = 34.5.", "× 100 moves 2 right = 345.", "Decimal sits at end.", "Answer: 345.", true),
                        q("What is 1/2 + 1/3?", "5/6", listOf("2/5", "2/6", "3/6"), "Common denominator of 2 and 3 is 6.", "1/2 = 3/6 and 1/3 = 2/6.", "LCD(2, 3) = 6.", "3/6 + 2/6.", "= 5/6.", "Answer: 5/6."),
                        q("Find the volume of a 5 cm × 3 cm × 4 cm box.", "60", listOf("12", "47", "30"), "V = l × w × h.", "5 × 3 = 15, then × 4.", "V = 5 × 3 × 4.", "5 × 3 = 15.", "15 × 4 = 60 cm³.", "Volume = 60.", true)
                    ),
                    guided = q("Compute 3/4 − 1/6.", "7/12", listOf("2/12", "1/2", "5/12"), "LCD of 4 and 6 is 12.", "3/4 = 9/12; 1/6 = 2/12.", "LCD(4, 6) = 12.", "9/12 − 2/12.", "9 − 2 = 7.", "Answer: 7/12."),
                    practice = listOf(
                        q("What is 48.2 ÷ 10?", "4.82", listOf("482", "0.482", "48.02"), "÷ 10 shifts the decimal 1 place LEFT.", "48.2 → 4.82.", "Dividing by 10 makes the number 10× smaller.", "Move decimal 1 spot left.", "48.2 ÷ 10 = 4.82.", "Answer: 4.82.", true),
                        q("Round 7.368 to the nearest TENTH.", "7.4", listOf("7.3", "7.37", "7.0"), "Look at the hundredths digit (6).", "6 ≥ 5 rounds 3 up to 4!", "Tenths digit is 3.", "Hundredths digit is 6 (≥ 5).", "Round 3 up to 4.", "7.4.", true),
                        q("What is 2/5 + 3/10?", "7/10", listOf("5/15", "5/10", "6/10"), "Turn 2/5 into tenths.", "2/5 = 4/10.", "Multiply 2/5 by 2/2 = 4/10.", "4/10 + 3/10 = 7/10.", "Already simplified.", "7/10.")
                    )
                )
            )
        )
    )

    fun unitsForCourse(courseId: String): List<UnitSpec> = when (courseId) {
        "kindergarten" -> kindergartenUnits
        "grade_1_2" -> grade12Units
        "grade_3_4" -> grade34Units
        "grade_5" -> grade5Units
        else -> emptyList()
    }
}
