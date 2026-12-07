package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit01WholeNumbers {
    private val D = Domain.NUMERICAL_REASONING

    private val lesson1 = LessonSpec(
        id = "u1_l1",
        unitId = 1,
        orderIndex = 1,
        title = "Multi-Digit Division & Fluency",
        subtitle = "Divide whole numbers cleanly and interpret remainders in context",
        standardCode = "6.NR.1.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Standard Multi-Digit Division: Divide, Multiply, Subtract, Bring Down!",
                body = "When dividing 1,512 ÷ 24, ask how many 24s fit into the leading digits (151): 24 × 6 = 144! Subtract 151 − 144 = 7, bring down 2 to make 72, and 24 × 3 = 72. So 1,512 ÷ 24 = 63!",
                highlightFormula = "1,512 ÷ 24 = 63   (Check: 63 × 24 = 1,512)",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "63", "den" to "100")
            ),
            TeachStep(
                headline = "Interpreting Remainders in Real Life",
                body = "When division leaves a remainder, read what the story asks!\n• Buses/boxes to hold EVERYONE → round UP to the next whole number.\n• Full gift bags or full bracelets → drop the remainder.\n• Exact measurement → write the remainder as a fraction or decimal!",
                highlightFormula = "Buses Needed → Round Up  |  Full Kits → Drop Remainder",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "4", "partB" to "1", "labelA" to "Full Buses", "labelB" to "Extra Bus")
            )
        ),
        pretestQuestions = listOf(
            numQ("u1_l1_pre1", 1, "u1_l1", "6.NR.1.1", D, "Divide: 864 ÷ 12", "72",
                "12 × 7 = 84, leaving 2 tens + 4 ones = 24.", "24 ÷ 12 = 2, so combine 70 + 2.",
                listOf("Divide 86 tens by 12: 12 × 7 = 84 with remainder 2.", "Bring down 4 to make 24; 24 ÷ 12 = 2.", "Therefore, 864 ÷ 12 = 72.")),
            numQ("u1_l1_pre2", 1, "u1_l1", "6.NR.1.1", D, "Divide: 1,925 ÷ 25", "77",
                "Think quarters: four 25s make 100!", "1,900 holds 19 × 4 = 76 twenty-fives, plus one more 25.",
                listOf("25 × 7 = 175; subtract 192 − 175 = 17.", "Bring down 5 to get 175; 175 ÷ 25 = 7.", "Combine digits: 1,925 ÷ 25 = 77.")),
            numQ("u1_l1_pre3", 1, "u1_l1", "6.NR.1.1", D, "130 sixth graders at East Cobb Middle are riding vans that hold 12 students each. What is the MINIMUM number of vans needed so every student rides?", "11",
                "Divide 130 ÷ 12 first: 12 × 10 = 120 with 10 students left over.", "Can 10 students be left behind? Add 1 more van!",
                listOf("130 ÷ 12 = 10 remainder 10.", "10 vans carry only 120 students, leaving 10 students still needing a ride.", "Round up to 11 vans so all 130 students ride."))
        ),
        guidedQuestion = numQ("u1_l1_gq", 1, "u1_l1", "6.NR.1.1", D,
            "Compute 1,584 ÷ 18.", "88",
            "Estimate first: 18 × 8 = 144! Subtract 158 − 144 = 14.",
            "Bring down 4 to get 144, then divide 144 ÷ 18 again!",
            listOf("158 ÷ 18 = 8 remainder 14 (since 18 × 8 = 144).", "Bring down 4 to make 144.", "144 ÷ 18 = 8, giving 88.")),
        practiceQuestions = listOf(
            numQ("u1_l1_p1", 1, "u1_l1", "6.NR.1.1", D, "Divide: 2,304 ÷ 32", "72",
                "32 × 7 = 224. Subtract 230 − 224 = 6.", "Bring down 4 to get 64; 64 ÷ 32 = 2.",
                listOf("230 ÷ 32 = 7 remainder 6 (32 × 7 = 224).", "Bring down 4 to form 64.", "64 ÷ 32 = 2, so the quotient is 72.")),
            numQ("u1_l1_p2", 1, "u1_l1", "6.NR.1.1", D, "A bakery baked 415 cookies and packs 12 cookies per box. How many FULL boxes of 12 can they sell?", "34",
                "Divide 415 ÷ 12 and ignore the leftover cookies that cannot fill a box.", "12 × 30 = 360, leaving 55; 12 × 4 = 48, leaving 7.",
                listOf("415 ÷ 12 = 34 remainder 7 (since 12 × 34 = 408).", "7 leftover cookies cannot fill a 12-cookie box.", "They can sell 34 full boxes.")),
            numQ("u1_l1_p3", 1, "u1_l1", "6.NR.1.1", D, "An auditorium has 1,035 seats arranged in 23 equal rows. How many seats are in each row?", "45",
                "23 × 4 = 92; subtract 103 − 92 = 11.", "Bring down 5 to get 115; 23 × 5 = 115!",
                listOf("103 ÷ 23 = 4 remainder 11 (23 × 4 = 92).", "Bring down 5 to make 115.", "115 ÷ 23 = 5, so there are 45 seats per row.")),
            mcq("u1_l1_p4", 1, "u1_l1", "6.NR.1.1", D,
                "When 500 is divided by 16, the result is 31 remainder 4. What is the exact quotient written as a decimal?",
                "31.25", listOf("31.4", "31.04", "31.5"),
                "Write the remainder over the divisor: 4/16.", "Simplify 4/16 = 1/4 = 0.25!",
                listOf("Express remainder 4 over divisor 16: 31 4/16.", "Simplify 4/16 = 1/4 = 0.25.", "The exact quotient is 31.25.")),
            numQ("u1_l1_p5", 1, "u1_l1", "6.NR.1.1", D, "Divide: 4,368 ÷ 56", "78",
                "56 × 7 = 392; subtract 436 − 392 = 44.", "Bring down 8 to get 448; 56 × 8 = 448.",
                listOf("436 ÷ 56 = 7 remainder 44.", "Bring down 8 to form 448.", "448 ÷ 56 = 8, giving 78."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u1_l2",
        unitId = 1,
        orderIndex = 2,
        title = "Prime Factorization & Exponents Intro",
        subtitle = "Break composite numbers down to their prime building blocks",
        standardCode = "6.NR.1.3",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Prime vs. Composite Numbers",
                body = "A prime number greater than 1 has ONLY two factors: 1 and itself (2, 3, 5, 7, 11, 13, 17, 19...). Note: 2 is the ONLY even prime, and 1 is neither prime nor composite!",
                highlightFormula = "First Primes: 2, 3, 5, 7, 11, 13, 17, 19, 23",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "2", "xCount" to "0", "unitCount" to "3", "expression" to "2 x 3 = 6")
            ),
            TeachStep(
                headline = "Factor Trees & Exponent Form",
                body = "Every composite number splits uniquely into a product of primes! Split 72 → 8 × 9 → (2 × 2 × 2) × (3 × 3). Using exponents for repeated prime factors gives 2³ × 3²!",
                highlightFormula = "72 = 2 × 2 × 2 × 3 × 3 = 2³ × 3²",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "8", "xCount" to "0", "unitCount" to "9", "expression" to "72 = 2^3 * 3^2")
            )
        ),
        pretestQuestions = listOf(
            mcq("u1_l2_pre1", 1, "u1_l2", "6.NR.1.3", D, "Which of the following numbers is PRIME?",
                "29", listOf("27", "21", "51"),
                "Check if 3 divides 27, 21, or 51 (5 + 1 = 6, so 51 = 3 × 17!).", "29 has no divisors other than 1 and 29.",
                listOf("27 = 3 × 9, 21 = 3 × 7, and 51 = 3 × 17 (all composite).", "29 is not divisible by 2, 3, or 5.", "Thus 29 is prime.")),
            mcq("u1_l2_pre2", 1, "u1_l2", "6.NR.1.3", D, "What is the prime factorization of 36?",
                "2² × 3²", listOf("4 × 9", "2 × 3²", "2³ × 3"),
                "4 and 9 are composite—keep splitting until every base is prime!", "36 = 4 × 9 = (2 × 2) × (3 × 3).",
                listOf("Factor 36 = 6 × 6.", "Split each 6 into primes: (2 × 3) × (2 × 3).", "Group repeated primes with exponents: 2² × 3².")),
            numQ("u1_l2_pre3", 1, "u1_l2", "6.NR.1.3", D, "Which whole number has the prime factorization 2³ × 5?", "40",
                "First evaluate 2³ = 2 × 2 × 2 = 8.", "Multiply 8 × 5.",
                listOf("Compute 2³ = 2 × 2 × 2 = 8.", "Multiply by 5: 8 × 5 = 40.", "The number is 40."))
        ),
        guidedQuestion = mcq("u1_l2_gq", 1, "u1_l2", "6.NR.1.3", D,
            "What is the prime factorization of 60?",
            "2² × 3 × 5", listOf("4 × 3 × 5", "2 × 3² × 5", "2² × 15"),
            "Start with 60 = 6 × 10, then split both 6 and 10 into primes!",
            "6 = 2 × 3 and 10 = 2 × 5 → combine the two 2s as 2².",
            listOf("Split 60 into 6 × 10.", "Split 6 = 2 × 3 and 10 = 2 × 5, giving 2 × 2 × 3 × 5.", "Write repeated factors with an exponent: 2² × 3 × 5.")),
        practiceQuestions = listOf(
            mcq("u1_l2_p1", 1, "u1_l2", "6.NR.1.3", D, "What is the prime factorization of 90?",
                "2 × 3² × 5", listOf("9 × 10", "2² × 3 × 5", "2 × 3 × 15"),
                "90 = 9 × 10; split 9 into 3 × 3 and 10 into 2 × 5.", "All bases must be prime: 2, 3, and 5!",
                listOf("Write 90 = 9 × 10.", "Factor 9 = 3² and 10 = 2 × 5.", "Order primes least to greatest: 2 × 3² × 5.")),
            numQ("u1_l2_p2", 1, "u1_l2", "6.NR.1.3", D, "Find the number whose prime factorization is 2² × 3 × 7.", "84",
                "2² = 4, then multiply 4 × 3 × 7.", "12 × 7 = 84.",
                listOf("Compute 2² = 4.", "Multiply 4 × 3 = 12.", "Multiply 12 × 7 = 84.")),
            numQ("u1_l2_p3", 1, "u1_l2", "6.NR.1.3", D, "In the prime factorization 48 = 2ⁿ × 3, what is the exponent n?", "4",
                "Divide 48 by 3 first: 48 ÷ 3 = 16.", "How many 2s multiply together to make 16?",
                listOf("Divide 48 ÷ 3 = 16.", "16 = 2 × 2 × 2 × 2 = 2⁴.", "Therefore, n = 4.")),
            mcq("u1_l2_p4", 1, "u1_l2", "6.NR.1.3", D, "Why is '2 × 4 × 7' NOT the prime factorization of 56?",
                "Because 4 is composite and must be factored into 2 × 2",
                listOf("Because 2 × 4 × 7 does not equal 56", "Because 7 is not a prime number", "Because 2 is an even number"),
                "Check whether every factor in 2 × 4 × 7 is prime.", "Is 4 prime or composite?",
                listOf("2 × 4 × 7 = 56, and both 2 and 7 are prime.", "However, 4 = 2 × 2 is composite.", "Complete prime factorization is 2³ × 7.")),
            numQ("u1_l2_p5", 1, "u1_l2", "6.NR.1.3", D, "What is the LARGEST prime factor of 65?", "13",
                "Since 65 ends in 5, divide 65 ÷ 5!", "65 = 5 × 13, and both 5 and 13 are prime.",
                listOf("Divide 65 by 5: 65 = 5 × 13.", "Both 5 and 13 are prime numbers.", "The largest prime factor is 13."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u1_l3",
        unitId = 1,
        orderIndex = 3,
        title = "Greatest Common Factor (GCF)",
        subtitle = "Find the largest shared divisor to build identical groups",
        standardCode = "6.NR.1.3",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "GCF: Largest Number Dividing Both Evenly",
                body = "List factor pairs or compare prime factorizations! For 24 (2³ × 3) and 36 (2² × 3²), take the shared primes with the smaller exponents: 2² × 3 = 4 × 3 = 12.",
                highlightFormula = "GCF(24, 36) = 12",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "24", "den" to "36")
            ),
            TeachStep(
                headline = "Spotting GCF Word Problems",
                body = "Whenever you split two or more supplies into the GREATEST number of identical kits, rows, or bouquets with ZERO leftovers, find the GCF!",
                highlightFormula = "'Greatest identical groups, none left over' → GCF",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "2", "partB" to "3", "multiplier" to "12")
            )
        ),
        pretestQuestions = listOf(
            numQ("u1_l3_pre1", 1, "u1_l3", "6.NR.1.3", D, "What is the Greatest Common Factor (GCF) of 18 and 27?", "9",
                "Factors of 18: 1, 2, 3, 6, 9, 18.", "Which is the largest factor that also divides 27?",
                listOf("Factors of 18: 1, 2, 3, 6, 9, 18.", "Factors of 27: 1, 3, 9, 27.", "The greatest shared factor is 9.")),
            numQ("u1_l3_pre2", 1, "u1_l3", "6.NR.1.3", D, "Find GCF(32, 48).", "16",
                "Test factors of 32 from largest down: 32, 16, 8...", "48 ÷ 16 = 3 evenly!",
                listOf("Factors of 32: 1, 2, 4, 8, 16, 32.", "32 does not divide 48, but 48 ÷ 16 = 3.", "GCF(32, 48) = 16.")),
            numQ("u1_l3_pre3", 1, "u1_l3", "6.NR.1.3", D, "A coach has 28 soccer balls and 42 cones to split into identical practice stations with none left over. What is the GREATEST number of stations?", "14",
                "Find GCF(28, 42).", "28 = 14 × 2 and 42 = 14 × 3.",
                listOf("Splitting into the greatest equal stations requires GCF(28, 42).", "28 = 2 × 14 and 42 = 3 × 14.", "The coach can set up 14 identical stations."))
        ),
        guidedQuestion = numQ("u1_l3_gq", 1, "u1_l3", "6.NR.1.3", D,
            "Ms. Patel has 45 pencils and 60 erasers to make identical welcome kits with zero leftovers. What is the GREATEST number of kits she can make?", "15",
            "Find the Greatest Common Factor of 45 and 60.",
            "Factors of 45 are 1, 3, 5, 9, 15, 45. Check if 15 divides 60!",
            listOf("List factors of 45: 1, 3, 5, 9, 15, 45.", "60 ÷ 45 is not whole, but 60 ÷ 15 = 4!", "GCF(45, 60) = 15 kits.")),
        practiceQuestions = listOf(
            numQ("u1_l3_p1", 1, "u1_l3", "6.NR.1.3", D, "Find the GCF of 54 and 72.", "18",
                "Notice 9 divides both (54 = 9×6 and 72 = 9×8)—can you double 9?", "54 = 18 × 3 and 72 = 18 × 4!",
                listOf("54 = 2 × 3³ and 72 = 2³ × 3².", "Shared prime factors: 2 × 3² = 18.", "GCF(54, 72) = 18.")),
            numQ("u1_l3_p2", 1, "u1_l3", "6.NR.1.3", D, "What is the GCF of 25 and 42?", "1",
                "Factors of 25 are 1, 5, 25. Do 5 or 25 divide 42?", "When two numbers share no prime factors, their GCF is 1!",
                listOf("25 = 5² and 42 = 2 × 3 × 7.", "They share no prime factors.", "Their GCF is 1.")),
            numQ("u1_l3_p3", 1, "u1_l3", "6.NR.1.3", D, "A florist makes identical centerpieces from 36 red roses and 48 white roses using every flower. If she makes the GREATEST number of centerpieces possible, how many RED roses go in each?", "3",
                "Read carefully! First find the number of centerpieces: GCF(36, 48) = 12.", "Now divide 36 red roses among those 12 centerpieces!",
                listOf("Number of centerpieces = GCF(36, 48) = 12.", "Divide 36 red roses equally into 12 centerpieces: 36 ÷ 12 = 3.", "Each centerpiece gets 3 red roses.")),
            numQ("u1_l3_p4", 1, "u1_l3", "6.NR.1.3", D, "Find the GCF of THREE numbers: 24, 40, and 56.", "8",
                "Check factors of 24: 1, 2, 3, 4, 6, 8, 12, 24.", "Which largest factor divides 24 (×3), 40 (×5), AND 56 (×7)?",
                listOf("24 = 8 × 3, 40 = 8 × 5, and 56 = 8 × 7.", "Since 3, 5, and 7 share no factors > 1, 8 is the largest common divisor.", "GCF(24, 40, 56) = 8.")),
            mcq("u1_l3_p5", 1, "u1_l3", "6.NR.1.3", D, "Two ribbons of lengths 64 cm and 80 cm are cut into equal strips of the GREATEST possible length with no waste. How long is each strip?",
                "16 cm", listOf("8 cm", "4 cm", "320 cm"),
                "Cutting into equal strips with no waste uses GCF(64, 80).", "64 = 16 × 4 and 80 = 16 × 5.",
                listOf("Find GCF(64, 80).", "64 ÷ 16 = 4 and 80 ÷ 16 = 5.", "Each strip is 16 cm long."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u1_l4",
        unitId = 1,
        orderIndex = 4,
        title = "Least Common Multiple (LCM) & Factoring Sums",
        subtitle = "Sync repeating cycles and factor sums with the distributive property",
        standardCode = "6.NR.1.3",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "LCM: Smallest Shared Multiple",
                body = "Skip-count by the LARGER number until the smaller number divides in evenly! For LCM(8, 12), list multiples of 12: 12 (no), 24 (24 ÷ 8 = 3, YES!). So LCM(8, 12) = 24.",
                highlightFormula = "LCM(8, 12) = 24",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "8", "den" to "12")
            ),
            TeachStep(
                headline = "Factoring Sums: a + b = GCF(c + d)",
                body = "Use the GCF and distributive property to rewrite a sum! For 24 + 36, pull out GCF = 12: 24 + 36 = 12(2 + 3). Notice 2 and 3 inside have no common factor > 1!",
                highlightFormula = "24 + 36 = 12(2 + 3)",
                visualType = VisualToolType.EXPRESSION_TILES,
                visualConfig = mapOf("groups" to "12", "xCount" to "2", "unitCount" to "3", "expression" to "12(2 + 3)")
            )
        ),
        pretestQuestions = listOf(
            numQ("u1_l4_pre1", 1, "u1_l4", "6.NR.1.3", D, "What is the Least Common Multiple (LCM) of 6 and 8?", "24",
                "Multiples of 8: 8, 16, 24, 32...", "Stop at the first multiple divisible by 6!",
                listOf("List multiples of 8: 8, 16, 24.", "24 ÷ 6 = 4 evenly.", "LCM(6, 8) = 24.")),
            mcq("u1_l4_pre2", 1, "u1_l4", "6.NR.1.3", D, "Factor 18 + 24 using the GCF and distributive property.",
                "6(3 + 4)", listOf("3(6 + 8)", "2(9 + 12)", "6(12 + 18)"),
                "GCF(18, 24) = 6.", "18 ÷ 6 = 3 and 24 ÷ 6 = 4.",
                listOf("Find GCF(18, 24) = 6.", "Divide each term by 6: 18 = 6×3 and 24 = 6×4.", "Rewrite as 6(3 + 4).")),
            numQ("u1_l4_pre3", 1, "u1_l4", "6.NR.1.3", D, "Find LCM(9, 12).", "36",
                "Multiples of 12: 12, 24, 36, 48.", "Which is divisible by 9?",
                listOf("Multiples of 12: 12, 24, 36.", "36 ÷ 9 = 4.", "LCM(9, 12) = 36."))
        ),
        guidedQuestion = numQ("u1_l4_gq", 1, "u1_l4", "6.NR.1.3", D,
            "Bus A stops at Marietta Transfer Center every 10 minutes and Bus B stops every 15 minutes. Both are there right now. In how many minutes will BOTH arrive together next?", "30",
            "Repeating schedules meeting again uses the Least Common Multiple (LCM).",
            "Multiples of 15: 15, 30, 45... Which is a multiple of 10?",
            listOf("Bus A: 10, 20, 30 min; Bus B: 15, 30 min.", "The smallest positive shared multiple is 30.", "Both buses arrive together in 30 minutes.")),
        practiceQuestions = listOf(
            numQ("u1_l4_p1", 1, "u1_l4", "6.NR.1.3", D, "Find the LCM of 12 and 16.", "48",
                "Multiples of 16: 16, 32, 48, 64.", "48 ÷ 12 = 4!",
                listOf("List multiples of 16: 16, 32, 48.", "Check divisibility by 12: 48 ÷ 12 = 4.", "LCM(12, 16) = 48.")),
            mcq("u1_l4_p2", 1, "u1_l4", "6.NR.1.3", D, "Rewrite 35 + 63 using the GCF and the distributive property.",
                "7(5 + 9)", listOf("7(5 + 63)", "5(7 + 12)", "9(4 + 7)"),
                "GCF(35, 63) = 7.", "35 ÷ 7 = 5 and 63 ÷ 7 = 9.",
                listOf("GCF of 35 and 63 is 7.", "Divide both terms by 7: 35 = 7(5) and 63 = 7(9).", "Factored sum: 7(5 + 9).")),
            numQ("u1_l4_p3", 1, "u1_l4", "6.NR.1.3", D, "Burger patties come in packs of 8 and buns come in packs of 12. What is the LEAST number of burgers you can make with zero leftover patties or buns?", "24",
                "Find LCM(8, 12).", "12, 24 → 24 ÷ 8 = 3!",
                listOf("Equal patties and buns requires a common multiple of 8 and 12.", "Multiples of 12: 12, 24; 24 is divisible by 8.", "The least number is 24.")),
            numQ("u1_l4_p4", 1, "u1_l4", "6.NR.1.3", D, "What is the LCM of 4, 6, and 10?", "60",
                "Skip-count by 10: 10, 20, 30, 40, 50, 60...", "30 is divisible by 6, but 30 ÷ 4 is not whole! Keep going to 60!",
                listOf("Check multiples of 10: 10, 20, 30, 40, 50, 60.", "30 fails ÷4; 40 fails ÷6; 60 ÷ 6 = 10 and 60 ÷ 4 = 15!", "LCM(4, 6, 10) = 60.")),
            mcq("u1_l4_p5", 1, "u1_l4", "6.NR.1.3", D, "When 42 + 70 is factored completely as a(b + c) using GCF, what is a?",
                "14", listOf("7", "2", "210"),
                "Both 42 and 70 are even AND divisible by 7!", "2 × 7 = 14 → 42 = 14(3) and 70 = 14(5).",
                listOf("Find GCF(42, 70): both divide by 2 and 7, so GCF = 14.", "42 + 70 = 14(3 + 5).", "Therefore, a = 14."))
        )
    )

    val unit = UnitSpec(
        id = 1,
        title = "Whole Numbers, Prime Factors, GCF & LCM",
        subtitle = "Multi-digit division, prime trees, GCF kits & LCM schedules",
        standardCodes = "6.NR.1, 6.NR.2",
        domain = D,
        accentHex = 0xFF2563EB,
        visualType = VisualToolType.FRACTION_BAR,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u1_to_1", 1, "u1_l1", "6.NR.1.1", D, "Divide: 2,736 ÷ 36", "76",
                "36 × 7 = 252; subtract 273 − 252 = 21.", "Bring down 6 to get 216; 36 × 6 = 216.",
                listOf("273 ÷ 36 = 7 remainder 21.", "Bring down 6 → 216 ÷ 36 = 6.", "2,736 ÷ 36 = 76.")),
            mcq("u1_to_2", 1, "u1_l2", "6.NR.1.3", D, "What is the prime factorization of 80?",
                "2⁴ × 5", listOf("16 × 5", "2³ × 5²", "2² × 20"),
                "80 = 16 × 5, and 16 = 2⁴.", "All bases must be prime.",
                listOf("Split 80 = 16 × 5.", "Rewrite 16 = 2 × 2 × 2 × 2 = 2⁴.", "Prime factorization: 2⁴ × 5.")),
            numQ("u1_to_3", 1, "u1_l3", "6.NR.1.3", D, "Find GCF(48, 64).", "16",
                "Check 16: 48 = 16 × 3 and 64 = 16 × 4.", "Since 3 and 4 share only 1, 16 is the GCF.",
                listOf("48 = 16 × 3 and 64 = 16 × 4.", "3 and 4 have no common factor > 1.", "GCF(48, 64) = 16.")),
            numQ("u1_to_4", 1, "u1_l4", "6.NR.1.3", D, "Find LCM(14, 21).", "42",
                "Multiples of 21: 21, 42...", "42 ÷ 14 = 3!",
                listOf("Multiples of 21: 21, 42.", "42 ÷ 14 = 3 evenly.", "LCM(14, 21) = 42.")),
            mcq("u1_to_5", 1, "u1_l4", "6.NR.1.3", D, "Factor 28 + 49 using the GCF.",
                "7(4 + 7)", listOf("7(4 + 49)", "4(7 + 12)", "14(2 + 3)"),
                "GCF(28, 49) = 7.", "28 ÷ 7 = 4 and 49 ÷ 7 = 7.",
                listOf("GCF of 28 and 49 is 7.", "Divide each term by 7: 4 and 7.", "28 + 49 = 7(4 + 7)."))
        ),
        miniTestQuestions = listOf(
            numQ("u1_mt_1", 1, "u1_l1", "6.NR.1.1", D, "Divide: 1,728 ÷ 27", "64",
                "27 × 6 = 162; remainder 10.", "Bring down 8 → 108 ÷ 27 = 4.",
                listOf("172 ÷ 27 = 6 remainder 10.", "108 ÷ 27 = 4.", "Quotient is 64.")),
            numQ("u1_mt_2", 1, "u1_l1", "6.NR.1.1", D, "185 campers need tents that sleep 8 campers each. What is the MINIMUM number of tents needed?", "24",
                "185 ÷ 8 = 23 remainder 1.", "Round up so the 1 remaining camper has a tent!",
                listOf("185 ÷ 8 = 23 R 1 (23 × 8 = 184).", "One camper still needs shelter.", "24 tents are needed.")),
            numQ("u1_mt_3", 1, "u1_l2", "6.NR.1.3", D, "Which number equals 2² × 3² × 5?", "180",
                "4 × 9 × 5.", "4 × 5 = 20, and 20 × 9 = 180!",
                listOf("2² = 4 and 3² = 9.", "4 × 9 = 36.", "36 × 5 = 180.")),
            numQ("u1_mt_4", 1, "u1_l3", "6.NR.1.3", D, "Find GCF(36, 90).", "18",
                "36 = 18 × 2 and 90 = 18 × 5.", "GCF is 18.",
                listOf("Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36.", "90 ÷ 36 is not whole, but 90 ÷ 18 = 5.", "GCF(36, 90) = 18.")),
            numQ("u1_mt_5", 1, "u1_l4", "6.NR.1.3", D, "Find LCM(10, 12).", "60",
                "Multiples of 12 ending in 0!", "12 × 5 = 60.",
                listOf("Multiples of 10 end in 0.", "Smallest multiple of 12 ending in 0 is 12 × 5 = 60.", "LCM(10, 12) = 60.")),
            mcq("u1_mt_6", 1, "u1_l4", "6.NR.1.3", D, "Which expression equals 45 + 75 factored with GCF?",
                "15(3 + 5)", listOf("5(9 + 15)", "3(15 + 25)", "15(3 + 75)"),
                "GCF(45, 75) = 15 (not just 3 or 5!).", "45 ÷ 15 = 3 and 75 ÷ 15 = 5.",
                listOf("GCF(45, 75) = 15.", "45 = 15 × 3 and 75 = 15 × 5.", "Factored form: 15(3 + 5).")),
            numQ("u1_mt_7", 1, "u1_l4", "6.NR.1.3", D, "Two lighthouses flash every 9 seconds and every 15 seconds. After flashing together, how many seconds until they flash together again?", "45",
                "Find LCM(9, 15).", "15, 30, 45 → 45 ÷ 9 = 5!",
                listOf("Multiples of 15: 15, 30, 45.", "45 ÷ 9 = 5.", "They flash together in 45 seconds.")),
            numQ("u1_mt_8", 1, "u1_l3", "6.NR.1.3", D, "A choir has 30 altos and 42 sopranos arranged in equal rows of ONLY altos or ONLY sopranos, with the GREATEST possible number of singers per row. How many singers are in each row?", "6",
                "Find GCF(30, 42).", "30 = 6 × 5 and 42 = 6 × 7.",
                listOf("Equal row size must divide both 30 and 42.", "GCF(30, 42) = 6.", "Each row has 6 singers."))
        )
    )
}
