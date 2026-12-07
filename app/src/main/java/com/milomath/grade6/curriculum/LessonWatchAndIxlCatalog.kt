package com.milomath.grade6.curriculum

import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.WatchExampleStep

internal data class LessonCoachEnrichment(
    val ixlSkillName: String,
    val ixlUrl: String,
    val miloTipSpeech: String,
    val watchExampleTitle: String,
    val watchExampleSteps: List<WatchExampleStep>,
    val allowCalculator: Boolean = true
)

/**
 * Authoritative 41-lesson Grade 6 enrichment catalog providing direct IXL skill URLs
 * (never generic search URLs), punchy Milo coach speech bubbles, 4-step Watch-First worked
 * examples, and strict No-Calculator fluency rules (e.g., long division, prime trees, fractions).
 */
internal object LessonWatchAndIxlCatalog {

    private fun grade6Ixl(slug: String): String =
        "https://www.ixl.com/math/grade-6/$slug"

    private fun step(math: String, speech: String, note: String? = null) =
        WatchExampleStep(mathLine = math, coachSpeech = speech, highlightNote = note)

    private val byLessonId: Map<String, LessonCoachEnrichment> = mapOf(
        // ================= UNIT 1 (NO CALCULATOR FLUENCY) =================
        "u1_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Divide Whole Numbers — 2-Digit Divisors",
            ixlUrl = grade6Ixl("divide-whole-numbers-2-digit-divisors"),
            miloTipSpeech = "Estimate how many divisors fit into the front digits first, and always check what a remainder means in the story!",
            watchExampleTitle = "Watch Milo Solve: 1,512 ÷ 24",
            watchExampleSteps = listOf(
                step("1,512 ÷ 24", "First look at the leading digits: 24 doesn't fit in 15, so we check how many 24s fit inside 151!", "Step 1: Estimate leading group"),
                step("24 × 6 = 144  →  151 − 144 = 7", "Six 24s make 144! Subtracting leaves 7 tens.", "Step 2: Multiply & subtract"),
                step("Bring down 2  →  72 ÷ 24 = 3", "Bring down the 2 ones to make 72, and 24 fits into 72 exactly 3 times!", "Step 3: Bring down next digit"),
                step("1,512 ÷ 24 = 63  ✓", "Put the 6 tens and 3 ones together: 63! Quick check: 63 × 24 = 1,512.", "Rule: Check with multiplication")
            ),
            allowCalculator = false
        ),
        "u1_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Prime Factorization with Exponents",
            ixlUrl = grade6Ixl("prime-factorization-with-exponents"),
            miloTipSpeech = "Keep splitting composite numbers on your factor tree until EVERY leaf is a prime number like 2, 3, 5, or 7!",
            watchExampleTitle = "Watch Milo Factor: 72 into Primes",
            watchExampleSteps = listOf(
                step("72 = 8 × 9", "Pick any factor pair to start—8 × 9 is super clean! Neither 8 nor 9 is prime yet.", "Step 1: Split into any factor pair"),
                step("8 = 2 × 2 × 2   |   9 = 3 × 3", "Break 8 all the way down into three 2s, and break 9 into two 3s.", "Step 2: Split until all leaves are prime"),
                step("72 = 2 × 2 × 2 × 3 × 3", "Every factor is now prime! Let's count repeated primes.", "Step 3: List primes in order"),
                step("72 = 2³ × 3²  ✓", "Three 2s write as 2³ and two 3s write as 3²—done!", "Rule: Exponents count repeated primes")
            ),
            allowCalculator = false
        ),
        "u1_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Greatest Common Factor",
            ixlUrl = grade6Ixl("greatest-common-factor"),
            miloTipSpeech = "Whenever you split items into the GREATEST number of identical kits with zero leftovers, grab the GCF!",
            watchExampleTitle = "Watch Milo Find: GCF(36, 48)",
            watchExampleSteps = listOf(
                step("Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36", "Let's list factor pairs of the smaller number, 36, so we can test from largest downward!", "Step 1: Factor smaller number"),
                step("Test 36 in 48 ✗  →  Test 18 in 48 ✗", "48 ÷ 36 and 48 ÷ 18 aren't whole numbers, so keep stepping down.", "Step 2: Test largest factors first"),
                step("Test 12:  36 ÷ 12 = 3  and  48 ÷ 12 = 4", "Bingo! 12 divides evenly into BOTH 36 and 48!", "Step 3: Spot largest shared divisor"),
                step("GCF(36, 48) = 12  ✓", "Since 3 and 4 share no common factor above 1, 12 is guaranteed to be the GCF!", "Rule: GCF builds identical groups")
            ),
            allowCalculator = false
        ),
        "u1_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Least Common Multiple",
            ixlUrl = grade6Ixl("least-common-multiple"),
            miloTipSpeech = "Skip-count by the LARGER number to find LCM fast—and pull out the GCF to factor a sum a + b!",
            watchExampleTitle = "Watch Milo Factor: 24 + 36 & Sync LCM(8, 12)",
            watchExampleSteps = listOf(
                step("Multiples of 12: 12, 24, 36...", "For LCM(8, 12), skip-count by the larger number 12 until 8 divides in evenly.", "Step 1: Skip-count larger number"),
                step("24 ÷ 8 = 3  →  LCM(8, 12) = 24", "24 is the very first multiple of 12 that 8 divides into!", "Step 2: First shared multiple = LCM"),
                step("Factor 24 + 36:  GCF(24, 36) = 12", "To factor a sum, pull out the GCF (12) in front of parentheses.", "Step 3: Pull out GCF"),
                step("24 + 36 = 12(2 + 3)  ✓", "24 ÷ 12 = 2 and 36 ÷ 12 = 3, leaving 12(2 + 3)!", "Rule: GCF(a÷GCF + b÷GCF)")
            ),
            allowCalculator = false
        ),

        // ================= UNIT 2 (NO CALCULATOR FLUENCY) =================
        "u2_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Multiply Mixed Numbers",
            ixlUrl = grade6Ixl("multiply-mixed-numbers"),
            miloTipSpeech = "Always turn mixed numbers into improper fractions BEFORE multiplying—never just multiply the whole parts!",
            watchExampleTitle = "Watch Milo Multiply: 1 1/2 × 2 2/3",
            watchExampleSteps = listOf(
                step("1 1/2 × 2 2/3", "Never multiply 1×2 and 1/2×2/3 separately! Turn both into improper fractions first.", "Step 1: Convert mixed to improper"),
                step("1 1/2 = 3/2   and   2 2/3 = 8/3", "(1×2 + 1)/2 = 3/2, and (2×3 + 2)/3 = 8/3.", "Step 2: (Whole × Den + Num) / Den"),
                step("(3/2) × (8/3) = 24 / 6", "Multiply straight across—or notice the 3 on top and 3 on bottom cancel!", "Step 3: Multiply numerators & denominators"),
                step("24 ÷ 6 = 4  ✓", "24 divided by 6 simplifies cleanly to 4!", "Rule: Improper first, then multiply across")
            ),
            allowCalculator = false
        ),
        "u2_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Divide Fractions",
            ixlUrl = grade6Ixl("divide-fractions"),
            miloTipSpeech = "Keep the first fraction, Change ÷ to ×, and Flip ONLY the second fraction (its reciprocal)!",
            watchExampleTitle = "Watch Milo Divide: 3/4 ÷ 1/8",
            watchExampleSteps = listOf(
                step("3/4 ÷ 1/8", "This asks: how many 1/8-sized scoops fit inside 3/4?", "Step 1: Understand the division"),
                step("Keep 3/4 • Change ÷ to × • Flip 1/8 → 8/1", "Dividing by 1/8 is identical to multiplying by its reciprocal, 8/1!", "Step 2: Multiply by reciprocal"),
                step("(3/4) × (8/1) = 24 / 4", "Multiply tops (3 × 8 = 24) and bottoms (4 × 1 = 4).", "Step 3: Multiply straight across"),
                step("24 ÷ 4 = 6  ✓", "Six 1/8-pieces fit inside 3/4 (since 6/8 = 3/4)!", "Rule: Keep • Change • Flip")
            ),
            allowCalculator = false
        ),
        "u2_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Divide Fractions & Mixed Numbers Word Problems",
            ixlUrl = grade6Ixl("divide-fractions-and-mixed-numbers-word-problems"),
            miloTipSpeech = "Put the TOTAL being split up first, convert mixed numbers to improper fractions, and THEN flip the second fraction!",
            watchExampleTitle = "Watch Milo Solve: 4 1/2 ft Cut into 3/4-ft Shelves",
            watchExampleSteps = listOf(
                step("Total ÷ Piece Size  =  4 1/2 ÷ 3/4", "The 4 1/2-foot board is being split up, so 4 1/2 goes FIRST!", "Step 1: Total goes first"),
                step("4 1/2 = 9/2   →   (9/2) ÷ (3/4)", "Convert 4 1/2 to the improper fraction 9/2 before flipping anything.", "Step 2: Improper fraction first"),
                step("(9/2) × (4/3) = 36 / 6", "Keep 9/2, change ÷ to ×, and flip 3/4 to 4/3!", "Step 3: Multiply by reciprocal"),
                step("36 ÷ 6 = 6 shelves  ✓", "Check: 6 shelves × 3/4 ft = 18/4 = 4 1/2 ft!", "Rule: Improper → Keep-Change-Flip")
            ),
            allowCalculator = false
        ),
        "u2_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Add, Subtract, Multiply & Divide Decimals",
            ixlUrl = grade6Ixl("add-subtract-multiply-or-divide-two-decimals"),
            miloTipSpeech = "Never divide by a decimal directly—slide the decimal right the SAME number of places in BOTH numbers!",
            watchExampleTitle = "Watch Milo Divide: 7.2 ÷ 0.12",
            watchExampleSteps = listOf(
                step("7.2 ÷ 0.12", "Our divisor 0.12 has 2 decimal places—let's make it a whole number!", "Step 1: Inspect the divisor"),
                step("0.12 × 100 = 12   |   7.2 × 100 = 720", "Slide BOTH decimals 2 places right! Annex a zero so 7.2 becomes 720.", "Step 2: Shift both equally"),
                step("720 ÷ 12 = 60", "Now it's easy whole-number division: 72 ÷ 12 = 6, so 720 ÷ 12 = 60!", "Step 3: Divide whole numbers"),
                step("7.2 ÷ 0.12 = 60  ✓", "Check: 60 × 0.12 = 7.20 = 7.2!", "Rule: Shift both decimals equally")
            ),
            allowCalculator = false
        ),

        // ================= UNIT 3 =================
        "u3_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Write a Ratio",
            ixlUrl = grade6Ixl("write-a-ratio"),
            miloTipSpeech = "Ratio order is sacred! Circle whether the question asks for Part-to-Part or Part-to-TOTAL before answering!",
            watchExampleTitle = "Watch Milo Write Ratios: 4 Cats & 7 Dogs",
            watchExampleSteps = listOf(
                step("4 cats, 7 dogs", "Read the exact order requested in the question!", "Step 1: Check word order"),
                step("Dogs to Cats  →  7 : 4", "Because 'dogs' was named first, 7 goes first and 4 goes second.", "Step 2: Part-to-Part order"),
                step("Total Animals = 4 + 7 = 11", "When asked for 'cats to ALL animals', add every group to get the whole!", "Step 3: Sum parts for the whole"),
                step("Cats to All Animals  →  4 : 11  ✓", "4 cats out of 11 total animals gives 4:11 (or 4/11)!", "Rule: Add parts for Part-to-Whole")
            )
        ),
        "u3_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Identify Equivalent Ratios",
            ixlUrl = grade6Ixl("identify-equivalent-ratios"),
            miloTipSpeech = "Equivalent ratios ONLY multiply or divide both sides by the same number—never add or subtract!",
            watchExampleTitle = "Watch Milo Scale: 3 : 5 = 18 : ?",
            watchExampleSteps = listOf(
                step("3 : 5  =  18 : ?", "Look at the matching first positions: 3 scaled up to 18.", "Step 1: Align matching parts"),
                step("18 ÷ 3 = 6  (Scale Factor = ×6)", "3 multiplied by 6 makes 18!", "Step 2: Find the multiplier"),
                step("5 × 6 = 30", "Multiply the second part by the EXACT same factor of 6.", "Step 3: Scale both parts equally"),
                step("3 : 5  =  18 : 30  ✓", "Both simplify to 3:5—same exact mixture!", "Rule: Multiply/divide both sides equally")
            )
        ),
        "u3_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Ratio Tables",
            ixlUrl = grade6Ixl("ratio-tables"),
            miloTipSpeech = "When 6 doesn't multiply cleanly into 10, divide down to a friendly 'bridge' like 2 first, then multiply up!",
            watchExampleTitle = "Watch Milo Use a Bridge: 6 Laps in 15 Min → 10 Laps",
            watchExampleSteps = listOf(
                step("6 laps : 15 min  →  10 laps : ? min", "6 doesn't multiply evenly into 10, so let's scale DOWN to a bridge first!", "Step 1: Spot need for a bridge"),
                step("(6 ÷ 3) : (15 ÷ 3)  →  2 laps : 5 min", "Dividing both by 3 gives a super clean bridge: 2 laps take 5 minutes!", "Step 2: Divide to a friendly bridge"),
                step("2 laps × 5 = 10 laps   |   5 min × 5 = 25 min", "Now 2 multiplies cleanly by 5 to reach 10 laps!", "Step 3: Scale up to target"),
                step("10 laps take 25 minutes  ✓", "Scale down, then scale up—works on every tricky ratio table!", "Rule: Bridge down (÷), then scale up (×)")
            )
        ),
        "u3_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Tape Diagrams & Ratio Word Problems",
            ixlUrl = grade6Ixl("use-tape-diagrams-to-solve-ratio-word-problems"),
            miloTipSpeech = "Draw tape boxes! ADD boxes when given the TOTAL, and SUBTRACT boxes when given 'how many MORE'!",
            watchExampleTitle = "Watch Milo Crack a Tape Problem: Ratio 5:2, 24 More Mystery Books",
            watchExampleSteps = listOf(
                step("Mystery : [□][□][□][□][□]   Sci-Fi : [□][□]", "Draw 5 equal boxes for Mystery and 2 equal boxes for Sci-Fi.", "Step 1: Draw equal tape boxes"),
                step("Extra boxes = 5 − 2 = 3 boxes = 24 books", "24 MORE Mystery books sit inside those 3 extra boxes!", "Step 2: Match extra boxes to difference"),
                step("1 box = 24 ÷ 3 = 8 books", "Divide 24 by 3 so every single box holds 8 books!", "Step 3: Find value of 1 box"),
                step("Total = (5 + 2) boxes × 8 = 56 books  ✓", "7 boxes total × 8 books/box = 56 books altogether!", "Rule: Find 1 box first!")
            )
        ),

        // ================= UNIT 4 =================
        "u4_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Unit Rates",
            ixlUrl = grade6Ixl("unit-rates"),
            miloTipSpeech = "For best-buy price checks, ALWAYS divide Dollars ÷ Quantity to find the cost of 1 single item!",
            watchExampleTitle = "Watch Milo Compare Deals: 6 for $4.50 vs. 8 for $5.60",
            watchExampleSteps = listOf(
                step("Deal A: $4.50 ÷ 6 bars", "Divide dollars by bars to get Deal A's price for 1 bar.", "Step 1: Dollars ÷ Quantity"),
                step("Deal A = $0.75 per bar", "$4.50 ÷ 6 = $0.75 per single granola bar.", "Step 2: Unit price A"),
                step("Deal B: $5.60 ÷ 8 bars = $0.70 per bar", "Now divide Deal B: $5.60 ÷ 8 = $0.70 per bar!", "Step 3: Unit price B"),
                step("$0.70 < $0.75  →  Deal B wins!  ✓", "Deal B saves 5 cents on every bar—lower unit price wins!", "Rule: Lower $/unit = Better Buy")
            )
        ),
        "u4_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Convert Between Percents, Fractions, and Decimals",
            ixlUrl = grade6Ixl("convert-between-percents-fractions-and-decimals"),
            miloTipSpeech = "'Percent' means 'out of 100'! Slide the decimal 2 spots right for %, or divide Top ÷ Bottom on any fraction!",
            watchExampleTitle = "Watch Milo Convert: 7/8 to a Percent",
            watchExampleSteps = listOf(
                step("7 / 8  =  7 ÷ 8", "8 doesn't divide evenly into 100, so divide numerator 7 by denominator 8!", "Step 1: Divide top ÷ bottom"),
                step("7.000 ÷ 8 = 0.875", "8×8=64 (rem 6), 8×7=56 (rem 4), 8×5=40 → 0.875!", "Step 2: Decimal form"),
                step("0.875 × 100  →  shift 2 places right", "Multiply the decimal by 100 to express 'per 100'.", "Step 3: Decimal × 100"),
                step("7/8 = 87.5%  ✓", "Quick sanity check: 7/8 is just under 1 whole (100%), so 87.5% makes total sense!", "Rule: Fraction → Decimal → ×100%")
            )
        ),
        "u4_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Percents of Numbers & Money Amounts",
            ixlUrl = grade6Ixl("percents-of-numbers-and-money-amounts"),
            miloTipSpeech = "Ask: 'Do I know the WHOLE, or am I hunting for the WHOLE?' Multiply to find the part; divide by the decimal % to find the whole!",
            watchExampleTitle = "Watch Milo Find the Whole: 24 Students Is 40% of Band",
            watchExampleSteps = listOf(
                step("Part = 24   |   Percent = 40%   |   Whole = ?", "24 is only 40% of the band—so the whole band MUST be larger than 24!", "Step 1: Identify Part vs. Whole"),
                step("40% = 24  →  (÷4)  →  10% = 6 students", "Divide both by 4: every 10% slice of the band holds 6 students!", "Step 2: Scale to 10% benchmark"),
                step("10% × 10 = 100%   →   6 × 10 = 60", "Multiply 10% by 10 to get 100% of the band!", "Step 3: Scale 10% to 100%"),
                step("Whole Band = 60 students  ✓", "Check: 0.40 × 60 = 24 students!", "Rule: Whole = Part ÷ (% ÷ 100)")
            )
        ),
        "u4_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Convert and Compare Customary Units",
            ixlUrl = grade6Ixl("convert-and-compare-customary-units"),
            miloTipSpeech = "Going from BIG units to SMALL units makes MORE pieces (multiply)! Small to big groups them up (divide)!",
            watchExampleTitle = "Watch Milo Convert: 3.5 Pounds to Ounces",
            watchExampleSteps = listOf(
                step("3.5 lb  →  ? oz   (1 lb = 16 oz)", "Pounds are larger than ounces, so 3.5 lb holds MORE than 3.5 ounces—multiply!", "Step 1: Big → Small = Multiply"),
                step("Split 3.5 = 3 lb + 0.5 lb", "Mental-math shortcut: convert the 3 whole pounds and the half pound separately!", "Step 2: Split whole & decimal"),
                step("3 × 16 = 48 oz   |   0.5 × 16 = 8 oz", "3 lb is 48 oz, and half a pound is 8 oz.", "Step 3: Multiply by unit ratio 16"),
                step("48 + 8 = 56 ounces  ✓", "3.5 pounds equals 56 ounces!", "Rule: Multiply big→small, divide small→big")
            )
        ),

        // ================= UNIT 5 =================
        "u5_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Evaluate Powers",
            ixlUrl = grade6Ixl("evaluate-powers"),
            miloTipSpeech = "An exponent counts copies multiplied together: 2⁴ is 2×2×2×2 = 16, NEVER 2×4!",
            watchExampleTitle = "Watch Milo Evaluate: (0.4)² and 5³",
            watchExampleSteps = listOf(
                step("(0.4)² = 0.4 × 0.4", "Multiply 0.4 by itself—watch the decimal places!", "Step 1: Expand repeated base"),
                step("4 × 4 = 16  (2 decimal places)  →  0.16", "1 place + 1 place = 2 decimal places, so (0.4)² = 0.16 (not 1.6!).", "Step 2: Count total decimal places"),
                step("5³ = 5 × 5 × 5", "Now expand 5³ as three 5s multiplied together.", "Step 3: Expand cube"),
                step("25 × 5 = 125  ✓", "5 × 5 = 25, and 25 × 5 = 125!", "Rule: Base multiplies by itself")
            ),
            allowCalculator = false
        ),
        "u5_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Evaluate Numerical Expressions (PEMDAS)",
            ixlUrl = grade6Ixl("evaluate-numerical-expressions-involving-whole-numbers"),
            miloTipSpeech = "Multiplication does NOT beat division—they tie! Always sweep × and ÷ from LEFT to RIGHT!",
            watchExampleTitle = "Watch Milo Sweep PEMDAS: 40 − 2³ × 4 + 6",
            watchExampleSteps = listOf(
                step("40 − 2³ × 4 + 6", "No parentheses here, so Exponents go first: 2³ = 8!", "Step 1: Exponents first"),
                step("40 − 8 × 4 + 6", "Next comes Multiplication before subtraction/addition: 8 × 4 = 32.", "Step 2: Multiply & Divide (L→R)"),
                step("40 − 32 + 6", "Careful! − and + tie in rank, so go strictly LEFT to RIGHT!", "Step 3: Add & Subtract (L→R)"),
                step("8 + 6 = 14  ✓", "40 − 32 = 8, then 8 + 6 = 14!", "Rule: () → xⁿ → ×/÷ (L→R) → +/− (L→R)")
            ),
            allowCalculator = false
        ),
        "u5_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Evaluate Variable Expressions",
            ixlUrl = grade6Ixl("evaluate-variable-expressions-with-whole-numbers"),
            miloTipSpeech = "Watch turn-around words! '9 less than 4m' means start with 4m and subtract 9 at the end: 4m − 9!",
            watchExampleTitle = "Watch Milo Evaluate: 2k² + 5 when k = 3",
            watchExampleSteps = listOf(
                step("2k² + 5   (substitute k = 3)", "Put parentheses around the substituted number: 2(3)² + 5.", "Step 1: Substitute in parentheses"),
                step("2(9) + 5", "Follow PEMDAS! Square 3 FIRST (3² = 9)—don't multiply 2×3 first!", "Step 2: Exponent before coefficient"),
                step("18 + 5", "Now multiply the coefficient 2 by 9 to get 18.", "Step 3: Multiply"),
                step("18 + 5 = 23  ✓", "Add 5 last to get 23!", "Rule: Square variable before multiplying")
            )
        ),
        "u5_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Multiply Using the Distributive Property",
            ixlUrl = grade6Ixl("multiply-using-the-distributive-property"),
            miloTipSpeech = "Multiply the outside number by EVERY term inside parentheses—and never merge x-terms with plain constants!",
            watchExampleTitle = "Watch Milo Simplify: 4(2x + 3) + 5x",
            watchExampleSteps = listOf(
                step("4(2x + 3) + 5x", "First unlock the parentheses by multiplying 4 into BOTH 2x and +3!", "Step 1: Distribute across parentheses"),
                step("8x + 12 + 5x", "4 × 2x = 8x and 4 × 3 = 12 (never leave it as +3!).", "Step 2: Check second term got multiplied"),
                step("(8x + 5x) + 12", "Group the matching x-terms together; 12 has no x so it stays separate.", "Step 3: Group like terms"),
                step("13x + 12  ✓", "8x + 5x = 13x, giving 13x + 12! Stop here—13x and 12 aren't like terms.", "Rule: Only combine matching variable powers")
            )
        ),

        // ================= UNIT 6 =================
        "u6_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Solve One-Step Addition & Subtraction Equations",
            ixlUrl = grade6Ixl("solve-one-step-addition-and-subtraction-equations-with-whole-numbers"),
            miloTipSpeech = "Do the OPPOSITE operation to BOTH sides to keep the scale balanced, then plug your answer back in!",
            watchExampleTitle = "Watch Milo Balance: n − 14 = 29",
            watchExampleSteps = listOf(
                step("n − 14 = 29", "14 is being subtracted from n. What undoes subtraction? Addition!", "Step 1: Spot inverse operation"),
                step("n − 14 + 14 = 29 + 14", "Add 14 to BOTH sides so the equation stays perfectly balanced.", "Step 2: Do the same to both sides"),
                step("n = 43", "−14 + 14 cancels to 0 on the left, and 29 + 14 = 43 on the right!", "Step 3: Simplify"),
                step("Check: 43 − 14 = 29  ✓", "Plug 43 back in—both sides equal 29, 100% verified!", "Rule: Undo −a with +a on both sides")
            )
        ),
        "u6_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Solve One-Step Multiplication & Division Equations",
            ixlUrl = grade6Ixl("solve-one-step-multiplication-and-division-equations-with-whole-numbers"),
            miloTipSpeech = "Undo multiplication by dividing, undo division by multiplying, and undo a fraction coefficient by multiplying by its reciprocal!",
            watchExampleTitle = "Watch Milo Solve: (3/4)k = 18",
            watchExampleSteps = listOf(
                step("(3/4)k = 18", "k is multiplied by the fraction 3/4. Let's clear 3/4 in one clean move!", "Step 1: Inspect coefficient"),
                step("(4/3) · (3/4)k = 18 · (4/3)", "Multiply BOTH sides by the reciprocal 4/3!", "Step 2: Multiply both sides by reciprocal"),
                step("1k = (18 ÷ 3) × 4 = 6 × 4", "On the left (4/3)(3/4) = 1. On the right, 18 ÷ 3 = 6, times 4 = 24!", "Step 3: Cancel & compute"),
                step("k = 24   (Check: 3/4 of 24 = 18 ✓)", "Plug 24 back in: three-fourths of 24 is 18!", "Rule: Multiply by reciprocal b/a")
            )
        ),
        "u6_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Graph Inequalities on Number Lines",
            ixlUrl = grade6Ixl("graph-inequalities-on-number-lines"),
            miloTipSpeech = "Open circle ○ for < or >, Closed circle ● for ≤ or ≥! 'At least' means ≥ and 'at most' means ≤!",
            watchExampleTitle = "Watch Milo Solve & Graph: x + 5 ≤ 3",
            watchExampleSteps = listOf(
                step("x + 5 ≤ 3", "Isolate x just like a one-step equation: subtract 5 from both sides!", "Step 1: Undo +5 on both sides"),
                step("x ≤ 3 − 5   →   x ≤ −2", "3 minus 5 lands at −2 on the number line.", "Step 2: Find boundary −2"),
                step("Closed Circle ● at −2", "Because ≤ has the 'or equal to' bar, −2 IS included—fill the circle in!", "Step 3: ≤ or ≥ uses Closed ●"),
                step("Shade Left ← from −2  ✓", "All numbers less than −2 (−3, −4, −5...) sit to the LEFT!", "Rule: Test a shaded point (−3 + 5 ≤ 3 ✓)")
            )
        ),
        "u6_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Identify Independent & Dependent Variables",
            ixlUrl = grade6Ixl("identify-independent-and-dependent-variables-word-problems"),
            miloTipSpeech = "Independent x is the CAUSE you control; Dependent y is the EFFECT! Always test your rule on EVERY row of a table!",
            watchExampleTitle = "Watch Milo Match a Table: (2, 12), (4, 24), (7, 42)",
            watchExampleSteps = listOf(
                step("Row 1: x = 2, y = 12", "From 2 to 12 could be '+ 10' OR '× 6'—never guess from Row 1 alone!", "Step 1: Check Row 1 candidates"),
                step("Row 2: x = 4, y = 24   (4 + 10 = 14 ✗, 4 × 6 = 24 ✓)", "Test Row 2! Adding 10 fails, while multiplying by 6 works!", "Step 2: Eliminate false rule on Row 2"),
                step("Row 3: x = 7, y = 42   (7 × 6 = 42 ✓)", "Confirm on Row 3: 7 × 6 = 42!", "Step 3: Confirm across all rows"),
                step("Equation: y = 6x  ✓", "Input x is independent and output y = 6x is dependent!", "Rule: Test every row in the table")
            )
        ),

        // ================= UNIT 7 =================
        "u7_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Area of Triangles",
            ixlUrl = grade6Ixl("area-of-triangles"),
            miloTipSpeech = "Always use the PERPENDICULAR height (at the 90° box), NEVER the slanted side—and don't forget ÷ 2 on triangles!",
            watchExampleTitle = "Watch Milo Find Triangle Area: Base 12 cm, Height 7 cm, Slant 9 cm",
            watchExampleSteps = listOf(
                step("b = 12 cm,  h = 7 cm   (ignore slanted 9 cm!)", "Cross out the 9 cm decoy! Height must meet the base at a 90° right angle.", "Step 1: Pick perpendicular height"),
                step("A = 1/2 × b × h", "A triangle is exactly half of a parallelogram with the same base and height.", "Step 2: Triangle formula"),
                step("A = 1/2 × 12 × 7 = 6 × 7", "Half of 12 is 6, and 6 × 7 = 42!", "Step 3: Multiply"),
                step("Area = 42 cm²  ✓", "Include square units (cm²) for 2D area!", "Rule: A = (b × h) ÷ 2")
            )
        ),
        "u7_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Area of Compound Figures",
            ixlUrl = grade6Ixl("area-of-compound-figures"),
            miloTipSpeech = "For trapezoids, add the two PARALLEL bases first, take half, then multiply by height! For L-shapes, slice into rectangles!",
            watchExampleTitle = "Watch Milo Solve a Trapezoid: Bases 8 in & 14 in, Height 5 in",
            watchExampleSteps = listOf(
                step("A = 1/2 × (b₁ + b₂) × h", "b₁ = 8 and b₂ = 14 are the two parallel sides, separated by height 5.", "Step 1: Identify parallel bases"),
                step("b₁ + b₂ = 8 + 14 = 22", "Add the two parallel bases inside parentheses first!", "Step 2: Sum the bases"),
                step("1/2 × 22 = 11", "Take half of 22—that's 11 (the average width of the trapezoid!).", "Step 3: Take half"),
                step("11 × 5 = 55 in²  ✓", "Multiply by perpendicular height 5 to get 55 square inches!", "Rule: Average bases × height")
            )
        ),
        "u7_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Surface Area of Cubes & Rectangular Prisms",
            ixlUrl = grade6Ixl("surface-area-of-cubes-and-rectangular-prisms"),
            miloTipSpeech = "Unfold the 3D shape in your head and count faces! Closed box = 6 faces; square pyramid = 1 square + 4 triangles!",
            watchExampleTitle = "Watch Milo Unfold: 5 in × 3 in × 4 in Gift Box",
            watchExampleSteps = listOf(
                step("Top/Bottom: 5 × 3 = 15   (×2 = 30)", "Find the top rectangle (15) and double it for the matching bottom!", "Step 1: Top & Bottom pair"),
                step("Front/Back: 5 × 4 = 20   (×2 = 40)", "Front rectangle is 20; double it for the matching back!", "Step 2: Front & Back pair"),
                step("Left/Right: 3 × 4 = 12   (×2 = 24)", "Side rectangle is 12; double it for the opposite side!", "Step 3: Left & Right pair"),
                step("SA = 30 + 40 + 24 = 94 in²  ✓", "Sum all 6 faces: 94 square inches!", "Rule: SA = 2(lw + lh + wh)")
            )
        ),
        "u7_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Volume with Fractional Side Lengths",
            ixlUrl = grade6Ixl("volume-of-cubes-and-rectangular-prisms-with-fractional-side-lengths"),
            miloTipSpeech = "V = l × w × h works for fractions too! And remember: EIGHT 1/2-unit cubes fit inside every 1 cubic unit!",
            watchExampleTitle = "Watch Milo Pack 1/2-in Cubes into a 3 in × 2 in × 1.5 in Box",
            watchExampleSteps = listOf(
                step("Length 3 in ÷ 1/2 in = 6 cubes", "Count how many 1/2-inch cubes line up along the 3-inch edge: 6!", "Step 1: Cubes along length"),
                step("Width 2 in ÷ 1/2 in = 4 cubes", "Along the 2-inch width, four 1/2-inch cubes fit!", "Step 2: Cubes along width"),
                step("Height 1.5 in ÷ 1/2 in = 3 layers", "Along the 1.5-inch height, 3 layers stack up!", "Step 3: Cubes along height"),
                step("Total = 6 × 4 × 3 = 72 cubes  ✓", "Or find V = 3×2×1.5 = 9 in³, then 9 × 8 = 72 cubes!", "Rule: 8 half-unit cubes per 1 unit³")
            )
        ),

        // ================= UNIT 8 (NO CALCULATOR FLUENCY) =================
        "u8_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Understanding Integers",
            ixlUrl = grade6Ixl("understanding-integers"),
            miloTipSpeech = "Always anchor at 0 first! Below sea level, withdrawals, debits, and strokes under par are negative (−)!",
            watchExampleTitle = "Watch Milo Translate Real-World Integers",
            watchExampleSteps = listOf(
                step("Sea Level = 0 ft", "Zero is the exact water surface—neither above nor below!", "Step 1: Define 0"),
                step("28 ft BELOW sea level  →  −28", "Diving below 0 goes in the negative direction: −28.", "Step 2: Below = Negative"),
                step("$45 Deposit  →  +45   |   $20 Debit  →  −20", "Deposits add money (+), while debits deduct money (−).", "Step 3: Credits vs. Debits"),
                step("$0 Change = No deposit, no withdrawal  ✓", "0 always means staying right at the starting reference!", "Rule: 0 = Reference point")
            ),
            allowCalculator = false
        ),
        "u8_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Integers on Number Lines",
            ixlUrl = grade6Ixl("integers-on-number-lines"),
            miloTipSpeech = "Count AWAY from 0 on the negative side: −2.5 sits between −2 and −3, and −(−a) flips right back to +a!",
            watchExampleTitle = "Watch Milo Plot −2.5 and Its Opposite",
            watchExampleSteps = listOf(
                step("Start at 0  →  move 2.5 units LEFT", "Negative numbers count leftward away from 0.", "Step 1: Move left from 0"),
                step("Pass −2, halfway to −3  →  −2.5", "−2.5 sits right in the middle between −2 and −3!", "Step 2: Between −3 and −2"),
                step("Opposite of −2.5  =  +2.5", "Mirror across 0 to the exact same distance on the right: +2.5.", "Step 3: Mirror across 0"),
                step("−(−2.5) = 2.5  ✓", "The opposite of the opposite brings you right back home!", "Rule: −(−a) = a")
            ),
            allowCalculator = false
        ),
        "u8_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Compare & Order Rational Numbers",
            ixlUrl = grade6Ixl("compare-and-order-rational-numbers"),
            miloTipSpeech = "On a number line, RIGHT is ALWAYS greater! −2 is greater than −9 because −2 sits closer to 0!",
            watchExampleTitle = "Watch Milo Compare: −3/5 vs. −4/5",
            watchExampleSteps = listOf(
                step("−3/5 = −0.6   and   −4/5 = −0.8", "Convert fractions to decimals so they're super easy to picture!", "Step 1: Convert to decimals"),
                step("Plot from 0:  ... −0.8 ... −0.6 ... 0", "Moving left from 0 hits −0.6 FIRST, then −0.8 further left.", "Step 2: Locate on number line"),
                step("−0.6 is to the RIGHT of −0.8", "Whichever number sits further RIGHT is ALWAYS greater!", "Step 3: Right = Greater"),
                step("−3/5 > −4/5  ✓", "Think temperature: −0.6° is warmer than −0.8°!", "Rule: Closer to 0 on negative side = Greater")
            ),
            allowCalculator = false
        ),
        "u8_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Absolute Value & Opposite Integers",
            ixlUrl = grade6Ixl("absolute-value-and-opposite-integers"),
            miloTipSpeech = "Absolute value |x| is distance from 0 (never negative!)—unless a minus sign is waiting OUTSIDE the bars like −|8|!",
            watchExampleTitle = "Watch Milo Solve: |−14| + |6| vs. −|−8|",
            watchExampleSteps = listOf(
                step("|−14| = 14   and   |6| = 6", "Treat | | bars like grouping symbols first: find each distance from 0!", "Step 1: Evaluate inside | | bars"),
                step("|−14| + |6| = 14 + 6 = 20", "Add the two positive distances to get 20.", "Step 2: Add distances"),
                step("Now watch −|−8|:  first |−8| = 8", "Inside the bars, |−8| becomes positive 8.", "Step 3: Inside bars first"),
                step("Apply outer minus:  −(8) = −8  ✓", "The minus sign OUTSIDE stays outside, giving −8!", "Rule: Inside | | is ≥ 0; outer − flips after")
            ),
            allowCalculator = false
        ),

        // ================= UNIT 9 =================
        "u9_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Graph Points on a Coordinate Plane",
            ixlUrl = grade6Ixl("graph-points-on-a-coordinate-plane"),
            miloTipSpeech = "Crawl horizontally (x) BEFORE you climb vertically (y)! And draw a giant counterclockwise 'C' for Quadrants I → II → III → IV!",
            watchExampleTitle = "Watch Milo Plot (−3, 4) & Name Its Quadrant",
            watchExampleSteps = listOf(
                step("Start at Origin (0, 0)", "Every ordered pair (x, y) begins right at the center (0, 0).", "Step 1: Start at (0, 0)"),
                step("x = −3  →  move 3 units LEFT", "First number x controls left/right: negative moves LEFT!", "Step 2: Horizontal x first"),
                step("y = +4  →  move 4 units UP", "Second number y controls up/down: positive moves UP!", "Step 3: Vertical y second"),
                step("(−3, 4) lands in Quadrant II  ✓", "Top-left is (−, +), which is Quadrant II!", "Rule: (x, y) = (Left/Right, Up/Down)")
            )
        ),
        "u9_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Reflect a Point Over an Axis",
            ixlUrl = grade6Ixl("reflect-a-point-over-an-axis"),
            miloTipSpeech = "Best memory trick ever: KEEP the coordinate of the axis you jump across, and FLIP the other coordinate's sign!",
            watchExampleTitle = "Watch Milo Reflect (−4, 7) Across Each Axis",
            watchExampleSteps = listOf(
                step("Start at P(−4, 7)", "Let's see what happens across the x-axis vs. the y-axis!", "Step 1: Inspect (x, y)"),
                step("Across x-axis  →  KEEP x (−4), flip y  →  (−4, −7)", "Jumping vertically over the x-axis keeps x = −4 and flips 7 to −7!", "Step 2: Across x → (x, −y)"),
                step("Across y-axis  →  KEEP y (7), flip x  →  (4, 7)", "Jumping horizontally over the y-axis keeps y = 7 and flips −4 to +4!", "Step 3: Across y → (−x, y)"),
                step("Across BOTH axes  →  (4, −7)  ✓", "Reflecting across both axes flips BOTH signs!", "Rule: Keep named axis, flip the other")
            )
        ),
        "u9_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Distance Between Two Points",
            ixlUrl = grade6Ixl("distance-between-two-points"),
            miloTipSpeech = "Opposite sides of an axis (different signs)? ADD absolute values! Same side (same signs)? SUBTRACT absolute values!",
            watchExampleTitle = "Watch Milo Find Distance: (−4, 6) to (5, 6)",
            watchExampleSteps = listOf(
                step("(−4, 6) and (5, 6)  →  y = 6 matches!", "Ignore the matching 6s—we're measuring horizontal distance from −4 to +5.", "Step 1: Ignore matching coordinate"),
                step("−4 is LEFT of y-axis; +5 is RIGHT of y-axis", "Different signs mean the segment crosses 0 (the y-axis)!", "Step 2: Check same vs. opposite sides"),
                step("|−4| + |5| = 4 + 5", "4 steps to reach 0, plus 5 more steps past 0!", "Step 3: Add absolute values"),
                step("Distance = 9 units  ✓", "If signs had been the same (like −9 and −2), we'd subtract 9 − 2 = 7!", "Rule: Different signs ADD, same signs SUBTRACT")
            )
        ),

        // ================= UNIT 10 =================
        "u10_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Identify Statistical Questions",
            ixlUrl = grade6Ixl("identify-statistical-questions"),
            miloTipSpeech = "Statistical questions expect DIFFERENT answers from person to person—and skewness is named after the LONG TAIL!",
            watchExampleTitle = "Watch Milo Read a Quiz Score Histogram",
            watchExampleSteps = listOf(
                step("Bins: 60–69 (2), 70–79 (5), 80–89 (9), 90–99 (6)", "Each bar's height tells how many students landed in that score interval.", "Step 1: Read bin frequencies"),
                step("Total Students = 2 + 5 + 9 + 6 = 22", "Add ALL bar heights to get the total number of students surveyed!", "Step 2: Sum heights for total n"),
                step("'At least 80' = (80–89) + (90–99) = 9 + 6", "'At least 80' means 80 or higher—grab every bin from 80 upward!", "Step 3: Combine matching bins"),
                step("15 students scored ≥ 80  ✓", "Note: we know 6 scored 90–99, though not the exact highest single score!", "Rule: Add matching interval heights")
            )
        ),
        "u10_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Calculate Mean, Median, Mode, and Range",
            ixlUrl = grade6Ixl("calculate-mean-median-mode-and-range"),
            miloTipSpeech = "ALWAYS sort numbers from least to greatest before touching the median—and pick Median when an outlier skews the data!",
            watchExampleTitle = "Watch Milo Find Mean & Median: 82, 95, 74, 88, 90, 78",
            watchExampleSteps = listOf(
                step("Sort first!  74, 78, 82, 88, 90, 95", "Never pick the middle of an unsorted list—sort least to greatest first!", "Step 1: Sort least → greatest"),
                step("Two middle values (3rd & 4th): 82 and 88", "With 6 numbers, TWO numbers share the middle!", "Step 2: Locate middle pair"),
                step("Median = (82 + 88) ÷ 2 = 85", "Halfway between 82 and 88 is 85.", "Step 3: Average middle two"),
                step("Range = 95 − 74 = 21  ✓", "Max minus Min gives a range of 21 points!", "Rule: Sort first for Median!")
            )
        ),
        "u10_l3" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Box Plots",
            ixlUrl = grade6Ixl("box-plots"),
            miloTipSpeech = "Each of the 4 box-plot sections holds 25% of the data, and the box itself (Q3 − Q1) holds the middle 50%!",
            watchExampleTitle = "Watch Milo Find Quartiles & IQR: 2, 4, 5, 7, 9, 10, 12",
            watchExampleSteps = listOf(
                step("2, 4, 5, [7], 9, 10, 12   →   Median = 7", "With 7 sorted numbers, the 4th number (7) is the exact median!", "Step 1: Find overall Median"),
                step("Lower half (2, 4, 5)  →  Q1 = 4", "Exclude the middle 7! The median of the lower 3 numbers is Q1 = 4.", "Step 2: Median of lower half = Q1"),
                step("Upper half (9, 10, 12)  →  Q3 = 10", "The median of the upper 3 numbers is Q3 = 10.", "Step 3: Median of upper half = Q3"),
                step("IQR = Q3 − Q1 = 10 − 4 = 6  ✓", "The middle 50% of the data spans 6 units!", "Rule: IQR = Q3 − Q1")
            )
        ),
        "u10_l4" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Calculate Mean Absolute Deviation",
            ixlUrl = grade6Ixl("calculate-mean-absolute-deviation"),
            miloTipSpeech = "MAD is just 'Average of the Average Distances': (1) Mean, (2) Positive distances from Mean, (3) Average those distances!",
            watchExampleTitle = "Watch Milo Compute MAD: 2, 4, 6, 8",
            watchExampleSteps = listOf(
                step("Mean = (2 + 4 + 6 + 8) ÷ 4 = 5", "First find the mean of the 4 numbers: 20 ÷ 4 = 5.", "Step 1: Find the Mean"),
                step("Distances from 5:  |2−5|=3, |4−5|=1, |6−5|=1, |8−5|=3", "Find how far each number sits from 5 (always positive!).", "Step 2: Positive distances |x − mean|"),
                step("Sum of distances = 3 + 1 + 1 + 3 = 8", "Add all 4 distances together.", "Step 3: Sum the distances"),
                step("MAD = 8 ÷ 4 = 2  ✓", "Divide by 4 numbers: on average, values sit 2 units from the mean!", "Rule: Smaller MAD = More Consistent")
            )
        ),

        // ================= UNIT 11 =================
        "u11_l1" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Multi-Step Word Problems",
            ixlUrl = grade6Ixl("multi-step-word-problems"),
            miloTipSpeech = "On 2-point Milestones items, write down your Step 1 number before jumping to Step 2—and check that Part B fits Part A!",
            watchExampleTitle = "Watch Milo Solve a 2-Step GMAS Discount + Tax Item",
            watchExampleSteps = listOf(
                step("$50 shoes at 20% off  →  Discount = 0.20 × $50 = $10", "Step 1: Find the dollar discount first ($10 off).", "Step 1: Compute discount"),
                step("Sale Price = $50 − $10 = $40", "Subtract the discount to get the pre-tax sale price: $40.", "Step 2: Subtract for sale price"),
                step("Add $2.40 tax  →  $40 + $2.40", "Sales tax is added AFTER the discount is taken!", "Step 3: Add tax to sale price"),
                step("Final Total = $42.40  ✓", "Sanity check: $42.40 is less than $50, as expected on a 20% sale!", "Rule: Discount subtracts, tax adds")
            )
        ),
        "u11_l2" to LessonCoachEnrichment(
            ixlSkillName = "IXL 6th Grade: Coordinate & Ratio Word Problems",
            ixlUrl = grade6Ixl("solve-word-problems-by-finding-two-equivalent-ratios"),
            miloTipSpeech = "Check 3D wording carefully: painting/wrapping = Surface Area (check for open tops!), filling/packing = Volume!",
            watchExampleTitle = "Watch Milo Solve a Coordinate Mural Cost Problem",
            watchExampleSteps = listOf(
                step("Corners: (−3, 4), (5, 4), (5, −2), (−3, −2)", "First find horizontal width and vertical height from the coordinates!", "Step 1: Read coordinates"),
                step("Width = |−3| + |5| = 8 ft   |   Height = |4| + |−2| = 6 ft", "Both cross an axis, so add absolute values: 8 ft by 6 ft.", "Step 2: Find side lengths"),
                step("Area = 8 × 6 = 48 sq ft", "Multiply width × height for the mural's area.", "Step 3: Compute area"),
                step("Cost = 48 × $0.50 = $24.00  ✓", "At $0.50 per sq ft, priming all 48 sq ft costs $24.00!", "Rule: Grid → Sides → Area → Cost")
            )
        )
    )

    fun applyToLesson(lesson: LessonSpec): LessonSpec {
        val enrichment = byLessonId[lesson.id]
        return if (enrichment != null) {
            val allowCalc = enrichment.allowCalculator
            lesson.copy(
                ixlSkillName = enrichment.ixlSkillName,
                ixlUrl = enrichment.ixlUrl,
                miloTipSpeech = enrichment.miloTipSpeech,
                watchExampleTitle = enrichment.watchExampleTitle,
                watchExampleSteps = enrichment.watchExampleSteps,
                allowCalculator = allowCalc,
                pretestQuestions = lesson.pretestQuestions.map { it.copy(allowCalculator = allowCalc) },
                guidedQuestion = lesson.guidedQuestion.copy(allowCalculator = allowCalc),
                practiceQuestions = lesson.practiceQuestions.map { it.copy(allowCalculator = allowCalc) }
            )
        } else {
            val watch = lesson.watchExampleSteps.ifEmpty {
                lesson.teachSteps.mapIndexed { idx, ts ->
                    WatchExampleStep(
                        mathLine = ts.highlightFormula ?: lesson.standardCode,
                        coachSpeech = ts.body,
                        highlightNote = "Concept ${idx + 1}: ${ts.headline}"
                    )
                }.let { base ->
                    if (base.size >= 3) base else base + WatchExampleStep(
                        mathLine = "${lesson.guidedQuestion.prompt} → ${lesson.guidedQuestion.correctAnswer}",
                        coachSpeech = lesson.guidedQuestion.hint1,
                        highlightNote = "Guided Check"
                    )
                }
            }
            val allowCalc = lesson.allowCalculator
            lesson.copy(
                ixlSkillName = lesson.ixlSkillName.ifBlank { "IXL: ${lesson.title}" },
                miloTipSpeech = lesson.miloTipSpeech.ifBlank {
                    "Take your time, check units carefully, and verify your answer step by step!"
                },
                watchExampleTitle = lesson.watchExampleTitle.ifBlank { "Watch Milo Solve: ${lesson.title}" },
                watchExampleSteps = watch,
                pretestQuestions = lesson.pretestQuestions.map { it.copy(allowCalculator = it.allowCalculator && allowCalc) },
                guidedQuestion = lesson.guidedQuestion.copy(allowCalculator = lesson.guidedQuestion.allowCalculator && allowCalc),
                practiceQuestions = lesson.practiceQuestions.map { it.copy(allowCalculator = it.allowCalculator && allowCalc) }
            )
        }
    }
}
