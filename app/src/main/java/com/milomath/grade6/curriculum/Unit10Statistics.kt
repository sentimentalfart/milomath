package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.LessonSpec
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType

internal object Unit10Statistics {
    private val D = Domain.NUMERICAL_REASONING

    private val lesson1 = LessonSpec(
        id = "u10_l1",
        unitId = 10,
        orderIndex = 1,
        title = "Statistical Questions, Dot Plots & Histograms",
        subtitle = "Recognize variability, read frequency bins, and describe data shape",
        standardCode = "6.NR.2.1",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Statistical Questions Expect Varying Answers!",
                body = "'How many books did each 6th grader at East Cobb Middle read?' collects varying numbers across a group—statistical! Single-fact questions are NOT statistical.",
                highlightFormula = "Statistical Question = Anticipates Variability",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "2,3,3,4,4,4,5,6,9")
            ),
            TeachStep(
                headline = "Dot Plots vs. Histograms & Skewness",
                body = "Dot plots show every exact value; histograms group counts into equal intervals (0–9, 10–19) so you see counts per bin, not exact individual numbers! Long right tail = skewed right.",
                highlightFormula = "Long Right Tail = Skewed Right  |  Mirror Shape = Symmetric",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "1,1,2,2,2,3,3,5,8,10")
            )
        ),
        pretestQuestions = listOf(
            mcq("u10_l1_pre1", 10, "u10_l1", "6.NR.2.1", D, "Which is a statistical question?",
                "How many minutes did each student in class study last night?",
                listOf("How many inches are in 1 foot?", "What room is math in?", "How many days are in May?"),
                "Which produces varying numerical answers?", "Study minutes vary per student.",
                listOf("Statistical questions anticipate variability.", "Students study different amounts of time.", "Study minutes is statistical.")),
            numQ("u10_l1_pre2", 10, "u10_l1", "6.NR.2.2", D, "A histogram shows: 0–2 books (8 students), 3–5 books (11 students), 6–8 books (4 students). How many students were surveyed?", "23",
                "8 + 11 + 4.", "23.",
                listOf("Add all bar heights.", "8 + 11 + 4 = 23.", "23 students.")),
            mcq("u10_l1_pre3", 10, "u10_l1", "6.NR.2.2", D, "What CANNOT be found from a histogram alone?",
                "The exact value of the single highest score",
                listOf("Total number of values", "Frequency of an interval", "Which interval has the most values"),
                "Histograms group into intervals.", "Exact single values are hidden inside bins.",
                listOf("Bins show counts, not individual points.", "Total and bin counts are visible.", "Exact highest value cannot be determined."))
        ),
        guidedQuestion = numQ("u10_l1_gq", 10, "u10_l1", "6.NR.2.2", D,
            "Quiz histogram bars: 60–69 (2), 70–79 (5), 80–89 (9), 90–99 (6). How many students scored AT LEAST 80?", "15",
            "Include both 80–89 and 90–99!",
            "9 + 6 = 15.",
            listOf("Bins ≥ 80 are 80–89 and 90–99.", "Add frequencies: 9 + 6.", "15 students.")),
        practiceQuestions = listOf(
            numQ("u10_l1_p1", 10, "u10_l1", "6.NR.2.2", D, "A dot plot has dots at 0, 1, 1, 2, 2, 2, 3, 4, 4. How many observations are shown?", "9",
                "Count every value.", "9.",
                listOf("1 dot = 1 observation.", "Count list items: 9.", "9 observations."),
                VisualToolType.DOT_PLOT_MEAN, mapOf("values" to "0,1,1,2,2,2,3,4,4")),
            mcq("u10_l1_p2", 10, "u10_l1", "6.NR.2.3", D, "Most dots sit at 1–3 with a long tail out to 10. What is the shape?",
                "Skewed right", listOf("Skewed left", "Symmetric", "Uniform"),
                "Named after the tail direction!", "Skewed right.",
                listOf("Tail stretches right toward 10.", "Skewness follows the tail.", "Skewed right.")),
            numQ("u10_l1_p3", 10, "u10_l1", "6.NR.2.1", D, "Temperatures: 68, 70, 70, 71, 72, 72, 91. Which value is the outlier?", "91",
                "Far separated from 68–72.", "91.",
                listOf("Cluster is 68–72.", "91 sits 19° away.", "91 is the outlier.")),
            mcq("u10_l1_p4", 10, "u10_l1", "6.NR.2.2", D, "In a symmetric bell-shaped dot plot centered at 50, how do mean and median compare?",
                "Mean and median are equal (both 50)",
                listOf("Mean is much larger", "Median is twice the mean", "Mean is 0"),
                "Symmetry aligns balance point and middle!", "Equal at 50.",
                listOf("Values mirror around 50.", "Middle and balance point coincide.", "Both equal 50.")),
            numQ("u10_l1_p5", 10, "u10_l1", "6.NR.2.2", D, "In the dot plot {3, 3, 4, 5, 5, 5, 6, 7}, how many values are LESS than 5?", "3",
                "Strictly less than 5 means 3, 3, and 4!", "3 values.",
                listOf("Values < 5: 3, 3, 4.", "Do not include 5.", "3 values."))
        )
    )

    private val lesson2 = LessonSpec(
        id = "u10_l2",
        unitId = 10,
        orderIndex = 2,
        title = "Mean, Median, Mode, Range & Outliers",
        subtitle = "Compute center & range, and pick median when outliers skew data",
        standardCode = "6.NR.2.3",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "Mean (Balance), Median (Sorted Middle), Mode & Range",
                body = "• Mean = Sum ÷ Count\n• Median = middle of SORTED list (average middle two if even count)\n• Mode = most frequent\n• Range = Max − Min!",
                highlightFormula = "Mean = Sum ÷ n     |     Range = Max − Min",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "2,4,4,6,9")
            ),
            TeachStep(
                headline = "Outliers Pull the Mean—Median Stays Steady!",
                body = "In {$8, $10, $10, $12, $60}, the $60 outlier yanks the mean to $20, while the median stays right at $10!",
                highlightFormula = "Skewed / Outlier → Use Median!   |   Symmetric → Use Mean!",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "8,10,10,12,60")
            )
        ),
        pretestQuestions = listOf(
            numQ("u10_l2_pre1", 10, "u10_l2", "6.NR.2.3", D, "Find the mean of: 4, 6, 6, 8, 11.", "7",
                "Sum = 35; divide by 5.", "7.",
                listOf("Sum = 35.", "35 ÷ 5 = 7.", "Mean is 7.")),
            numQ("u10_l2_pre2", 10, "u10_l2", "6.NR.2.3", D, "Find the median of: 19, 12, 25, 16, 14, 22.", "17.5",
                "Sort: 12, 14, 16, 19, 22, 25.", "(16 + 19) ÷ 2 = 17.5.",
                listOf("Sorted: 12, 14, 16, 19, 22, 25.", "Average 16 and 19.", "17.5.")),
            numQ("u10_l2_pre3", 10, "u10_l2", "6.NR.2.3", D, "Find the range of: 14, 9, 27, 18, 31, 12.", "22",
                "31 − 9.", "22.",
                listOf("Max = 31, Min = 9.", "31 − 9 = 22.", "Range is 22."))
        ),
        guidedQuestion = numQ("u10_l2_gq", 10, "u10_l2", "6.NR.2.3", D,
            "Find the mean of: 2, 4, 4, 6, 9.", "5",
            "Add 2 + 4 + 4 + 6 + 9 = 25.",
            "25 ÷ 5 = 5.",
            listOf("Sum = 25.", "Count = 5.", "Mean = 25 ÷ 5 = 5."),
            VisualToolType.DOT_PLOT_MEAN, mapOf("values" to "2,4,4,6,9")),
        practiceQuestions = listOf(
            numQ("u10_l2_p1", 10, "u10_l2", "6.NR.2.3", D, "Find the median of: 82, 95, 74, 88, 90, 78.", "85",
                "Sorted: 74, 78, 82, 88, 90, 95.", "(82 + 88) ÷ 2 = 85.",
                listOf("Sort values.", "Middle pair: 82 and 88.", "Median = 85.")),
            mcq("u10_l2_p2", 10, "u10_l2", "6.NR.2.5", D, "Five friends earned $8, $10, $10, $12, and $60. Which center best represents a typical friend?",
                "Median ($10), because the $60 outlier pulls the mean up to $20",
                listOf("Mean ($20)", "Range ($52)", "Maximum ($60)"),
                "$60 is an outlier.", "Median ($10) resists the outlier.",
                listOf("Mean = $20 (above 4 of 5 friends).", "Median = $10.", "Median best fits skewed data.")),
            numQ("u10_l2_p3", 10, "u10_l2", "6.NR.2.3", D, "Liam wants a mean of 90 across 4 quizzes. First three are 86, 92, and 88. What does he need on the 4th?", "94",
                "4 × 90 = 360.", "360 − 266 = 94.",
                listOf("Total needed = 360.", "Current sum = 266.", "360 − 266 = 94.")),
            numQ("u10_l2_p4", 10, "u10_l2", "6.NR.2.3", D, "Find the mode of: 7, 3, 9, 5, 7, 3, 7, 8.", "7",
                "7 appears three times!", "7.",
                listOf("Count frequencies.", "7 appears 3 times.", "Mode = 7.")),
            mcq("u10_l2_p5", 10, "u10_l2", "6.NR.2.5", D, "Removing 100 from {10, 12, 12, 14, 100} changes which measure the MOST?",
                "Mean", listOf("Median", "Mode", "Minimum"),
                "Mean drops from 29.6 to 12!", "Mean.",
                listOf("With 100: mean = 29.6, median = 12.", "Without 100: mean = 12, median = 12.", "Mean changes most."))
        )
    )

    private val lesson3 = LessonSpec(
        id = "u10_l3",
        unitId = 10,
        orderIndex = 3,
        title = "Box Plots & Interquartile Range (IQR)",
        subtitle = "Slice sorted data into four 25% quarters and find Q3 − Q1",
        standardCode = "6.NR.2.4",
        estimatedMinutes = 10,
        teachSteps = listOf(
            TeachStep(
                headline = "5-Number Summary & 25% Quarters",
                body = "Min — [ Q1 | Median | Q3 ] — Max splits sorted data into four equal 25% sections! The box from Q1 to Q3 holds the middle 50%.",
                highlightFormula = "Each Section = 25%   |   Box (Q1 to Q3) = Middle 50%",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "2,4,5,7,9,10,12")
            ),
            TeachStep(
                headline = "Interquartile Range: IQR = Q3 − Q1",
                body = "Exclude the middle median when n is odd to find Q1 (median of lower half) and Q3 (median of upper half), then subtract Q3 − Q1!",
                highlightFormula = "IQR = Q3 − Q1",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "2,4,5,7,9,10,12")
            )
        ),
        pretestQuestions = listOf(
            numQ("u10_l3_pre1", 10, "u10_l3", "6.NR.2.4", D, "For sorted data 4, 6, 7, 10, 12, 15, 18, what is Q1?", "6",
                "Lower half below 10 is (4, 6, 7).", "6.",
                listOf("Median = 10.", "Lower half = 4, 6, 7.", "Q1 = 6.")),
            numQ("u10_l3_pre2", 10, "u10_l3", "6.NR.2.4", D, "A box plot has Q1 = 18 and Q3 = 30. What is the IQR?", "12",
                "30 − 18.", "12.",
                listOf("IQR = Q3 − Q1.", "30 − 18 = 12.", "12.")),
            mcq("u10_l3_pre3", 10, "u10_l3", "6.NR.2.4", D, "What percent of data sits inside the box from Q1 to Q3?",
                "50%", listOf("25%", "75%", "100%"),
                "Two quarters (25% + 25%).", "50%.",
                listOf("Q1 = 25th percentile.", "Q3 = 75th percentile.", "75% − 25% = 50%."))
        ),
        guidedQuestion = numQ("u10_l3_gq", 10, "u10_l3", "6.NR.2.4", D,
            "Find the IQR of the sorted data set: 2, 4, 5, 7, 9, 10, 12.", "6",
            "Median is 7; lower half (2, 4, 5) gives Q1 = 4, upper half (9, 10, 12) gives Q3 = 10.",
            "10 − 4 = 6.",
            listOf("Median = 7.", "Q1 = 4 and Q3 = 10.", "IQR = 10 − 4 = 6."),
            VisualToolType.DOT_PLOT_MEAN, mapOf("values" to "2,4,5,7,9,10,12")),
        practiceQuestions = listOf(
            mcq("u10_l3_p1", 10, "u10_l3", "6.NR.2.4", D, "Box plot: Min = 60, Q1 = 72, Median = 80, Q3 = 88, Max = 96. What percent scored 72 or higher?",
                "75%", listOf("25%", "50%", "88%"),
                "Three quarters sit above Q1 = 72!", "75%.",
                listOf("Q1 = 72 is the 25% mark.", "Three 25% sections lie above 72.", "75%.")),
            numQ("u10_l3_p2", 10, "u10_l3", "6.NR.2.4", D, "Find Q3 of sorted set: 10, 12, 15, 18, 20, 24, 28, 30.", "26",
                "Upper half: 20, 24, 28, 30.", "(24 + 28) ÷ 2 = 26.",
                listOf("Upper 4 values: 20, 24, 28, 30.", "Average 24 and 28.", "Q3 = 26.")),
            numQ("u10_l3_p3", 10, "u10_l3", "6.NR.2.4", D, "Find the IQR of sorted set: 5, 8, 10, 14, 17, 20, 25.", "12",
                "Q1 = 8, Q3 = 20.", "20 − 8 = 12.",
                listOf("Q1 = 8.", "Q3 = 20.", "IQR = 12.")),
            mcq("u10_l3_p4", 10, "u10_l3", "6.NR.2.6", D, "For strongly skewed data with an extreme outlier, which center & spread pair is best?",
                "Median and Interquartile Range (IQR)",
                listOf("Mean and Range", "Mean and MAD", "Mode and Maximum"),
                "Pick the outlier-resistant pair!", "Median and IQR.",
                listOf("Outliers distort mean and total range.", "Median and IQR use middle quartiles.", "Median and IQR.")),
            numQ("u10_l3_p5", 10, "u10_l3", "6.NR.2.4", D, "Find the IQR of sorted set: 12, 15, 18, 20, 24, 29, 35.", "14",
                "Q1 = 15, Q3 = 29.", "29 − 15 = 14.",
                listOf("Q1 = 15.", "Q3 = 29.", "29 − 15 = 14."))
        )
    )

    private val lesson4 = LessonSpec(
        id = "u10_l4",
        unitId = 10,
        orderIndex = 4,
        title = "Mean Absolute Deviation (MAD) & Comparing Distributions",
        subtitle = "Average the distances from the mean to judge consistency",
        standardCode = "6.NR.2.3",
        estimatedMinutes = 11,
        teachSteps = listOf(
            TeachStep(
                headline = "3-Step MAD Recipe",
                body = "1) Find the mean.\n2) Find each value's positive distance |x − mean|.\n3) Average those distances! For {2, 4, 6, 8}: mean = 5, distances = {3, 1, 1, 3}, MAD = 8 ÷ 4 = 2!",
                highlightFormula = "MAD = (Sum of |value − mean|) ÷ n",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "2,4,6,8")
            ),
            TeachStep(
                headline = "Smaller MAD = Greater Consistency!",
                body = "If two players average 14 ppg, MAD = 1.5 means super steady ~14 every game, while MAD = 6.2 means wild ups and downs!",
                highlightFormula = "Smaller MAD / Smaller IQR  ⇒  More Consistent!",
                visualType = VisualToolType.DOT_PLOT_MEAN,
                visualConfig = mapOf("values" to "13,14,14,15")
            )
        ),
        pretestQuestions = listOf(
            numQ("u10_l4_pre1", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 3, 5, 7, 9.", "2",
                "Mean = 6; distances = 3, 1, 1, 3.", "8 ÷ 4 = 2.",
                listOf("Mean = 6.", "Distances: 3, 1, 1, 3.", "MAD = 8 ÷ 4 = 2.")),
            numQ("u10_l4_pre2", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 10, 10, 10, 10.", "0",
                "Every value equals the mean 10!", "0.",
                listOf("Mean = 10.", "All distances = 0.", "MAD = 0.")),
            mcq("u10_l4_pre3", 10, "u10_l4", "6.NR.2.6", D, "Team A has MAD = 2.1 and Team B has MAD = 5.8. Which team has more consistent scores?",
                "Team A", listOf("Team B", "Equal consistency", "Cannot tell from MAD"),
                "Smaller MAD = tighter clustering.", "Team A.",
                listOf("MAD measures spread around the mean.", "2.1 < 5.8.", "Team A is more consistent."))
        ),
        guidedQuestion = numQ("u10_l4_gq", 10, "u10_l4", "6.NR.2.3", D,
            "Find the Mean Absolute Deviation (MAD) of: 2, 4, 6, 8.", "2",
            "Mean = (2+4+6+8)÷4 = 5.",
            "Distances from 5 are 3, 1, 1, 3 → average them!",
            listOf("Mean = 5.", "Distances: |2−5|=3, |4−5|=1, |6−5|=1, |8−5|=3.", "MAD = 8 ÷ 4 = 2."),
            VisualToolType.DOT_PLOT_MEAN, mapOf("values" to "2,4,6,8")),
        practiceQuestions = listOf(
            numQ("u10_l4_p1", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 10, 12, 14, 16, 18.", "2.4",
                "Mean = 14; distances = 4, 2, 0, 2, 4.", "12 ÷ 5 = 2.4.",
                listOf("Mean = 14.", "Distances sum = 12.", "MAD = 12 ÷ 5 = 2.4.")),
            mcq("u10_l4_p2", 10, "u10_l4", "6.NR.2.6", D, "Player A (mean 14, MAD 1.5) vs. Player B (mean 14, MAD 6.2): what is true?",
                "Player A scores much more consistently near 14 points each game",
                listOf("Player B has a higher average", "Player A has a wider spread", "Player B never scores below 14"),
                "Smaller MAD = more consistent!", "Player A.",
                listOf("Same mean 14.", "1.5 < 6.2.", "Player A is much more consistent.")),
            numQ("u10_l4_p3", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 70, 80, 80, 80, 90.", "4",
                "Mean = 80; distances = 10, 0, 0, 0, 10.", "20 ÷ 5 = 4.",
                listOf("Mean = 80.", "Distances sum = 20.", "20 ÷ 5 = 4.")),
            numQ("u10_l4_p4", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 1, 5, 6, 8.", "2",
                "Mean = 20 ÷ 4 = 5; distances from 5 are 4, 0, 1, 3.", "8 ÷ 4 = 2.",
                listOf("Mean = 5.", "Distances: 4 + 0 + 1 + 3 = 8.", "8 ÷ 4 = 2.")),
            mcq("u10_l4_p5", 10, "u10_l4", "6.NR.2.6", D, "City X (Median 65°F, IQR 6°F) vs. City Y (Median 65°F, IQR 19°F): which statement is true?",
                "Both cities have the same typical temperature, but City Y has much greater temperature variability",
                listOf("City X is hotter on average", "City Y is more consistent", "Both have identical ranges"),
                "Larger IQR (19 vs 6) = greater variability!", "City Y varies more.",
                listOf("Medians match at 65°F.", "IQR 19°F > 6°F.", "City Y has greater variability."))
        )
    )

    val unit = UnitSpec(
        id = 10,
        title = "Statistics, Data Displays & Variability",
        subtitle = "Dot plots, histograms, center, box plots, IQR & MAD",
        standardCodes = "6.NR.2",
        domain = D,
        accentHex = 0xFF6366F1,
        visualType = VisualToolType.DOT_PLOT_MEAN,
        lessons = listOf(lesson1, lesson2, lesson3, lesson4),
        testOutQuestions = listOf(
            mcq("u10_to_1", 10, "u10_l1", "6.NR.2.1", D, "Which question is statistical?",
                "How many pets does each 6th grader at East Cobb Middle own?",
                listOf("How many sides does an octagon have?", "What year is it?", "How many feet are in a yard?"),
                "Expects varying numerical answers!", "Pets per student.",
                listOf("Pets vary from student to student.", "Others are fixed facts.", "Pets question is statistical.")),
            numQ("u10_to_2", 10, "u10_l2", "6.NR.2.3", D, "Find the mean of: 11, 15, 19, 21, 24.", "18",
                "Sum = 90.", "90 ÷ 5 = 18.",
                listOf("Sum = 90.", "Divide by 5.", "18.")),
            numQ("u10_to_3", 10, "u10_l3", "6.NR.2.4", D, "Find the IQR of sorted set: 6, 9, 11, 15, 18, 22, 27.", "13",
                "Q1 = 9, Q3 = 22.", "22 − 9 = 13.",
                listOf("Q1 = 9.", "Q3 = 22.", "22 − 9 = 13.")),
            numQ("u10_to_4", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 4, 8, 8, 12.", "2",
                "Mean = 8; distances = 4, 0, 0, 4.", "8 ÷ 4 = 2.",
                listOf("Mean = 8.", "Distances sum = 8.", "8 ÷ 4 = 2.")),
            mcq("u10_to_5", 10, "u10_l3", "6.NR.2.4", D, "Box plot: Min=10, Q1=20, Median=25, Q3=35, Max=50. What percent of values are 35 or LESS?",
                "75%", listOf("25%", "50%", "35%"),
                "Q3 is the 75th percentile!", "75%.",
                listOf("Three quarters sit at or below Q3.", "25% × 3 = 75%.", "75%."))
        ),
        miniTestQuestions = listOf(
            numQ("u10_mt_1", 10, "u10_l2", "6.NR.2.3", D, "Zoe's mean on 3 tests is 88. If she scores 96 on the 4th, what is her new mean?", "90",
                "264 + 96 = 360.", "360 ÷ 4 = 90.",
                listOf("3 × 88 = 264.", "264 + 96 = 360.", "360 ÷ 4 = 90.")),
            numQ("u10_mt_2", 10, "u10_l2", "6.NR.2.3", D, "Four quizzes have mean 85, and a 5th is 95. Find the new mean.", "87",
                "340 + 95 = 435.", "435 ÷ 5 = 87.",
                listOf("4 × 85 = 340.", "340 + 95 = 435.", "435 ÷ 5 = 87.")),
            numQ("u10_mt_3", 10, "u10_l3", "6.NR.2.4", D, "Find the median of: 15, 8, 22, 11, 19.", "15",
                "Sort: 8, 11, 15, 19, 22.", "15.",
                listOf("Sorted: 8, 11, 15, 19, 22.", "Middle 3rd value.", "15.")),
            numQ("u10_mt_4", 10, "u10_l2", "6.NR.2.3", D, "Find the range of: 42, 19, 55, 28, 61.", "42",
                "61 − 19.", "42.",
                listOf("Max = 61, Min = 19.", "61 − 19 = 42.", "42.")),
            numQ("u10_mt_5", 10, "u10_l4", "6.NR.2.3", D, "Find the MAD of: 5, 7, 9, 11, 13.", "2.4",
                "Mean = 9; distances = 4, 2, 0, 2, 4.", "12 ÷ 5 = 2.4.",
                listOf("Mean = 9.", "Sum of distances = 12.", "12 ÷ 5 = 2.4.")),
            numQ("u10_mt_6", 10, "u10_l1", "6.NR.2.2", D, "Histogram bins: 0–4 (3), 5–9 (7), 10–14 (5). How many values are LESS than 10?", "10",
                "Add 0–4 (3) and 5–9 (7)!", "10.",
                listOf("Bins < 10 are 0–4 and 5–9.", "3 + 7 = 10.", "10 values.")),
            numQ("u10_mt_7", 10, "u10_l3", "6.NR.2.4", D, "Box plot: Min=12, Q1=16, Median=21, Q3=28, Max=34. Find the IQR.", "12",
                "28 − 16.", "12.",
                listOf("Q3 = 28, Q1 = 16.", "28 − 16 = 12.", "12.")),
            mcq("u10_mt_8", 10, "u10_l4", "6.NR.2.6", D, "What does a MAD of 0 tell you about a data set?",
                "Every value in the data set is identical",
                listOf("The mean must be 0", "Half the numbers are negative", "There is one huge outlier"),
                "Zero distance from the mean for every point!", "All values are equal.",
                listOf("Distances |x − mean| are all 0.", "Every value equals the mean.", "All values are identical."))
        )
    )
}
