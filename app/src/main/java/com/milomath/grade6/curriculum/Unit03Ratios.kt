package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit03Ratios {
    private val D = Domain.NUMERICAL_REASONING

    private val lesson1 = LessonSpec(
        id = "u3_l1",
        unitId = 3,
        orderIndex = 1,
        title = "Part-to-Part & Part-to-Whole Ratios",
        subtitle = "Write ratios in 3 ways and watch exact word order!",
        standardCode = "6.NR.4.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Three Ways to Write Any Ratio—Order Matters!",
                body = "If a kennel has 4 puppies and 7 kittens, the ratio of puppies to kittens can be written 4:7, '4 to 7', or 4/7. Flipping it to 7:4 would describe kittens to puppies!",
                highlightFormula = "4 : 7   |   4 to 7   |   4/7",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "4", "partB" to "7", "labelA" to "Puppies", "labelB" to "Kittens")
            ),
            TeachStep(
                headline = "Part-to-Part vs. Part-to-Whole",
                body = "Add all parts when a question asks for TOTAL! With 4 puppies and 7 kittens, total pets = 4 + 7 = 11. So puppies to ALL pets is 4:11, and kittens to ALL pets is 7:11!",
                highlightFormula = "Part : Part = 4 : 7   |   Part : Whole = 4 : 11",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "4", "partB" to "11", "labelA" to "Puppies", "labelB" to "All Pets")
            )
        ),
        pretestQuestions = listOf(
            mcq("u3_l1_pre1", 3, "u3_l1", "6.NR.4.1", D, "A desk drawer holds 5 blue pens and 8 black pens. What is the ratio of black pens to blue pens?",
                "8:5", listOf("5:8", "8:13", "5:13"),
                "Read the order carefully: BLACK pens first, BLUE pens second!", "8 black to 5 blue → 8:5.",
                listOf("Count black pens first: 8.", "Count blue pens second: 5.", "Ratio of black to blue is 8:5.")),
            mcq("u3_l1_pre2", 3, "u3_l1", "6.NR.4.1", D, "A basket has 3 peaches and 7 apples. What is the ratio of peaches to TOTAL fruit?",
                "3:10", listOf("3:7", "7:10", "10:3"),
                "Total fruit = 3 + 7 = 10.", "3 peaches out of 10 total → 3:10.",
                listOf("Add total fruit: 3 + 7 = 10.", "Write peaches first, total second.", "Ratio is 3:10.")),
            numQ("u3_l1_pre3", 3, "u3_l1", "6.NR.4.1", D, "In a chess club, the ratio of 6th graders to 7th graders is 9:11, with no other grades. If there are 9 sixth graders and 11 seventh graders, how many total members are in the club?", "20",
                "Add the two parts together.", "9 + 11 = 20.",
                listOf("9 sixth graders + 11 seventh graders.", "Add parts: 9 + 11 = 20.", "There are 20 total members."))
        ),
        guidedQuestion = mcq("u3_l1_gq", 3, "u3_l1", "6.NR.4.1", D,
            "Milo's smoothie uses 3 cups of strawberries, 2 cups of bananas, and 4 cups of yogurt. What is the ratio of bananas to TOTAL cups?",
            "2:9", listOf("2:7", "3:9", "9:2"),
            "Add all ingredients first to find total cups: 3 + 2 + 4.",
            "2 cups of bananas to 9 total cups → 2:9!",
            listOf("Total cups = 3 + 2 + 4 = 9.", "Bananas = 2 cups.", "Ratio of bananas to total cups is 2:9."),
            VisualToolType.RATIO_TAPE, mapOf("partA" to "2", "partB" to "9", "labelA" to "Bananas", "labelB" to "Total")),
        practiceQuestions = listOf(
            mcq("u3_l1_p1", 3, "u3_l1", "6.NR.4.1", D, "A parking lot has 11 sedans and 6 trucks. What is the ratio of trucks to sedans?",
                "6:11", listOf("11:6", "6:17", "11:17"),
                "Trucks come first, sedans come second.", "6 trucks to 11 sedans → 6:11.",
                listOf("Identify trucks = 6 and sedans = 11.", "Match the requested order (trucks : sedans).", "The ratio is 6:11.")),
            mcq("u3_l1_p2", 3, "u3_l1", "6.NR.4.1", D, "In a 25-student homeroom, 14 students bring lunch from home and the rest buy school lunch. What is the ratio of students buying school lunch to ALL students?",
                "11:25", listOf("14:25", "11:14", "25:11"),
                "First subtract 25 − 14 to find how many buy school lunch!", "11 buy school lunch out of 25 total.",
                listOf("Students buying lunch = 25 − 14 = 11.", "All students = 25.", "Ratio is 11:25.")),
            mcq("u3_l1_p3", 3, "u3_l1", "6.NR.4.1", D, "If the part-to-whole ratio of wins to total games is 9:13 (with no ties), what is the part-to-part ratio of wins to LOSSES?",
                "9:4", listOf("9:13", "4:9", "9:22"),
                "Out of 13 total games, 9 were wins—subtract 13 − 9 to find losses!", "9 wins to 4 losses → 9:4.",
                listOf("Losses = 13 total − 9 wins = 4 losses.", "Write wins first, losses second.", "Wins to losses = 9:4.")),
            mcq("u3_l1_p4", 3, "u3_l1", "6.NR.4.1", D, "A geometry pattern uses 5 triangles, 3 hexagons, and 7 squares. What is the ratio of squares to triangles?",
                "7:5", listOf("5:7", "7:15", "3:7"),
                "Squares (7) first, triangles (5) second.", "7:5.",
                listOf("Count squares = 7 and triangles = 5.", "Put squares first and triangles second.", "Ratio is 7:5.")),
            numQ("u3_l1_p5", 3, "u3_l1", "6.NR.4.1", D, "In a bag of 18 sour candies, 7 are lemon and the rest are cherry. In the ratio a:18 of cherry candies to total candies, what is a?", "11",
                "Subtract 18 − 7 to find cherry candies.", "18 − 7 = 11.",
                listOf("Total candies = 18; lemon = 7.", "Cherry candies = 18 − 7 = 11.", "Therefore, a = 11."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u3_l2",
        unitId = 3,
        orderIndex = 2,
        title = "Equivalent Ratios & Simplifying",
        subtitle = "Scale both parts multiplicatively—never by adding!",
        standardCode = "6.NR.4.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Scale Up or Simplify Down with Multiplication/Division",
                body = "Multiply or divide BOTH quantities in a ratio by the SAME nonzero number! Dividing 18:24 by GCF(18, 24) = 6 simplifies it to 3:4. Multiplying 3:4 by 5 gives 15:20!",
                highlightFormula = "18 : 24  =  3 : 4  =  15 : 20",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "3", "partB" to "4", "multiplier" to "5")
            ),
            TeachStep(
                headline = "Never Add the Same Number to Both Sides!",
                body = "Adding 2 to both parts of 3:4 gives 5:6, which is NOT equivalent (3/4 = 0.75 vs. 5/6 ≈ 0.83)! Ratios preserve multiplicative relationships only.",
                highlightFormula = "3:4 ≠ 5:6   (Multiply, NEVER add!)",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "3", "partB" to "4", "multiplier" to "2")
            )
        ),
        pretestQuestions = listOf(
            mcq("u3_l2_pre1", 3, "u3_l2", "6.NR.4.1", D, "Simplify the ratio 16:24 to lowest terms.",
                "2:3", listOf("4:6", "8:12", "3:2"),
                "Divide both 16 and 24 by their GCF of 8.", "16 ÷ 8 = 2 and 24 ÷ 8 = 3.",
                listOf("GCF(16, 24) = 8.", "16 ÷ 8 = 2 and 24 ÷ 8 = 3.", "Simplified ratio: 2:3.")),
            numQ("u3_l2_pre2", 3, "u3_l2", "6.NR.4.2", D, "Find x so the ratios are equivalent: 4 : 7 = 20 : x", "35",
                "4 × 5 = 20.", "Multiply 7 × 5!",
                listOf("Scale factor from 4 to 20 is × 5.", "Multiply second term by 5: 7 × 5 = 35.", "x = 35.")),
            mcq("u3_l2_pre3", 3, "u3_l2", "6.NR.4.1", D, "Which ratio is equivalent to 5:3?",
                "25:15", listOf("8:6", "15:25", "10:8"),
                "Multiply both 5 and 3 by the same number (5 × 5 = 25, 3 × 5 = 15).", "Watch the order: 25:15!",
                listOf("Multiply both terms of 5:3 by 5.", "5 × 5 = 25 and 3 × 5 = 15.", "25:15 is equivalent to 5:3."))
        ),
        guidedQuestion = numQ("u3_l2_gq", 3, "u3_l2", "6.NR.4.2", D,
            "Orange paint mixes red and yellow in a 3:5 ratio. If Milo uses 18 drops of red paint, how many drops of yellow paint keep the exact same shade?", "30",
            "What multiplier turns 3 red drops into 18 red drops?",
            "18 ÷ 3 = 6! Multiply 5 yellow drops by 6.",
            listOf("Set up 3 : 5 = 18 : ?.", "Multiplier = 18 ÷ 3 = 6.", "5 × 6 = 30 drops of yellow paint."),
            VisualToolType.RATIO_TAPE, mapOf("partA" to "3", "partB" to "5", "labelA" to "Red", "labelB" to "Yellow", "multiplier" to "6")),
        practiceQuestions = listOf(
            mcq("u3_l2_p1", 3, "u3_l2", "6.NR.4.1", D, "An animal shelter has 14 cats and 21 dogs. What is the SIMPLIFIED ratio of cats to TOTAL animals?",
                "2:5", listOf("2:3", "3:5", "14:35"),
                "Total animals = 14 + 21 = 35.", "Divide both 14 and 35 by 7!",
                listOf("Total animals = 14 + 21 = 35.", "Ratio = 14:35.", "Divide both by GCF 7 → 2:5.")),
            numQ("u3_l2_p2", 3, "u3_l2", "6.NR.4.2", D, "Solve for n in the equivalent ratio: n : 9 = 28 : 36", "7",
                "From 36 down to 9 divides by 4!", "Divide 28 ÷ 4.",
                listOf("Compare second terms: 36 ÷ 4 = 9.", "Divide 28 by 4: 28 ÷ 4 = 7.", "n = 7.")),
            mcq("u3_l2_p3", 3, "u3_l2", "6.NR.4.1", D, "Which ratio is NOT equivalent to 6:9?",
                "8:11", listOf("2:3", "10:15", "18:27"),
                "6:9 simplifies to 2:3.", "8:11 added 2 instead of multiplying!",
                listOf("6:9 = 2:3; 10:15 = 2:3; 18:27 = 2:3.", "8:11 does not simplify to 2:3.", "8:11 is NOT equivalent.")),
            numQ("u3_l2_p4", 3, "u3_l2", "6.NR.4.2", D, "For every 2 teachers on a field trip, there are 15 students. How many teachers are needed for 90 students?", "12",
                "90 ÷ 15 = 6.", "Multiply 2 teachers × 6!",
                listOf("Find scale factor: 90 ÷ 15 = 6.", "Multiply teachers: 2 × 6 = 12.", "12 teachers are needed.")),
            mcq("u3_l2_p5", 3, "u3_l2", "6.NR.4.1", D, "Simplify 45 minutes to 1 hour by first converting to the same units!",
                "3:4", listOf("45:1", "4:3", "9:10"),
                "1 hour = 60 minutes, so write 45:60.", "Divide 45 and 60 by GCF 15!",
                listOf("Convert 1 hour to 60 minutes → 45:60.", "Divide both by GCF 15: 45÷15 = 3 and 60÷15 = 4.", "Simplified ratio: 3:4."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u3_l3",
        unitId = 3,
        orderIndex = 3,
        title = "Ratio Tables & Double Number Lines",
        subtitle = "Step through columns, scale down to a bridge number, then scale up",
        standardCode = "6.NR.4.2",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Bridge Strategy in Ratio Tables!",
                body = "What if 6laps take 15 minutes and you want 10 laps (6 doesn't multiply cleanly into 10)? Scale DOWN to a friendly bridge first! Divide both by 3 → 2 laps take 5 minutes. Now multiply by 5 → 10 laps take 25 minutes!",
                highlightFormula = "6 : 15  →(÷3)→  2 : 5  →(×5)→  10 : 25",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "2", "partB" to "5", "labelA" to "Laps", "labelB" to "Minutes", "multiplier" to "5")
            ),
            TeachStep(
                headline = "Double Number Lines Align Matching Pairs at 0",
                body = "On a double number line, both lines start at 0 and tick marks space out evenly. Equal spacing on top (0, 3, 6, 9) matches equal spacing on bottom (0, $12, $24, $36)!",
                highlightFormula = "Top: 0, 3, 6, 9   ↔   Bottom: 0, 12, 24, 36",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "3", "partB" to "12", "multiplier" to "3")
            )
        ),
        pretestQuestions = listOf(
            numQ("u3_l3_pre1", 3, "u3_l3", "6.NR.4.2", D, "A ratio table shows (2 cups flour → 14 pancakes), (5 cups flour → ? pancakes). Find the missing number.", "35",
                "1 cup makes 14 ÷ 2 = 7 pancakes.", "Multiply 5 × 7!",
                listOf("2 cups → 14 means 1 cup → 7 pancakes.", "Multiply 5 cups × 7 = 35.", "35 pancakes.")),
            numQ("u3_l3_pre2", 3, "u3_l3", "6.NR.4.2", D, "If 6 tickets cost $42, how much do 10 tickets cost?", "70",
                "1 ticket costs 42 ÷ 6 = $7.", "Multiply 10 × $7!",
                listOf("Divide $42 ÷ 6 = $7 per ticket.", "10 × $7 = $70.", "10 tickets cost $70.")),
            numQ("u3_l3_pre3", 3, "u3_l3", "6.NR.4.2", D, "On a double number line, 0 aligns with 0 and 4 hours aligns with 220 miles. What miles value aligns with 6 hours?", "330",
                "Bridge through 2 hours: 220 ÷ 2 = 110 miles in 2 hours!", "Multiply 110 × 3 to get 6 hours!",
                listOf("Divide by 2: 2 hours ↔ 110 miles.", "Multiply by 3: 6 hours ↔ 330 miles.", "330 miles aligns with 6 hours."))
        ),
        guidedQuestion = numQ("u3_l3_gq", 3, "u3_l3", "6.NR.4.2", D,
            "A ratio table shows: (6 bracelets → 45 beads), (10 bracelets → ? beads). How many beads are needed for 10 bracelets?", "75",
            "Divide 6 and 45 by 3 first to find a clean bridge!",
            "2 bracelets → 15 beads. Now multiply both by 5 to reach 10 bracelets!",
            listOf("Divide by 3: 2 bracelets require 15 beads.", "Multiply by 5: 10 bracelets require 15 × 5 = 75 beads.", "75 beads are needed.")),
        practiceQuestions = listOf(
            numQ("u3_l3_p1", 3, "u3_l3", "6.NR.4.2", D, "A table shows Sugar to Cookies: (3 cups → 36 cookies), (? cups → 84 cookies). Find the missing cups of sugar.", "7",
                "1 cup of sugar makes 36 ÷ 3 = 12 cookies.", "Divide 84 ÷ 12!",
                listOf("Unit bridge: 1 cup → 12 cookies.", "84 ÷ 12 = 7 cups.", "7 cups of sugar.")),
            numQ("u3_l3_p2", 3, "u3_l3", "6.NR.4.2", D, "On a double number line, 8 ounces of trail mix has 1,000 calories. How many calories are in 6 ounces?", "750",
                "Divide both by 4: 2 ounces has 250 calories.", "Multiply by 3 for 6 ounces!",
                listOf("Divide by 4: 2 oz ↔ 250 calories.", "Multiply by 3: 6 oz ↔ 750 calories.", "750 calories.")),
            mcq("u3_l3_p3", 3, "u3_l3", "6.NR.4.3", D, "Which ordered pair (hours, dollars) belongs in the same proportional ratio table as (4, 52) and (6, 78)?",
                "(9, 117)", listOf("(8, 100)", "(9, 108)", "(10, 120)"),
                "Find the hourly rate: 52 ÷ 4 = $13/hr (and 78 ÷ 6 = $13/hr).", "Check 9 × 13!",
                listOf("Constant rate = 52 ÷ 4 = 13 dollars per hour.", "For 9 hours: 9 × 13 = 117.", "The matching pair is (9, 117).")),
            numQ("u3_l3_p4", 3, "u3_l3", "6.NR.4.2", D, "A lawnmower uses 4 gallons of gas to mow 14 acres. How many acres can it mow on 10 gallons?", "35",
                "Divide by 2: 2 gallons mows 7 acres.", "Multiply by 5: 10 gallons mows 35 acres!",
                listOf("Bridge: 2 gallons → 7 acres.", "Scale ×5: 10 gallons → 35 acres.", "35 acres.")),
            numQ("u3_l3_p5", 3, "u3_l3", "6.NR.4.2", D, "In a ratio table, x and y are in a constant ratio: when x = 12, y = 20. Find y when x = 15.", "25",
                "Simplify 12:20 by dividing by 4 → 3:5.", "Scale 3:5 by ×5 → 15:25!",
                listOf("Simplify 12:20 → 3:5.", "Since 3 × 5 = 15, multiply 5 × 5 = 25.", "y = 25."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u3_l4",
        unitId = 3,
        orderIndex = 4,
        title = "Solving Ratio Word Problems with Tape Diagrams",
        subtitle = "Crack 'total together' and 'how many more' ratio mysteries visually",
        standardCode = "6.NR.4.3",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "'Total Together' Tape Problems: Add the Boxes!",
                body = "Red and silver marbles are in a 4:3 ratio, with 56 marbles TOTAL. Draw 4 red boxes + 3 silver boxes = 7 equal boxes! Each box holds 56 ÷ 7 = 8 marbles, so red = 4 × 8 = 32!",
                highlightFormula = "4 + 3 = 7 boxes = 56  ⇒  1 box = 8  ⇒  Red = 32",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "4", "partB" to "3", "labelA" to "Red", "labelB" to "Silver", "multiplier" to "8")
            ),
            TeachStep(
                headline = "'More Than / Difference' Tape Problems: Subtract the Boxes!",
                body = "Flutes to clarinets is 2:5, and there are 18 MORE clarinets than flutes. Compare the strips: 5 − 2 = 3 EXTRA boxes! Since 3 boxes = 18, 1 box = 6, so flutes = 2 × 6 = 12!",
                highlightFormula = "5 − 2 = 3 extra boxes = 18  ⇒  1 box = 6  ⇒  Flutes = 12",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "2", "partB" to "5", "labelA" to "Flutes", "labelB" to "Clarinets", "multiplier" to "6")
            )
        ),
        pretestQuestions = listOf(
            numQ("u3_l4_pre1", 3, "u3_l4", "6.NR.4.3", D, "Boys and girls in drama club are in a 3:5 ratio. If there are 40 members TOTAL, how many boys are in the club?", "15",
                "3 + 5 = 8 total boxes for 40 members.", "40 ÷ 8 = 5 per box; 3 × 5 = 15!",
                listOf("Total boxes = 3 + 5 = 8.", "1 box = 40 ÷ 8 = 5 members.", "Boys = 3 × 5 = 15.")),
            numQ("u3_l4_pre2", 3, "u3_l4", "6.NR.4.3", D, "The ratio of wins to losses is 7:2. If the team had 15 MORE wins than losses, how many losses did they have?", "6",
                "7 − 2 = 5 extra win boxes = 15.", "1 box = 3; losses = 2 × 3!",
                listOf("Difference in boxes = 7 − 2 = 5 boxes.", "1 box = 15 ÷ 5 = 3 games.", "Losses = 2 × 3 = 6.")),
            numQ("u3_l4_pre3", 3, "u3_l4", "6.NR.4.3", D, "Trail mix uses almonds and raisins in a 5:4 ratio. How many cups of almonds are in a 36-cup tub?", "20",
                "5 + 4 = 9 boxes; 36 ÷ 9 = 4.", "5 × 4 = 20.",
                listOf("Total boxes = 5 + 4 = 9.", "1 box = 36 ÷ 9 = 4 cups.", "Almonds = 5 × 4 = 20 cups."))
        ),
        guidedQuestion = numQ("u3_l4_gq", 3, "u3_l4", "6.NR.4.3", D,
            "At East Cobb's book fair, mystery books and sci-fi books sold in a ratio of 5:2. If 24 MORE mystery books sold than sci-fi books, how many books sold ALTOGETHER?", "56",
            "5 mystery boxes − 2 sci-fi boxes = 3 extra boxes = 24 books!",
            "1 box = 24 ÷ 3 = 8 books. Now multiply TOTAL boxes (5 + 2 = 7) by 8!",
            listOf("Difference = 5 − 2 = 3 boxes = 24 → 1 box = 8 books.", "Total boxes = 5 + 2 = 7 boxes.", "Total books sold = 7 × 8 = 56."),
            VisualToolType.RATIO_TAPE, mapOf("partA" to "5", "partB" to "2", "labelA" to "Mystery", "labelB" to "Sci-Fi", "multiplier" to "8")),
        practiceQuestions = listOf(
            numQ("u3_l4_p1", 3, "u3_l4", "6.NR.4.3", D, "In a 63-piece orchestra, violins to cellos is 5:2 (no other instruments). How many violins are there?", "45",
                "5 + 2 = 7 boxes = 63.", "1 box = 9 → 5 × 9 = 45!",
                listOf("Total boxes = 7.", "63 ÷ 7 = 9 per box.", "Violins = 5 × 9 = 45.")),
            numQ("u3_l4_p2", 3, "u3_l4", "6.NR.4.3", D, "Maya and Leo split $72 in the ratio 4:5. How many dollars did Leo (the 5-part share) receive?", "40",
                "4 + 5 = 9 boxes = $72.", "$8 per box × 5 boxes!",
                listOf("Total parts = 4 + 5 = 9.", "$72 ÷ 9 = $8 per part.", "Leo's share = 5 × $8 = $40.")),
            numQ("u3_l4_p3", 3, "u3_l4", "6.NR.4.3", D, "Gold and blue balloons are in a ratio of 3:7. There are 28 MORE blue balloons than gold balloons. How many gold balloons are there?", "21",
                "7 − 3 = 4 extra blue boxes = 28.", "1 box = 7 → 3 × 7 = 21!",
                listOf("7 − 3 = 4 extra boxes = 28.", "1 box = 28 ÷ 4 = 7 balloons.", "Gold balloons = 3 × 7 = 21.")),
            mcq("u3_l4_p4", 3, "u3_l4", "6.NR.4.3", D, "Three siblings share 90 arcade tickets in the ratio 2:3:4. How many tickets does the sibling with the LARGEST share get?",
                "40 tickets", listOf("30 tickets", "20 tickets", "45 tickets"),
                "Add all three parts: 2 + 3 + 4 = 9 boxes!", "90 ÷ 9 = 10 tickets per box → multiply largest part (4) by 10!",
                listOf("Total boxes = 2 + 3 + 4 = 9.", "1 box = 90 ÷ 9 = 10 tickets.", "Largest share = 4 × 10 = 40 tickets.")),
            numQ("u3_l4_p5", 3, "u3_l4", "6.NR.4.3", D, "On a Georgia Aquarium trip, the ratio of chaperones to students is 1:8. If 72 people went TOTAL, how many students went?", "64",
                "1 + 8 = 9 total boxes.", "72 ÷ 9 = 8 per box → 8 × 8 = 64!",
                listOf("1 + 8 = 9 parts.", "72 ÷ 9 = 8 per part.", "Students = 8 × 8 = 64."))
        )
    )

    val unit = UnitSpec(
        id = 3,
        title = "Ratios & Equivalent Ratios",
        subtitle = "Part-to-whole, equivalent tables, double number lines & tape models",
        standardCodes = "6.NR.4",
        domain = D,
        accentHex = 0xFFF59E0B,
        visualType = VisualToolType.RATIO_TAPE,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            mcq("u3_to_1", 3, "u3_l1", "6.NR.4.1", D, "A bowl holds 8 strawberries and 12 blueberries. What is the simplified ratio of strawberries to ALL berries?",
                "2:5", listOf("2:3", "3:5", "8:12"),
                "8 out of 20 total berries.", "Divide 8 and 20 by 4!",
                listOf("Total berries = 8 + 12 = 20.", "Ratio = 8:20.", "Divide by 4 → 2:5.")),
            numQ("u3_to_2", 3, "u3_l2", "6.NR.4.2", D, "Solve for k: 5 : 8 = k : 56", "35",
                "8 × 7 = 56.", "5 × 7 = 35.",
                listOf("Scale factor = 56 ÷ 8 = 7.", "Multiply 5 × 7 = 35.", "k = 35.")),
            numQ("u3_to_3", 3, "u3_l3", "6.NR.4.2", D, "If 9 smoothies require 12 bananas, how many bananas are needed for 15 smoothies?", "20",
                "Divide by 3: 3 smoothies → 4 bananas.", "Multiply by 5: 15 smoothies → 20 bananas!",
                listOf("Bridge ÷3: 3 smoothies → 4 bananas.", "Scale ×5: 15 smoothies → 20 bananas.", "20 bananas.")),
            numQ("u3_to_4", 3, "u3_l4", "6.NR.4.3", D, "Wins to losses is 7:2 across 36 games (no ties). How many games did the team WIN?", "28",
                "7 + 2 = 9 boxes; 36 ÷ 9 = 4.", "7 × 4 = 28.",
                listOf("9 total parts → 36 ÷ 9 = 4.", "Wins = 7 × 4 = 28.", "28 wins.")),
            numQ("u3_to_5", 3, "u3_l4", "6.NR.4.3", D, "Adults to kids at a picnic is 3:8, with 30 MORE kids than adults. How many adults are at the picnic?", "18",
                "8 − 3 = 5 extra boxes = 30.", "1 box = 6 → 3 × 6 = 18!",
                listOf("Difference = 5 boxes = 30 → 1 box = 6.", "Adults = 3 × 6 = 18.", "18 adults."))
        ),
        miniTestQuestions = listOf(
            mcq("u3_mt_1", 3, "u3_l1", "6.NR.4.1", D, "6 apples, 9 bananas, and 5 oranges sit in a bowl. What is the ratio of bananas to ALL fruit?",
                "9:20", listOf("9:11", "3:5", "6:9"),
                "Total fruit = 20.", "9:20.",
                listOf("6 + 9 + 5 = 20 total.", "9 bananas to 20 total.", "9:20.")),
            numQ("u3_mt_2", 3, "u3_l2", "6.NR.4.2", D, "Chloe mixes 2 scoops of cocoa per 3 cups of milk. How many scoops are needed for 18 cups of milk?", "12",
                "3 × 6 = 18.", "2 × 6 = 12.",
                listOf("Scale factor = 18 ÷ 3 = 6.", "2 × 6 = 12 scoops.", "12 scoops.")),
            numQ("u3_mt_3", 3, "u3_l3", "6.NR.4.2", D, "8 identical bricks weigh 36 pounds. How much do 10 bricks weigh?", "45",
                "Divide by 4: 2 bricks weigh 9 lb.", "Multiply by 5: 10 bricks weigh 45 lb!",
                listOf("2 bricks = 36 ÷ 4 = 9 lb.", "10 bricks = 9 × 5 = 45 lb.", "45 pounds.")),
            numQ("u3_mt_4", 3, "u3_l4", "6.NR.4.3", D, "Green paint uses blue and yellow in a 2:3 ratio. How many cups of yellow are in 35 cups of green paint?", "21",
                "2 + 3 = 5 boxes = 35.", "7 per box × 3 = 21.",
                listOf("5 total boxes → 35 ÷ 5 = 7.", "Yellow = 3 × 7 = 21 cups.", "21 cups.")),
            mcq("u3_mt_5", 3, "u3_l2", "6.NR.4.1", D, "Which ratio is equivalent to 12:16?",
                "9:12", listOf("8:12", "10:14", "16:12"),
                "12:16 simplifies to 3:4.", "3:4 × 3 = 9:12!",
                listOf("12:16 ÷ 4 = 3:4.", "3:4 × 3 = 9:12.", "9:12 is equivalent.")),
            numQ("u3_mt_6", 3, "u3_l4", "6.NR.4.3", D, "Stickers to cards is 9:4, with 35 MORE stickers than cards. How many cards are there?", "28",
                "9 − 4 = 5 extra boxes = 35.", "1 box = 7 → 4 × 7 = 28.",
                listOf("5 extra boxes = 35 → 1 box = 7.", "Cards = 4 × 7 = 28.", "28 cards.")),
            numQ("u3_mt_7", 3, "u3_l3", "6.NR.4.2", D, "On a double number line, 6 laps = 15 minutes. How many laps equal 35 minutes?", "14",
                "2 laps = 5 minutes.", "35 ÷ 5 = 7 → 2 × 7 = 14 laps!",
                listOf("Bridge: 2 laps = 5 minutes.", "Scale ×7: 14 laps = 35 minutes.", "14 laps.")),
            mcq("u3_mt_8", 3, "u3_l1", "6.NR.4.1", D, "If 7 out of 15 marbles are striped and the rest are solid, what is the ratio of SOLID marbles to STRIPED marbles?",
                "8:7", listOf("7:8", "8:15", "7:15"),
                "Solid = 15 − 7 = 8.", "Solid first (8), striped second (7) → 8:7.",
                listOf("Solid marbles = 15 − 7 = 8.", "Order solid : striped.", "Ratio is 8:7."))
        )
    )
}
