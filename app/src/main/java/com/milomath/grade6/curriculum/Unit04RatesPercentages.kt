package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit04RatesPercentages {
    private val D = Domain.NUMERICAL_REASONING

    private val lesson1 = LessonSpec(
        id = "u4_l1",
        unitId = 4,
        orderIndex = 1,
        title = "Unit Rates, Speed (d = rt) & Best-Buy Deals",
        subtitle = "Divide down to 1 single unit to compare speeds and prices",
        standardCode = "6.NR.4.4",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Unit Rate = Amount per 1 Single Unit",
                body = "Divide the first quantity by the second! 240 miles in 4 hours → 240 ÷ 4 = 60 miles per 1 hour (60 mph). Then Distance = Rate × Time (d = r · t) predicts any trip!",
                highlightFormula = "r = d ÷ t     |     d = r × t",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "60", "partB" to "1", "labelA" to "Miles", "labelB" to "Hour", "multiplier" to "4")
            ),
            TeachStep(
                headline = "Best-Buy Grocery Comparisons: Dollars ÷ Units",
                body = "Always divide Cost ($) by Ounces/Count to get price per 1 unit. Lower unit price = better deal! $4.50 for 6 bars ($0.75/bar) vs. $5.60 for 8 bars ($0.70/bar) → 8-pack wins!",
                highlightFormula = "Unit Price = Dollars ÷ Quantity (Lower = Better Deal!)",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "7", "partB" to "10", "labelA" to "Cost", "labelB" to "Bars")
            )
        ),
        pretestQuestions = listOf(
            numQ("u4_l1_pre1", 4, "u4_l1", "6.NR.4.4", D, "A car drives 195 miles in 3 hours. What is its speed in miles per hour?", "65",
                "Divide miles by hours: 195 ÷ 3.", "180 ÷ 3 = 60 and 15 ÷ 3 = 5!",
                listOf("Speed = 195 miles ÷ 3 hours.", "195 ÷ 3 = 65.", "Unit rate is 65 mph.")),
            numQ("u4_l1_pre2", 4, "u4_l1", "6.NR.4.4", D, "Sam paid $13.50 for 3 pounds of strawberries. What is the unit price in dollars per pound?", "4.5",
                "Divide $13.50 ÷ 3.", "12 ÷ 3 = 4 and 1.50 ÷ 3 = 0.50.",
                listOf("Unit price = $13.50 ÷ 3 lb.", "13.50 ÷ 3 = 4.50.", "Price is $4.50 per pound.")),
            mcq("u4_l1_pre3", 4, "u4_l1", "6.NR.4.5", D, "Pack A has 5 pens for $4.00. Pack B has 8 pens for $5.60. Which is the better buy?",
                "Pack B ($0.70 per pen)", listOf("Pack A ($0.80 per pen)", "Pack A ($1.25 per pen)", "Both cost the same per pen"),
                "Divide dollars by pens for each pack!", "$4.00 ÷ 5 = $0.80/pen vs. $5.60 ÷ 8 = $0.70/pen.",
                listOf("Pack A: $4.00 ÷ 5 = $0.80/pen.", "Pack B: $5.60 ÷ 8 = $0.70/pen.", "Pack B has the lower unit price ($0.70/pen)."))
        ),
        guidedQuestion = numQ("u4_l1_gq", 4, "u4_l1", "6.NR.4.5", D,
            "A train travels 210 miles in 3.5 hours at constant speed. Using d = rt, how many miles does it travel in 5 hours?", "300",
            "Step 1: Find speed r = 210 ÷ 3.5 (same as 2,100 ÷ 35).",
            "r = 60 mph! Step 2: Multiply 60 × 5 hours.",
            listOf("Speed r = 210 ÷ 3.5 = 60 mph.", "Use d = r × t for 5 hours: 60 × 5.", "Distance = 300 miles.")),
        practiceQuestions = listOf(
            numQ("u4_l1_p1", 4, "u4_l1", "6.NR.4.4", D, "Priya typed 270 words in 6 minutes. How many words per minute did she type?", "45",
                "270 ÷ 6.", "240 ÷ 6 = 40 and 30 ÷ 6 = 5.",
                listOf("Divide 270 words ÷ 6 minutes.", "270 ÷ 6 = 45.", "45 words per minute.")),
            mcq("u4_l1_p2", 4, "u4_l1", "6.NR.4.5", D, "Which bottle of olive oil has the LOWEST unit price?",
                "20 oz for $7.00", listOf("16 oz for $6.40", "10 oz for $4.20", "25 oz for $9.50"),
                "Divide price by ounces for each!", "$7.00 ÷ 20 = $0.35/oz!",
                listOf("20 oz: $0.35/oz; 16 oz: $0.40/oz.", "10 oz: $0.42/oz; 25 oz: $0.38/oz.", "20 oz for $7.00 is lowest ($0.35/oz).")),
            numQ("u4_l1_p3", 4, "u4_l1", "6.NR.4.5", D, "Pump X fills 120 gallons in 8 minutes. Pump Y fills 108 gallons in 6 minutes. How many MORE gallons per minute does the faster pump fill?", "3",
                "Pump X = 120 ÷ 8 = 15 gal/min; Pump Y = 108 ÷ 6 = 18 gal/min.", "Subtract 18 − 15!",
                listOf("Pump X rate = 15 gal/min.", "Pump Y rate = 18 gal/min.", "Difference = 18 − 15 = 3 gal/min.")),
            numQ("u4_l1_p4", 4, "u4_l1", "6.NR.4.4", D, "A baker uses 1/2 cup of butter per 1/4 batch of scones. How many cups of butter are needed for 1 full batch?", "2",
                "Divide (1/2) ÷ (1/4).", "(1/2) × 4 = 2.",
                listOf("Cups per batch = (1/2) ÷ (1/4).", "(1/2) × (4/1) = 2.", "2 cups per full batch.")),
            numQ("u4_l1_p5", 4, "u4_l1", "6.NR.4.5", D, "Running at a steady 8 miles per hour, how many hours does it take to complete a 20-mile relay?", "2.5",
                "Use t = d ÷ r: divide 20 ÷ 8.", "20/8 = 5/2 = 2.5!",
                listOf("From d = rt, t = d ÷ r.", "t = 20 ÷ 8 = 2.5.", "It takes 2.5 hours."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u4_l2",
        unitId = 4,
        orderIndex = 2,
        title = "Fractions, Decimals & Percents Conversions",
        subtitle = "Switch fluently between fraction, decimal, and 'per 100' forms",
        standardCode = "6.NR.4.6",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Decimal ↔ Percent: Shift 2 Places (×100 or ÷100)",
                body = "'Percent' literally means 'per 100'! So 45% = 45/100 = 0.45 (move decimal 2 left). Going from decimal to percent multiplies by 100 (move decimal 2 right): 0.08 = 8%, and 1.25 = 125%!",
                highlightFormula = "0.45 = 45%   |   0.08 = 8%   |   1.25 = 125%",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "45", "den" to "100")
            ),
            TeachStep(
                headline = "Fraction → Percent: Scale to 100 or Divide Top ÷ Bottom",
                body = "If the denominator scales cleanly into 100, multiply! 17/20 = (17×5)/(20×5) = 85/100 = 85%. Otherwise divide numerator ÷ denominator: 3/8 = 3 ÷ 8 = 0.375 = 37.5%!",
                highlightFormula = "17/20 = 85/100 = 85%   |   3/8 = 0.375 = 37.5%",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "17", "den" to "20")
            )
        ),
        pretestQuestions = listOf(
            numQ("u4_l2_pre1", 4, "u4_l2", "6.NR.4.6", D, "Write 0.07 as a percent (enter the number for %).", "7",
                "Move the decimal point 2 places RIGHT (0.07 × 100).", "0.07 = 7/100 = 7%.",
                listOf("Multiply 0.07 × 100.", "Shift decimal 2 places right: 7.", "0.07 = 7%.")),
            numQ("u4_l2_pre2", 4, "u4_l2", "6.NR.4.6", D, "Convert the fraction 19/25 to a percent.", "76",
                "Scale denominator 25 to 100 by multiplying by 4!", "19 × 4 = 76 → 76%.",
                listOf("19/25 = (19 × 4)/(25 × 4) = 76/100.", "76 out of 100 is 76%.", "Answer: 76%.")),
            mcq("u4_l2_pre3", 4, "u4_l2", "6.NR.4.6", D, "What is 60% written as a fraction in simplest form?",
                "3/5", listOf("6/100", "3/50", "2/3"),
                "Write 60/100 first, then divide top and bottom by GCF 20.", "60 ÷ 20 = 3 and 100 ÷ 20 = 5.",
                listOf("60% = 60/100.", "Divide top and bottom by 20.", "Simplified fraction: 3/5."))
        ),
        guidedQuestion = numQ("u4_l2_gq", 4, "u4_l2", "6.NR.4.6", D,
            "Convert 7/8 into a percent (enter decimal number without % needed, e.g. 87.5).", "87.5",
            "Divide numerator by denominator: 7 ÷ 8 = 0.875.",
            "Now multiply 0.875 × 100 (shift decimal 2 places right)!",
            listOf("Divide 7 ÷ 8 = 0.875.", "Shift decimal 2 places right to convert to percent.", "0.875 = 87.5%."),
            VisualToolType.FRACTION_BAR, mapOf("num" to "7", "den" to "8")),
        practiceQuestions = listOf(
            numQ("u4_l2_p1", 4, "u4_l2", "6.NR.4.6", D, "Write 35% as a decimal.", "0.35",
                "35% = 35 ÷ 100.", "Shift decimal 2 places left → 0.35.",
                listOf("35% means 35 per 100.", "35 ÷ 100 = 0.35.", "Decimal form is 0.35.")),
            mcq("u4_l2_p2", 4, "u4_l2", "6.NR.4.6", D, "What is 45% written as a simplified fraction?",
                "9/20", listOf("4/5", "45/10", "9/25"),
                "Write 45/100 and divide top and bottom by 5.", "45 ÷ 5 = 9 and 100 ÷ 5 = 20.",
                listOf("45% = 45/100.", "Divide numerator and denominator by GCF 5.", "9/20.")),
            numQ("u4_l2_p3", 4, "u4_l2", "6.NR.4.6", D, "Out of 50 sixth graders surveyed, 32 chose math as their favorite class. What percent chose math?", "64",
                "Scale 32/50 to out of 100!", "Multiply 32 × 2 = 64.",
                listOf("32/50 = (32 × 2)/(50 × 2) = 64/100.", "64 out of 100 is 64%.", "64%.")),
            mcq("u4_l2_p4", 4, "u4_l2", "6.NR.4.6", D, "Which value is equivalent to 140%?",
                "1.4", listOf("0.14", "0.014", "14.0"),
                "Percents over 100% are greater than 1 whole!", "140 ÷ 100 = 1.40 = 1.4.",
                listOf("Divide 140 by 100.", "Shift decimal 2 places left: 1.40.", "140% = 1.4.")),
            mcq("u4_l2_p5", 4, "u4_l2", "6.NR.4.6", D, "Which list orders 3/5, 58%, and 0.62 from LEAST to GREATEST?",
                "58%, 3/5, 0.62", listOf("3/5, 58%, 0.62", "0.62, 3/5, 58%", "58%, 0.62, 3/5"),
                "Convert all three to decimals (or percents): 3/5 = 0.60, 58% = 0.58, and 0.62!", "0.58 < 0.60 < 0.62.",
                listOf("Convert: 58% = 0.58; 3/5 = 0.60; 0.62 = 0.62.", "Order: 0.58 < 0.60 < 0.62.", "Least to greatest: 58%, 3/5, 0.62."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u4_l3",
        unitId = 4,
        orderIndex = 3,
        title = "Finding Percent of a Number & Finding the Whole",
        subtitle = "Solve discounts, tips, and missing-whole percent problems",
        standardCode = "6.NR.4.6",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "Part / Whole = Percent / 100",
                body = "• Find the PART: 'What is 30% of 80?' → Multiply 0.30 × 80 = 24.\n• Find the WHOLE: '18 is 25% of what number?' → Divide Part ÷ Decimal Percent: 18 ÷ 0.25 = 72!",
                highlightFormula = "Part = (% ÷ 100) × Whole   |   Whole = Part ÷ (% ÷ 100)",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "18", "partB" to "54", "labelA" to "25%", "labelB" to "75%")
            ),
            TeachStep(
                headline = "Discounts Subtract; Tips & Tax Add!",
                body = "A 20% discount on $50 takes $10 OFF ($50 − $10 = $40). A 20% tip or 7% tax ADDS on top of the bill ($40 + $8 tip = $48)!",
                highlightFormula = "Sale Price = Price − Discount  |  Total = Bill + Tip/Tax",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "40", "partB" to "10", "labelA" to "Sale $40", "labelB" to "Off $10")
            )
        ),
        pretestQuestions = listOf(
            numQ("u4_l3_pre1", 4, "u4_l3", "6.NR.4.6", D, "What is 25% of 60?", "15",
                "25% = 1/4 (or 0.25).", "60 ÷ 4 = 15.",
                listOf("25% = 1/4.", "1/4 × 60 = 15.", "Answer: 15.")),
            numQ("u4_l3_pre2", 4, "u4_l3", "6.NR.4.6", D, "18 is 90% of what number?", "20",
                "If 90% = 18, divide by 9 to find 10%!", "10% = 2, so 100% = 20.",
                listOf("Set up 18 / Whole = 90 / 100.", "18 ÷ 0.90 = 20.", "The whole is 20.")),
            mcq("u4_l3_pre3", 4, "u4_l3", "6.NR.4.6", D, "A $40 meal has a 20% tip added. What is the TOTAL paid?",
                "$48", listOf("$8", "$60", "$32"),
                "20% of $40 = $8 tip.", "$40 + $8 = $48!",
                listOf("Tip = 0.20 × $40 = $8.", "Add to bill: $40 + $8.", "Total paid = $48."))
        ),
        guidedQuestion = numQ("u4_l3_gq", 4, "u4_l3", "6.NR.4.6", D,
            "24 sixth graders are in band, which is 40% of ALL students in the band. How many total students are in the band?", "60",
            "Here 24 is the PART (40%), and you need the WHOLE (100%).",
            "Divide 24 by 4 to get 10% (6 students), then multiply by 10 for 100%!",
            listOf("40% of the band = 24 students.", "10% of the band = 24 ÷ 4 = 6 students.", "100% of the band = 6 × 10 = 60 students.")),
        practiceQuestions = listOf(
            numQ("u4_l3_p1", 4, "u4_l3", "6.NR.4.6", D, "What is 35% of 120?", "42",
                "30% of 120 is 36, and 5% of 120 is 6!", "36 + 6 = 42.",
                listOf("Convert 35% to 0.35.", "Multiply 0.35 × 120.", "Result: 42.")),
            numQ("u4_l3_p2", 4, "u4_l3", "6.NR.4.6", D, "A skateboard is discounted by $18, which is 30% off the original price. What was the ORIGINAL price in dollars?", "60",
                "30% = $18 → 10% = $6!", "100% = $60.",
                listOf("Set up 18 ÷ 0.30.", "180 ÷ 3 = 60.", "Original price was $60.")),
            mcq("u4_l3_p3", 4, "u4_l3", "6.NR.4.6", D, "A $80 jacket is on sale for 25% off. What is the SALE price before tax?",
                "$60", listOf("$20", "$55", "$100"),
                "25% of $80 is $20 discount.", "Subtract $80 − $20!",
                listOf("Discount = 0.25 × $80 = $20.", "Subtract from original: $80 − $20.", "Sale price = $60.")),
            numQ("u4_l3_p4", 4, "u4_l3", "6.NR.4.6", D, "Elena saved $45 toward a new bike, reaching 75% of her goal. How many dollars does the bike cost?", "60",
                "75% = 3/4 of the bike's price = $45.", "1/4 = $15, so 4/4 = $60!",
                listOf("3/4 of goal = $45.", "1/4 of goal = $45 ÷ 3 = $15.", "Full price = 4 × $15 = $60.")),
            numQ("u4_l3_p5", 4, "u4_l3", "6.NR.4.6", D, "A $50 video game has 6% Georgia sales tax added. What is the TOTAL cost with tax in dollars?", "53",
                "6% of $50 is 0.06 × 50 = $3.", "Add $50 + $3!",
                listOf("Sales tax = 0.06 × $50 = $3.", "Add tax to price: $50 + $3.", "Total cost = $53."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u4_l4",
        unitId = 4,
        orderIndex = 4,
        title = "Customary & Metric Measurement Conversions",
        subtitle = "Convert length, weight, and capacity using unit ratios",
        standardCode = "6.NR.4.7",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Larger Unit → Smaller Unit: Multiply! Smaller → Larger: Divide!",
                body = "1 yard holds 3 feet, so 5 yards = 5 × 3 = 15 feet (more smaller units!). Going from inches to feet groups by 12: 72 inches ÷ 12 = 6 feet.",
                highlightFormula = "1 ft = 12 in  |  1 yd = 3 ft  |  1 lb = 16 oz  |  1 gal = 4 qt",
                visualType = VisualToolType.RATIO_TAPE,
                visualConfig = mapOf("partA" to "1", "partB" to "3", "labelA" to "Yards", "labelB" to "Feet", "multiplier" to "5")
            ),
            TeachStep(
                headline = "Metric Conversions Shift by Powers of 10!",
                body = "Metric prefixes use 1,000 and 100:\n• 1 kilometer (km) = 1,000 meters (m)\n• 1 meter (m) = 100 centimeters (cm)\n• 1 kilogram (kg) = 1,000 grams (g)\n• 1 liter (L) = 1,000 milliliters (mL)!",
                highlightFormula = "1 km = 1,000 m  |  1 m = 100 cm  |  1 L = 1,000 mL",
                visualType = VisualToolType.FRACTION_BAR,
                visualConfig = mapOf("num" to "100", "den" to "100")
            )
        ),
        pretestQuestions = listOf(
            numQ("u4_l4_pre1", 4, "u4_l4", "6.NR.4.7", D, "How many ounces are in 3.5 pounds? (1 lb = 16 oz)", "56",
                "Multiply 3.5 × 16.", "3 × 16 = 48 and 0.5 × 16 = 8 → 48 + 8.",
                listOf("Use 1 lb = 16 oz.", "3.5 × 16 = 48 + 8 = 56.", "56 ounces.")),
            numQ("u4_l4_pre2", 4, "u4_l4", "6.NR.4.7", D, "Convert 4,200 milliliters to liters. (1 L = 1,000 mL)", "4.2",
                "Divide 4,200 ÷ 1,000.", "Shift decimal 3 places left → 4.2.",
                listOf("Use 1,000 mL = 1 L.", "4,200 ÷ 1,000 = 4.2.", "4.2 liters.")),
            numQ("u4_l4_pre3", 4, "u4_l4", "6.NR.4.7", D, "How many quarts are in 3.5 gallons? (1 gal = 4 qt)", "14",
                "Multiply 3.5 × 4.", "3 × 4 + 0.5 × 4 = 12 + 2.",
                listOf("Use 1 gal = 4 qt.", "3.5 × 4 = 14.", "14 quarts."))
        ),
        guidedQuestion = numQ("u4_l4_gq", 4, "u4_l4", "6.NR.4.7", D,
            "Kennesaw Mountain's 5-kilometer race is 5,000 meters long (1 km = 1,000 m). After running 3,250 meters, how many meters remain?", "1750",
            "Total race in meters is 5 × 1,000 = 5,000 meters.",
            "Subtract 5,000 − 3,250!",
            listOf("Convert 5 km = 5,000 meters.", "Subtract completed distance: 5,000 − 3,250.", "1,750 meters remain.")),
        practiceQuestions = listOf(
            numQ("u4_l4_p1", 4, "u4_l4", "6.NR.4.7", D, "A banner is 108 inches long. Since 1 yd = 3 ft and 1 ft = 12 in, how many YARDS long is the banner?", "3",
                "1 yard = 3 × 12 = 36 inches.", "Divide 108 ÷ 36!",
                listOf("1 yd = 36 inches.", "Divide 108 ÷ 36 = 3.", "3 yards.")),
            numQ("u4_l4_p2", 4, "u4_l4", "6.NR.4.7", D, "A watermelon has a mass of 4.6 kilograms. How many grams is that? (1 kg = 1,000 g)", "4600",
                "Multiply 4.6 × 1,000.", "Shift decimal 3 places right → 4,600.",
                listOf("Use 1 kg = 1,000 g.", "4.6 × 1,000 = 4,600.", "4,600 grams.")),
            numQ("u4_l4_p3", 4, "u4_l4", "6.NR.4.7", D, "A jump rope is 2.75 meters long. How many centimeters long is it? (1 m = 100 cm)", "275",
                "Multiply 2.75 × 100.", "Shift decimal 2 places right → 275.",
                listOf("Use 1 m = 100 cm.", "2.75 × 100 = 275.", "275 centimeters.")),
            mcq("u4_l4_p4", 4, "u4_l4", "6.NR.4.7", D, "2 gallons of punch are poured into 1-cup glasses. Given 1 gal = 4 qt and 1 qt = 4 cups, how many 1-cup glasses are filled?",
                "32 glasses", listOf("16 glasses", "8 glasses", "24 glasses"),
                "1 gallon = 4 × 4 = 16 cups!", "2 gallons × 16 cups/gal = 32.",
                listOf("1 gallon = 4 qt × 4 cups/qt = 16 cups.", "2 gallons = 2 × 16 = 32 cups.", "32 glasses are filled.")),
            numQ("u4_l4_p5", 4, "u4_l4", "6.NR.4.7", D, "Convert 40 ounces into pounds. (1 lb = 16 oz)", "2.5",
                "Divide 40 ÷ 16.", "40/16 = 5/2 = 2.5!",
                listOf("Divide ounces by 16: 40 ÷ 16.", "Simplify 40/16 = 5/2 = 2.5.", "2.5 pounds."))
        )
    )

    val unit = UnitSpec(
        id = 4,
        title = "Unit Rates, Percentages & Conversions",
        subtitle = "Speed, best-buy deals, percent problems & unit conversions",
        standardCodes = "6.NR.4",
        domain = D,
        accentHex = 0xFFEF4444,
        visualType = VisualToolType.RATIO_TAPE,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            numQ("u4_to_1", 4, "u4_l1", "6.NR.4.4", D, "Noah biked 42 miles in 2.5 hours. What was his speed in mph?", "16.8",
                "42 ÷ 2.5 = 420 ÷ 25.", "400 ÷ 25 = 16 and 20 ÷ 25 = 0.8.",
                listOf("Divide 42 ÷ 2.5 = 420 ÷ 25.", "420 ÷ 25 = 16.8.", "16.8 mph.")),
            numQ("u4_to_2", 4, "u4_l2", "6.NR.4.6", D, "Convert 13/20 to a percent.", "65",
                "Multiply top and bottom by 5!", "13 × 5 = 65%.",
                listOf("13/20 = 65/100.", "65 out of 100 = 65%.", "65%.")),
            numQ("u4_to_3", 4, "u4_l3", "6.NR.4.6", D, "27 is 45% of what number?", "60",
                "Divide 27 ÷ 0.45 (same as 2,700 ÷ 45).", "270 ÷ 45 = 6 → 60!",
                listOf("Whole = 27 ÷ 0.45.", "2,700 ÷ 45 = 60.", "The whole is 60.")),
            mcq("u4_to_4", 4, "u4_l3", "6.NR.4.6", D, "A $75 backpack is 20% off. What is the sale price?",
                "$60", listOf("$15", "$55", "$90"),
                "20% of $75 = $15.", "$75 − $15 = $60.",
                listOf("Discount = 0.20 × $75 = $15.", "$75 − $15 = $60.", "Sale price is $60.")),
            numQ("u4_to_5", 4, "u4_l4", "6.NR.4.7", D, "How many feet are in 4.5 yards? (1 yd = 3 ft)", "13.5",
                "Multiply 4.5 × 3.", "12 + 1.5 = 13.5.",
                listOf("Use 1 yd = 3 ft.", "4.5 × 3 = 13.5.", "13.5 feet."))
        ),
        miniTestQuestions = listOf(
            numQ("u4_mt_1", 4, "u4_l1", "6.NR.4.4", D, "5 concert tickets cost $115. How much do 8 tickets cost?", "184",
                "1 ticket = 115 ÷ 5 = $23.", "8 × $23 = $184.",
                listOf("Unit price = $115 ÷ 5 = $23.", "8 × $23 = $184.", "$184.")),
            numQ("u4_mt_2", 4, "u4_l2", "6.NR.4.6", D, "Write 0.045 as a percent.", "4.5",
                "Shift decimal 2 places right.", "0.045 × 100 = 4.5%.",
                listOf("Multiply 0.045 × 100.", "Shift decimal 2 right: 4.5.", "4.5%.")),
            numQ("u4_mt_3", 4, "u4_l3", "6.NR.4.6", D, "What is 15% of 80?", "12",
                "10% of 80 = 8, plus 5% of 80 = 4!", "8 + 4 = 12.",
                listOf("10% = 8 and 5% = 4.", "8 + 4 = 12.", "12.")),
            numQ("u4_mt_4", 4, "u4_l3", "6.NR.4.6", D, "Jordan made 19 out of 25 free throws. What percent did he make?", "76",
                "19/25 × 4/4 = 76/100.", "76%.",
                listOf("Scale 19/25 to 76/100.", "76 out of 100 = 76%.", "76%.")),
            numQ("u4_mt_5", 4, "u4_l3", "6.NR.4.6", D, "14 students wear glasses, which is 28% of the club. How many students are in the club?", "50",
                "14 ÷ 0.28 = 1,400 ÷ 28.", "28 × 5 = 140 → 50!",
                listOf("Whole = 14 ÷ 0.28.", "1,400 ÷ 28 = 50.", "50 students.")),
            numQ("u4_mt_6", 4, "u4_l4", "6.NR.4.7", D, "Convert 3,400 meters to kilometers. (1 km = 1,000 m)", "3.4",
                "Divide by 1,000.", "3.4 km.",
                listOf("3,400 ÷ 1,000 = 3.4.", "Shift decimal 3 left.", "3.4 km.")),
            mcq("u4_mt_7", 4, "u4_l1", "6.NR.4.5", D, "Store X sells 4 muffins for $5.00. Store Y sells 6 muffins for $7.20. Which has the lower unit price?",
                "Store Y ($1.20 per muffin)", listOf("Store X ($1.25 per muffin)", "Store X ($0.80 per muffin)", "Equal unit prices"),
                "$5.00 ÷ 4 = $1.25 vs. $7.20 ÷ 6 = $1.20.", "Store Y is $0.05 cheaper per muffin.",
                listOf("Store X: $1.25/muffin.", "Store Y: $1.20/muffin.", "Store Y is cheaper at $1.20/muffin.")),
            numQ("u4_mt_8", 4, "u4_l4", "6.NR.4.7", D, "A baby elephant gained 5.5 pounds this week. How many ounces is 5.5 pounds? (1 lb = 16 oz)", "88",
                "5 × 16 = 80 and 0.5 × 16 = 8.", "80 + 8 = 88.",
                listOf("Multiply 5.5 × 16.", "80 + 8 = 88.", "88 ounces."))
        )
    )
}
