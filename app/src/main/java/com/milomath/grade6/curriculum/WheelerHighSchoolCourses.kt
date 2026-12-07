package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.model.WatchExampleStep

/**
 * Wheeler High School & STEM Magnet Math Progression (9th–12th):
 * Honors Geometry, Honors Advanced Algebra (Alg II), AP Precalculus, AP Calculus AB/BC, AP Statistics.
 */
object WheelerHighSchoolCourses {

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
    ) = QuickQSpec(prompt, correct, wrongs, h1, h2, listOf(s1, s2, s3, s4), isNumeric = isNum)

    private fun ws(m: String, s: String, n: String) = WatchExampleStep(m, s, n)

    // ==================== WHEELER 9TH: HONORS GEOMETRY ====================
    val geometryUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 9101,
            title = "Congruence, Right-Triangle Trig & Circles",
            subtitle = "Triangle proofs, SOH-CAH-TOA, special right triangles & circle theorems",
            standardCodes = "G.GSR • SOH-CAH-TOA",
            domain = Domain.GEOMETRIC_SPATIAL,
            accentHex = 0xFF06B6D4,
            visualType = VisualToolType.POLYGON_NET,
            lessons = listOf(
                buildCourseLesson(
                    id = "wg_l1", unitId = 9101, orderIndex = 1,
                    title = "Right-Triangle Trigonometry (SOH-CAH-TOA)",
                    subtitle = "Sine, Cosine, Tangent, inverse trig & 30-60-90 / 45-45-90 triangles",
                    standardCode = "G.GSR.6",
                    domain = Domain.GEOMETRIC_SPATIAL,
                    ixlSkillName = "IXL Geometry: Trigonometric Ratios (sin, cos, tan)",
                    ixlUrl = "https://www.ixl.com/math/geometry/trigonometric-ratios-sin-cos-and-tan",
                    miloTip = "Stand AT your reference angle θ: label Hypotenuse (across from 90°), Opposite (across from θ), and Adjacent (touching θ)!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: sin θ = Opp / Hyp in a 5-12-13 Triangle",
                    watchSteps = listOf(
                        ws("Angle θ opposite 5, adjacent 12, hyp 13", "First label Opposite (5), Adjacent (12), and Hypotenuse (13)!", "Step 1: Label O, A, H"),
                        ws("SOH:  sin θ = Opposite / Hypotenuse = 5/13", "Sine uses Opposite over Hypotenuse!", "Step 2: Apply SOH"),
                        ws("CAH:  cos θ = Adjacent / Hypotenuse = 12/13", "Cosine uses Adjacent over Hypotenuse!", "Step 3: Apply CAH"),
                        ws("TOA:  tan θ = Opposite / Adjacent = 5/12  ✓", "Tangent uses Opposite over Adjacent!", "Rule: SOH-CAH-TOA")
                    ),
                    teachSteps = listOf(
                        TeachStep("SOH-CAH-TOA", "sin = Opp/Hyp | cos = Adj/Hyp | tan = Opp/Adj. Use sin⁻¹, cos⁻¹, tan⁻¹ when hunting for an ANGLE!", "sin θ = O/H"),
                        TeachStep("Special Right Triangles", "45°-45°-90° sides are x : x : x√2.  30°-60°-90° sides are x : x√3 : 2x!", "30-60-90: 1 : √3 : 2")
                    ),
                    pretest = listOf(
                        q("In a 3-4-5 right triangle, what is tan θ if Opposite = 3 and Adjacent = 4?", "3/4", listOf("3/5", "4/5", "4/3"), "TOA: Tangent = Opposite / Adjacent.", "3 ÷ 4.", "Opposite = 3, Adjacent = 4.", "tan θ = 3/4.", "0.75.", "3/4"),
                        q("In a 30°-60°-90° triangle, the short leg (opposite 30°) is 7. How long is the hypotenuse?", "14", listOf("7√3", "7√2", "3.5"), "Hypotenuse is ALWAYS 2 × short leg!", "2 × 7.", "30-60-90 ratio is 1 : √3 : 2.", "Short leg = 7 → Hypotenuse = 2(7) = 14.", "Long leg = 7√3.", "Answer: 14.", true),
                        q("Which postulate does NOT prove two triangles congruent?", "SSA (or AAA)", listOf("SAS", "ASA", "HL"), "Angle-Side-Side does NOT guarantee congruence!", "Remember SSS, SAS, ASA, AAS, HL work.", "SSS, SAS, ASA, AAS, and HL all work.", "AAA only proves Similarity (~).", "SSA is ambiguous.", "SSA (or AAA)")
                    ),
                    guided = q("If cos θ = 0.5, what is θ in degrees (0° < θ < 90°)?", "60", listOf("30", "45", "90"), "Think of a 30-60-90 triangle (1 : √3 : 2)!", "Adjacent/Hypotenuse = 1/2 at 60°!", "Adjacent = 1, Hypotenuse = 2.", "That touches the 60° angle.", "cos(60°) = 1/2 = 0.5.", "Answer: 60.", true),
                    practice = listOf(
                        q("An inscribed angle intercepts a 110° arc on a circle. What is the inscribed angle?", "55", listOf("110", "220", "70"), "Inscribed angle = HALF of its intercepted arc!", "110° ÷ 2.", "Central angle = arc (110°).", "Inscribed angle = (1/2) × 110°.", "= 55°.", "Answer: 55.", true),
                        q("A 45°-45°-90° square has side length 8. What is its diagonal?", "8√2", listOf("8", "16", "8√3"), "45-45-90 hypotenuse = leg × √2.", "8 × √2.", "Diagonal splits square into 45-45-90.", "Multiply leg 8 by √2.", "8√2.", "8√2"),
                        q("What is the sum of interior angles of a hexagon (6 sides)?", "720", listOf("360", "540", "900"), "Formula: (n − 2) × 180°.", "(6 − 2) × 180°.", "n = 6 → 6 − 2 = 4 triangles.", "4 × 180° = 720°.", "Each regular angle = 120°.", "Answer: 720.", true)
                    )
                )
            )
        )
    )

    // ==================== WHEELER: HONORS ADVANCED ALGEBRA ====================
    val advAlgebraUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 9201,
            title = "Complex Numbers, Polynomials & Logarithms",
            subtitle = "Imaginary unit i = √(−1), rational zeros & log/exponential inverses",
            standardCodes = "AA.PAR • LOGS",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF8B5CF6,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "waa_l1", unitId = 9201, orderIndex = 1,
                    title = "Logarithms & Complex Numbers (a + bi)",
                    subtitle = "log_b(y) = x ⟺ bˣ = y, log laws & complex multiplication",
                    standardCode = "AA.FGR.3",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Algebra 2: Evaluate Logarithms",
                    ixlUrl = "https://www.ixl.com/math/algebra-2/evaluate-logarithms",
                    miloTip = "A logarithm IS an exponent! Read log_b(x) as: 'What exponent do I put on b to get x?'",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Evaluate: log₂(32) + log₃(1/9)",
                    watchSteps = listOf(
                        ws("log₂(32) = ?   →   2^? = 32", "Ask: 2 to what power equals 32? 2⁵ = 32!", "Step 1: Rewrite as exponent"),
                        ws("log₂(32) = 5", "First term equals 5.", "Step 2: First log value"),
                        ws("log₃(1/9) → 3^? = 1/9 = 3⁻² → −2", "Fractions give negative powers: 3⁻² = 1/9!", "Step 3: Negative power"),
                        ws("5 + (−2) = 3  ✓", "Sum is 3!", "Rule: log_b(bˣ) = x")
                    ),
                    teachSteps = listOf(
                        TeachStep("Log Rules Mirror Exponent Rules", "log(AB) = log A + log B | log(A/B) = log A − log B | log(Aᵏ) = k log A!", "Bring exponents out front!"),
                        TeachStep("Complex Unit i", "i = √(−1), so i² = −1! Always replace i² with −1 when FOILing (a + bi)(c + di).", "i² = −1")
                    ),
                    pretest = listOf(
                        q("Evaluate log₅(125).", "3", listOf("5", "25", "1/3"), "5^? = 125.", "5 × 5 × 5 = 125.", "5¹=5, 5²=25, 5³=125.", "Exponent is 3.", "log₅(125) = 3.", "Answer: 3.", true),
                        q("Simplify (3 + 2i) + (5 − 7i).", "8 − 5i", listOf("8 + 5i", "15 − 14i", "8 − 9i"), "Combine real parts and imaginary parts separately.", "3+5=8; 2i−7i=−5i.", "Real: 3 + 5 = 8.", "Imaginary: 2i − 7i = −5i.", "8 − 5i.", "8 − 5i"),
                        q("If i² = −1, what is i⁴?", "1", listOf("-1", "i", "-i"), "i⁴ = (i²)² = (−1)².", "(−1)(−1) = +1!", "i² = −1.", "i⁴ = (i²)² = (−1)² = 1.", "Cycle: i, −1, −i, 1.", "Answer: 1.", true)
                    ),
                    guided = q("Solve log₃(x − 1) = 4.", "82", listOf("13", "65", "80"), "Convert log to exponential: x − 1 = 3⁴!", "3⁴ = 81.", "Rewrite: x − 1 = 3⁴.", "3⁴ = 81.", "x = 81 + 1 = 82.", "Answer: 82.", true),
                    practice = listOf(
                        q("Multiply (2 + 3i)(2 − 3i).", "13", listOf("4 − 9i", "-5", "13 − 12i"), "Difference of squares: 4 − 9i², and i² = −1!", "4 − 9(−1) = 4 + 9.", "(2)² − (3i)² = 4 − 9i².", "Replace i² = −1: 4 − 9(−1).", "4 + 9 = 13 (conjugates always give a real number!).", "Answer: 13.", true),
                        q("Condense log₂(x) + 3 log₂(y) into a single log.", "log₂(xy³)", listOf("log₂(x + 3y)", "3 log₂(xy)", "log₂(xy)³"), "Power rule turns 3 log y into log(y³), then + becomes ×!", "log₂(x) + log₂(y³).", "Move 3 inside as exponent: log₂(y³).", "Combine sum into product: log₂(xy³).", "Single logarithm achieved.", "log₂(xy³)"),
                        q("According to the Remainder Theorem, when P(x) = x³ − 2x + 5 is divided by (x − 2), what is the remainder?", "9", listOf("5", "1", "11"), "Plug x = 2 directly into P(x)!", "P(2) = 2³ − 2(2) + 5.", "P(2) = 8 − 4 + 5.", "= 9.", "Remainder = P(2) = 9.", "Answer: 9.", true)
                    )
                )
            )
        )
    )

    // ==================== WHEELER STEM: AP PRECALCULUS ====================
    val precalcUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 9301,
            title = "Unit Circle, Trig Identities & Polar/Vectors",
            subtitle = "Radians, exact unit circle values, Pythagorean identities & limits intro",
            standardCodes = "AP PRECALC",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF2563EB,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "wpc_l1", unitId = 9301, orderIndex = 1,
                    title = "Radians & Exact Unit Circle Values",
                    subtitle = "(cos θ, sin θ) around 2π radians & sin²θ + cos²θ = 1",
                    standardCode = "PC.TRIG",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Precalculus: Find Trigonometric Ratios Using the Unit Circle",
                    ixlUrl = "https://www.ixl.com/math/precalculus/find-trigonometric-ratios-using-the-unit-circle",
                    miloTip = "On the Unit Circle, x = cos θ and y = sin θ! And convert degrees ↔ radians using π rad = 180°!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Find: sin(5π/6) and cos(5π/6)",
                    watchSteps = listOf(
                        ws("5π/6 rad = 5(180°)/6 = 150°", "150° sits in Quadrant II (30° above the negative x-axis)!", "Step 1: Quadrant & reference angle"),
                        ws("Reference angle π/6 (30°):  cos = √3/2, sin = 1/2", "At 30°, x is long (√3/2) and y is short (1/2).", "Step 2: Reference values"),
                        ws("Quadrant II signs: (−x, +y)", "In Quadrant II, cosine (x) is NEGATIVE and sine (y) is POSITIVE!", "Step 3: Quadrant II signs"),
                        ws("cos(5π/6) = −√3/2  |  sin(5π/6) = +1/2  ✓", "Check: (−√3/2)² + (1/2)² = 3/4 + 1/4 = 1!", "Rule: (x, y) = (cos θ, sin θ)")
                    ),
                    teachSteps = listOf(
                        TeachStep("30-45-60 Unit Circle Values", "π/6 (30°): (√3/2, 1/2) | π/4 (45°): (√2/2, √2/2) | π/3 (60°): (1/2, √3/2).", "x = cos θ, y = sin θ"),
                        TeachStep("Pythagorean Identity", "sin²θ + cos²θ = 1 holds for EVERY angle θ!", "1 + tan²θ = sec²θ")
                    ),
                    pretest = listOf(
                        q("Convert 120° to radians.", "2π/3", listOf("π/3", "3π/4", "5π/6"), "Multiply 120 × (π / 180).", "120/180 reduces by 60 to 2/3.", "120° × π/180°.", "Divide numerator & denominator by 60.", "2π/3 radians.", "2π/3"),
                        q("What is sin(π/2)?", "1", listOf("0", "-1", "√2/2"), "π/2 = 90° (top of the unit circle: (0, 1))!", "y-coordinate at (0, 1).", "At π/2, point is (0, 1).", "sin θ = y-coordinate.", "sin(π/2) = 1.", "Answer: 1.", true),
                        q("If sin θ = 3/5 in Quadrant I, what is cos θ?", "4/5", listOf("2/5", "-4/5", "5/3"), "Use sin²θ + cos²θ = 1 (or 3-4-5 triangle!).", "9/25 + cos²θ = 25/25.", "cos²θ = 1 − 9/25 = 16/25.", "Quadrant I → positive root.", "cos θ = 4/5.", "4/5")
                    ),
                    guided = q("Find cos(π).", "-1", listOf("1", "0", "Undefined"), "π = 180° sits at (−1, 0) on the unit circle.", "x-coordinate = −1.", "180° is far left on unit circle: (−1, 0).", "cos θ = x-coordinate.", "cos(π) = −1.", "-1", true),
                    practice = listOf(
                        q("What is the period of y = 3 sin(2x)?", "π", listOf("2π", "3", "π/2"), "Period = 2π / |B| where B = 2.", "2π / 2 = π.", "Formula: T = 2π / B.", "Here B = 2.", "2π / 2 = π.", "π"),
                        q("In polar coordinates, convert (r, θ) = (4, π/3) to rectangular x.", "2", listOf("2√3", "4", "1"), "x = r cos θ.", "4 × cos(60°) = 4 × (1/2).", "x = 4 cos(π/3).", "cos(π/3) = 1/2.", "4 × 1/2 = 2.", "Answer: 2.", true),
                        q("What is sin²(17°) + cos²(17°)?", "1", listOf("0", "0.5", "Need calculator"), "Pythagorean identity holds for ANY angle θ!", "sin²θ + cos²θ ≡ 1.", "Identity: sin²θ + cos²θ = 1.", "Plug θ = 17° → always 1.", "No calculator needed!", "Answer: 1.", true)
                    )
                )
            )
        )
    )

    // ==================== WHEELER STEM: AP CALCULUS AB / BC ====================
    val apCalcUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 9401,
            title = "Limits, Derivatives & Integrals (AP Calc AB/BC)",
            subtitle = "Power/Chain/Product rules, FTC integrals & Taylor series",
            standardCodes = "AP CALC",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF10B981,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "wac_l1", unitId = 9401, orderIndex = 1,
                    title = "Derivatives, Chain Rule & FTC Integrals",
                    subtitle = "d/dx[xⁿ], Chain Rule, definite integrals & Maclaurin series",
                    standardCode = "CALC.DIFF.INT",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Calculus: Power, Product, Quotient & Chain Rules",
                    ixlUrl = "https://www.ixl.com/math/calculus/chain-rule",
                    miloTip = "Derivative = instantaneous slope; Integral = signed area! Always multiply by the derivative of the INSIDE function on Chain Rule!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Differentiate: f(x) = (3x² + 1)⁴",
                    watchSteps = listOf(
                        ws("Outer: u⁴ → 4u³   |   Inner: u = 3x² + 1", "Identify the outer power ()⁴ and inside expression 3x² + 1!", "Step 1: Split outer vs. inner"),
                        ws("d/dx[outer] = 4(3x² + 1)³", "Bring down the 4 and drop the exponent to 3 (keep inside untouched!).", "Step 2: Differentiate outer"),
                        ws("Multiply by d/dx[inner] = 6x", "Chain Rule multiplies by the derivative of the inside: 6x!", "Step 3: Multiply by inside derivative"),
                        ws("f'(x) = 24x(3x² + 1)³  ✓", "4 · 6x = 24x, giving 24x(3x² + 1)³!", "Rule: d/dx[f(g(x))] = f'(g(x))·g'(x)")
                    ),
                    teachSteps = listOf(
                        TeachStep("Power & Trig Derivatives", "d/dx[xⁿ] = n x^(n−1) | d/dx[sin x] = cos x | d/dx[cos x] = −sin x | d/dx[eˣ] = eˣ | d/dx[ln x] = 1/x.", "Derivatives give slope"),
                        TeachStep("Fundamental Theorem of Calculus", "∫_a^b f(x) dx = F(b) − F(a), where F'(x) = f(x). And d/dx ∫_a^x f(t) dt = f(x)!", "Anti-differentiate, then F(b)−F(a)")
                    ),
                    pretest = listOf(
                        q("Find f'(2) for f(x) = x³ − 4x + 7.", "8", listOf("12", "4", "1"), "Power rule: f'(x) = 3x² − 4, then plug x = 2.", "3(4) − 4.", "f'(x) = 3x² − 4.", "f'(2) = 3(2²) − 4.", "12 − 4 = 8.", "Answer: 8.", true),
                        q("Evaluate ∫₀³ 2x dx.", "9", listOf("6", "18", "3"), "Antiderivative of 2x is x².", "Evaluate [x²]₀³ = 3² − 0².", "Antiderivative F(x) = x².", "F(3) − F(0) = 9 − 0.", "= 9.", "Answer: 9.", true),
                        q("Evaluate lim_{x→3} (x² − 9) / (x − 3).", "6", listOf("0", "Undefined", "3"), "Factor x² − 9 = (x − 3)(x + 3) and cancel!", "Plug x = 3 into (x + 3).", "(x−3)(x+3)/(x−3) = x + 3 (x ≠ 3).", "As x → 3, x + 3 → 6.", "Removable discontinuity at y = 6.", "Answer: 6.", true)
                    ),
                    guided = q("Find the derivative of y = sin(5x).", "5 cos(5x)", listOf("cos(5x)", "-5 cos(5x)", "5 sin(5x)"), "Chain rule: cos(5x) times d/dx[5x].", "5 · cos(5x).", "Outer d/du[sin u] = cos u.", "Inner d/dx[5x] = 5.", "Multiply: 5 cos(5x).", "5 cos(5x)"),
                    practice = listOf(
                        q("Find the critical number of f(x) = x² − 10x + 3.", "5", listOf("10", "-5", "3"), "Set f'(x) = 0!", "2x − 10 = 0.", "f'(x) = 2x − 10.", "2x − 10 = 0 → x = 5.", "Minimum occurs at x = 5.", "Answer: 5.", true),
                        q("(AP Calc BC) What is the radius of convergence R of Σ_{n=0}^∞ xⁿ / n! (for eˣ)?", "Infinity (converges for all real x)", listOf("R = 1", "R = 0", "R = e"), "Factorials grow faster than any power xⁿ!", "Ratio test limit = 0 < 1.", "Ratio test: |x^(n+1)/(n+1)! · n!/xⁿ| = |x|/(n+1).", "As n → ∞, limit = 0 for ALL x.", "Converges everywhere: R = ∞.", "Infinity (converges for all real x)"),
                        q("Evaluate d/dx [ln(x² + 1)].", "2x / (x² + 1)", listOf("1 / (x² + 1)", "2x ln(x² + 1)", "1 / (2x)"), "d/dx[ln u] = u' / u!", "u = x² + 1, u' = 2x.", "Formula: (d/dx ln u) = u' / u.", "u' = 2x.", "2x / (x² + 1).", "2x / (x² + 1)")
                    )
                )
            )
        )
    )

    // ==================== WHEELER STEM: AP STATISTICS ====================
    val apStatsUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 9501,
            title = "Z-Scores, Normal Curve & Hypothesis Testing",
            subtitle = "Empirical 68-95-99.7 rule, z = (x − μ)/σ, p-values & confidence intervals",
            standardCodes = "AP STATS",
            domain = Domain.NUMERICAL_REASONING,
            accentHex = 0xFFF59E0B,
            visualType = VisualToolType.DOT_PLOT_MEAN,
            lessons = listOf(
                buildCourseLesson(
                    id = "was_l1", unitId = 9501, orderIndex = 1,
                    title = "Z-Scores & 68–95–99.7 Normal Distributions",
                    subtitle = "Standardizing scores & reading p-values",
                    standardCode = "STATS.NORM",
                    domain = Domain.NUMERICAL_REASONING,
                    ixlSkillName = "IXL Algebra 2: Find Z-Values & Normal Distributions",
                    ixlUrl = "https://www.ixl.com/math/algebra-2/find-values-of-normal-variables",
                    miloTip = "z = (Value − Mean) ÷ SD counts how many standard deviations away from average you sit! Reject H₀ when p-value < α!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find z: Score 86, Mean 74, SD 6",
                    watchSteps = listOf(
                        ws("z = (x − μ) / σ = (86 − 74) / 6", "Subtract mean 74 from score 86, then divide by SD 6!", "Step 1: Plug into z-formula"),
                        ws("86 − 74 = +12", "86 sits 12 points above the mean.", "Step 2: Distance from mean"),
                        ws("12 ÷ 6 = +2.0", "12 points equals +2 standard deviations!", "Step 3: Divide by SD"),
                        ws("z = +2.0 (Top 2.5% by 68-95-99.7 rule!)  ✓", "95% lie within ±2 SD, leaving 2.5% in each tail!", "Rule: z = (x − μ) / σ")
                    ),
                    teachSteps = listOf(
                        TeachStep("68–95–99.7 Empirical Rule", "Within ±1 SD = 68% | Within ±2 SD = 95% | Within ±3 SD = 99.7% of a Normal distribution!", "Symmetric bell curve"),
                        TeachStep("p-Value Decision Rule", "'If p is low, the null H₀ must go!' Reject H₀ whenever p-value < significance level α (usually 0.05).", "p < α → Reject H₀")
                    ),
                    pretest = listOf(
                        q("Mean = 100, SD = 15. What is the z-score of 130?", "2", listOf("30", "1.5", "-2"), "z = (130 − 100) / 15.", "30 ÷ 15.", "130 − 100 = 30.", "30 ÷ 15 = 2.", "2 SD above the mean.", "Answer: 2.", true),
                        q("By the 68-95-99.7 rule, what % of data lies within ±1 SD of the mean?", "68", listOf("95", "50", "99.7"), "First tier of the 68-95-99.7 rule!", "68%.", "±1 SD = 68%.", "±2 SD = 95%.", "±3 SD = 99.7%.", "68", true),
                        q("If p-value = 0.018 and α = 0.05, what should you conclude?", "Reject H₀ (statistically significant)", listOf("Fail to reject H₀", "Accept H₀ as 100% true", "Increase sample size only"), "0.018 < 0.05 — p is low, so null must go!", "Compare 0.018 vs 0.05.", "0.018 < 0.05.", "Strong evidence against H₀.", "Reject H₀.", "Reject H₀ (statistically significant)")
                    ),
                    guided = q("What % of a Normal distribution lies ABOVE +2 standard deviations?", "2.5", listOf("5", "16", "0.15"), "95% is inside ±2 SD, leaving 5% split across BOTH tails!", "5% ÷ 2 = 2.5%.", "Outside ±2 SD: 100% − 95% = 5%.", "Normal curve is symmetric → two tails.", "Upper tail = 5% ÷ 2 = 2.5%.", "2.5", true),
                    practice = listOf(
                        q("A 95% confidence interval for mean GPA is (3.10, 3.50). What is the margin of error?", "0.2", listOf("0.4", "3.3", "0.05"), "Margin of error = half the width of the interval!", "(3.50 − 3.10) ÷ 2.", "Width = 3.50 − 3.10 = 0.40.", "Point estimate = 3.30.", "ME = 0.40 ÷ 2 = 0.20.", "0.2", true),
                        q("If sample size n quadruples (4×), what happens to the standard error σ/√n?", "Cut in half (÷ 2)", listOf("Cut to 1/4", "Doubles (× 2)", "Unchanged"), "n sits inside √n in the denominator!", "√4 = 2.", "New SE = σ / √(4n) = (1/2) σ/√n.", "Bigger sample shrinks spread by √4 = 2.", "Cut in half!", "Cut in half (÷ 2)"),
                        q("Which correlation r shows the STRONGEST linear relationship?", "-0.94", listOf("0.78", "-0.35", "0.02"), "Strength depends on |r| (closest to 1 or −1)!", "|−0.94| = 0.94 > 0.78.", "Compare magnitudes: 0.94, 0.78, 0.35, 0.02.", "Negative sign only means downward slope.", "−0.94 is strongest.", "-0.94")
                    )
                )
            )
        )
    )

    fun unitsForCourse(courseId: String): List<UnitSpec> = when (courseId) {
        "wheeler_geometry" -> geometryUnits
        "wheeler_adv_algebra" -> advAlgebraUnits
        "wheeler_precalc" -> precalcUnits
        "wheeler_ap_calc" -> apCalcUnits
        "ap_stats" -> apStatsUnits
        else -> emptyList()
    }
}
