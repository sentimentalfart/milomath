package com.milomath.grade6.curriculum

import com.milomath.grade6.model.Domain
import com.milomath.grade6.model.TeachStep
import com.milomath.grade6.model.UnitSpec
import com.milomath.grade6.model.VisualToolType
import com.milomath.grade6.model.WatchExampleStep

/**
 * College & Pure Mathematician Courses (aligned to Georgia Tech Distance Math taken by
 * Wheeler STEM Magnet seniors, plus Pure Mathematics Proof & Analysis).
 */
object CollegeMathematicianCourses {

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

    // ==================== GT MATH 1554: LINEAR ALGEBRA ====================
    val linearAlgebraUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 10101,
            title = "Vectors, Matrices & Linear Systems",
            subtitle = "Dot products, RREF, determinants & eigenvalues (GT MATH 1554)",
            standardCodes = "MATH 1554",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF6366F1,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "cla_l1", unitId = 10101, orderIndex = 1,
                    title = "Determinants, Inverses & Eigenvalues",
                    subtitle = "2×2 determinants, singular matrices & characteristic λ",
                    standardCode = "MATH 1554",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Precalculus: Determinant of a Matrix",
                    ixlUrl = "https://www.ixl.com/math/precalculus/determinant-of-a-matrix",
                    miloTip = "For A = [[a, b], [c, d]], det(A) = ad − bc! A matrix is invertible IF AND ONLY IF det(A) ≠ 0, and trace(A) = λ₁ + λ₂!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find Eigenvalues of [[4, 1], [2, 3]]",
                    watchSteps = listOf(
                        ws("det(A − λI) = (4 − λ)(3 − λ) − (1)(2) = 0", "Set up the characteristic equation det(A − λI) = 0!", "Step 1: Characteristic polynomial"),
                        ws("λ² − 7λ + 12 − 2 = λ² − 7λ + 10 = 0", "Expand (4 − λ)(3 − λ) − 2 = λ² − 7λ + 10.", "Step 2: Expand & simplify"),
                        ws("(λ − 5)(λ − 2) = 0", "Factor the quadratic—check: 5 + 2 = 7 (trace!) and 5 × 2 = 10 (det!).", "Step 3: Factor eigenvalues"),
                        ws("Eigenvalues: λ = 5 and λ = 2  ✓", "Trace check: 4 + 3 = 7 = 5 + 2!", "Rule: tr(A) = Σλ, det(A) = Πλ")
                    ),
                    teachSteps = listOf(
                        TeachStep("2×2 Determinant & Invertibility", "det([[a,b],[c,d]]) = ad − bc. If det(A) = 0, the columns are linearly dependent and A⁻¹ does not exist!", "det(A) = ad − bc"),
                        TeachStep("Dot Product & Orthogonality", "Two nonzero vectors u and v are orthogonal (90°) iff u · v = 0.", "u · v = u₁v₁ + u₂v₂ + ...")
                    ),
                    pretest = listOf(
                        q("Compute det([[5, 2], [3, 4]]).", "14", listOf("26", "-14", "8"), "Use ad − bc.", "5(4) − 2(3).", "a=5, b=2, c=3, d=4.", "ad = 20; bc = 6.", "20 − 6 = 14.", "det = 14.", true),
                        q("Find the dot product of u = (3, −2, 4) and v = (1, 5, 2).", "1", listOf("21", "-5", "11"), "Multiply matching entries and sum.", "3(1) + (−2)(5) + 4(2).", "3×1 = 3.", "−2×5 = −10; 4×2 = 8.", "3 − 10 + 8 = 1.", "u · v = 1.", true),
                        q("If A has trace 9 and determinant 14, what are its 2×2 eigenvalues?", "2 and 7", listOf("3 and 6", "1 and 14", "-2 and -7"), "Sum = trace (9); Product = det (14).", "Which pair multiplies to 14 and adds to 9?", "λ₁ + λ₂ = 9, λ₁λ₂ = 14.", "Try 2 and 7: 2 + 7 = 9.", "2 × 7 = 14.", "Eigenvalues: 2 and 7.")
                    ),
                    guided = q("For what value of k is [[6, k], [4, 2]] NOT invertible?", "3", listOf("12", "4", "-3"), "Non-invertible means det = 0.", "6(2) − 4k = 0.", "Set det = 0: 6(2) − 4k = 0.", "12 − 4k = 0.", "4k = 12 → k = 3.", "Answer: 3.", true),
                    practice = listOf(
                        q("Which vector is orthogonal to (4, −6)?", "(3, 2)", listOf("(4, 6)", "(2, 3)", "(-3, 2)"), "Orthogonal means dot product = 0.", "Test 4(3) + (−6)(2).", "4×3 = 12.", "−6×2 = −12.", "12 + (−12) = 0.", "(3, 2) is orthogonal!"),
                        q("If A is 3×5 and B is 5×2, what is the size of AB?", "3×2", listOf("5×5", "2×3", "Undefined"), "Inner dimensions (5) match; outer dimensions stay!", "(3×5)(5×2) → 3×2.", "Check inner dims: 5 == 5 ✓.", "Outer dims: 3 rows × 2 cols.", "Product size is 3×2.", "3×2."),
                        q("What is the rank of the 3×3 identity matrix I₃?", "3", listOf("1", "0", "9"), "Rank = number of pivot rows in RREF.", "I₃ has 3 leading 1s.", "I₃ is already in RREF.", "All 3 rows have a pivot 1.", "Columns are linearly independent.", "Rank = 3.", true)
                    )
                )
            )
        )
    )

    // ==================== GT MATH 2551: MULTIVARIABLE CALCULUS ====================
    val multivarUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 10201,
            title = "Partial Derivatives, Gradients & Double Integrals",
            subtitle = "∇f, directional derivatives, and iterated integrals (GT MATH 2551)",
            standardCodes = "MATH 2551",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFF8B5CF6,
            visualType = VisualToolType.COORDINATE_PLANE,
            lessons = listOf(
                buildCourseLesson(
                    id = "mvc_l1", unitId = 10201, orderIndex = 1,
                    title = "Partial Derivatives & Gradient ∇f",
                    subtitle = "Hold other variables constant; steepest ascent along ∇f",
                    standardCode = "MATH 2551",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Calculus: Find Derivatives of Polynomials",
                    ixlUrl = "https://www.ixl.com/math/calculus/find-derivatives-of-polynomials",
                    miloTip = "To find ∂f/∂x, pretend y is just a plain constant number like 7—even y³ differentiates to 0 with respect to x!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Find ∇f for f(x, y) = x²y + 3y² at (2, 1)",
                    watchSteps = listOf(
                        ws("∂f/∂x = 2xy + 0 = 2xy", "Hold y constant: derivative of x²·y is 2xy, and 3y² has no x so it vanishes!", "Step 1: Partial w.r.t. x"),
                        ws("∂f/∂y = x²(1) + 6y = x² + 6y", "Now hold x constant: x² is a constant times y!", "Step 2: Partial w.r.t. y"),
                        ws("Plug in (2, 1): f_x = 2(2)(1) = 4  |  f_y = 2² + 6(1) = 10", "Evaluate both partials at (2, 1).", "Step 3: Evaluate at point"),
                        ws("∇f(2, 1) = ⟨4, 10⟩  ✓", "This gradient points in the exact direction of steepest climb!", "Rule: ∇f = ⟨∂f/∂x, ∂f/∂y⟩")
                    ),
                    teachSteps = listOf(
                        TeachStep("Gradient Vector ∇f", "∇f = ⟨f_x, f_y⟩ always points in the direction of maximum rate of increase, with max rate ||∇f||!", "D_u f = ∇f · u  (||u|| = 1)"),
                        TeachStep("Iterated Double Integrals", "Integrate from the inside out: ∫₀¹ ∫₀² (x + y) dx dy treats y constant during the inner dx step.", "∫∫_R f(x,y) dA")
                    ),
                    pretest = listOf(
                        q("Find ∂f/∂x at (3, 2) for f(x, y) = x³ − 4xy + y⁵.", "19", listOf("27", "15", "35"), "Hold y constant; ∂(y⁵)/∂x = 0.", "f_x = 3x² − 4y.", "Differentiate w.r.t. x: 3x² − 4y.", "Plug x=3, y=2: 3(9) − 4(2).", "27 − 8 = 19.", "Answer: 19.", true),
                        q("Evaluate ∫₀¹ ∫₀² 3x² dx dy.", "8", listOf("4", "16", "12"), "Inner integral ∫₀² 3x² dx = [x³]₀² = 8.", "Outer integral ∫₀¹ 8 dy = 8.", "Inner: ∫₀² 3x² dx = 2³ − 0 = 8.", "Outer: ∫₀¹ 8 dy = 8(1 − 0).", "Volume under surface = 8.", "Answer: 8.", true),
                        q("In what direction does f(x,y) increase FASTEST at a point?", "Gradient ∇f", listOf("Tangent plane", "Normal to z", "−∇f"), "D_u f = ||∇f|| cos θ is maximized at θ = 0°.", "Same direction as ∇f!", "Directional derivative = ∇f · u.", "Maximized when u aligns with ∇f.", "Magnitude is ||∇f||.", "Gradient ∇f.")
                    ),
                    guided = q("If ∇f(1, 2) = ⟨3, 4⟩, what is the MAXIMUM rate of change of f at (1, 2)?", "5", listOf("7", "12", "25"), "Max rate of change equals ||∇f||.", "√(3² + 4²).", "Max rate = magnitude ||⟨3, 4⟩||.", "Compute √(3² + 4²) = √(9 + 16).", "√25 = 5.", "Answer: 5.", true),
                    practice = listOf(
                        q("For f(x, y) = e^(2x) sin(y), what is f_xy (mixed partial)?", "2e^(2x) cos(y)", listOf("e^(2x) sin(y)", "4e^(2x) cos(y)", "2e^(2x) sin(y)"), "Differentiate w.r.t. x first, then y.", "f_x = 2e^(2x)sin(y).", "f_x = 2e^(2x) sin(y).", "Now ∂/∂y gives 2e^(2x) cos(y).", "Clairaut's theorem says f_xy = f_yx.", "2e^(2x) cos(y)."),
                        q("What is the divergence ∇ · F of F = ⟨x², 3y, −z⟩?", "2x + 2", listOf("2x + 3", "⟨2x, 3, -1⟩", "2x - 2"), "div(F) = ∂P/∂x + ∂Q/∂y + ∂R/∂z.", "2x + 3 + (−1).", "∂(x²)/∂x = 2x.", "∂(3y)/∂y = 3; ∂(−z)/∂z = −1.", "Sum: 2x + 3 − 1 = 2x + 2.", "2x + 2."),
                        q("Find the Jacobian factor r when converting dA = dx dy to polar coordinates.", "r dr dθ", listOf("dr dθ", "r² dr dθ", "1/r dr dθ"), "Polar area element stretches with radius r!", "x = r cos θ, y = r sin θ.", "det([[cosθ, -r sinθ],[sinθ, r cosθ]]).", "= r(cos²θ + sin²θ) = r.", "So dA = r dr dθ.", "r dr dθ.")
                    )
                )
            )
        )
    )

    // ==================== GT MATH 2552 / 3012: DIFF EQ & COMBINATORICS ====================
    val diffEqUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 10301,
            title = "Differential Equations & Combinatorics",
            subtitle = "Separable & 2nd-order ODEs, plus counting & graph theory",
            standardCodes = "MATH 2552 • 3012",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFFEC4899,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "deq_l1", unitId = 10301, orderIndex = 1,
                    title = "First & Second-Order Linear ODEs",
                    subtitle = "Characteristic equations & exponential solutions",
                    standardCode = "MATH 2552",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Calculus: Exponential Growth & Decay",
                    ixlUrl = "https://www.ixl.com/math/calculus/find-derivatives-of-exponential-functions",
                    miloTip = "For ay'' + by' + cy = 0, guess y = e^(rt) and solve the quadratic ar² + br + c = 0!",
                    allowCalculator = true,
                    watchTitle = "Watch Milo Solve: y'' − 5y' + 6y = 0",
                    watchSteps = listOf(
                        ws("Characteristic eq: r² − 5r + 6 = 0", "Replace y'' → r², y' → r, y → 1!", "Step 1: Characteristic quadratic"),
                        ws("(r − 2)(r − 3) = 0", "Factor the quadratic to find the roots.", "Step 2: Factor"),
                        ws("Roots: r₁ = 2,  r₂ = 3", "Distinct real roots give exponential basis e^(2t) and e^(3t).", "Step 3: Distinct real roots"),
                        ws("y(t) = c₁e^(2t) + c₂e^(3t)  ✓", "General solution is a linear combination of both modes!", "Rule: General ODE solution")
                    ),
                    teachSteps = listOf(
                        TeachStep("Characteristic Roots", "Distinct real r₁, r₂ → c₁e^(r₁t) + c₂e^(r₂t). Repeated r → (c₁ + c₂t)e^(rt). Complex α ± βi → e^(αt)(c₁cos βt + c₂sin βt).", "ar² + br + c = 0"),
                        TeachStep("Handshake Lemma (Graph Theory)", "In any graph, the sum of all vertex degrees equals 2 × |Edges|!", "Σ deg(v) = 2|E|")
                    ),
                    pretest = listOf(
                        q("Solve dy/dt = 4y with y(0) = 5.", "y = 5e^(4t)", listOf("y = 4e^(5t)", "y = 5 + 4t", "y = e^(4t) + 4"), "Separable ODE: dy/dt = ky → y(0)e^(kt).", "k = 4, y(0) = 5.", "Separate: dy/y = 4 dt.", "Integrate: ln|y| = 4t + C → y = Ce^(4t).", "Apply y(0) = 5 → C = 5.", "y = 5e^(4t)."),
                        q("Find the roots of the characteristic equation for y'' + 4y' + 4y = 0.", "r = −2 (repeated)", listOf("r = 2, −2", "r = ±2i", "r = −4, −1"), "r² + 4r + 4 = (r + 2)².", "Repeated root!", "Write r² + 4r + 4 = 0.", "Factor: (r + 2)² = 0.", "Root r = −2 with multiplicity 2.", "r = −2 (repeated)."),
                        q("How many ways can 5 distinct math books be arranged on a shelf?", "120", listOf("25", "60", "3125"), "5! = 5 × 4 × 3 × 2 × 1.", "120 permutations.", "5 choices for spot 1, 4 for spot 2...", "5! = 5 × 4 × 3 × 2 × 1.", "= 120.", "Answer: 120.", true)
                    ),
                    guided = q("If every vertex in a 6-vertex graph has degree 3, how many edges does the graph have?", "9", listOf("18", "6", "12"), "Use Handshake Lemma: Σ deg = 2|E|.", "6 × 3 = 18 = 2|E|.", "Total degree sum = 6 × 3 = 18.", "Each edge has 2 endpoints.", "|E| = 18 ÷ 2 = 9.", "9 edges.", true),
                    practice = listOf(
                        q("What is the general solution to y'' + 9y = 0?", "c₁ cos(3t) + c₂ sin(3t)", listOf("c₁e^(3t) + c₂e^(-3t)", "(c₁ + c₂t)e^(-3t)", "c₁ cos(9t) + c₂ sin(9t)"), "r² + 9 = 0 → r = ±3i.", "Pure imaginary roots give cos(3t) and sin(3t).", "Solve r² + 9 = 0 → r = 0 ± 3i.", "α = 0, β = 3.", "e^(0t)(c₁cos 3t + c₂sin 3t).", "c₁ cos(3t) + c₂ sin(3t)."),
                        q("Compute C(7, 2) = 7 choose 2.", "21", listOf("42", "14", "49"), "(7 × 6) ÷ (2 × 1).", "42 ÷ 2.", "Formula: n! / (k!(n−k)!).", "(7 × 6) / 2 = 42 / 2.", "= 21.", "Answer: 21.", true),
                        q("What is the Laplace transform of f(t) = e^(3t) (for s > 3)?", "1 / (s − 3)", listOf("1 / (s + 3)", "3 / s²", "s / (s² + 9)"), "L{e^(at)} = 1 / (s − a).", "Plug a = 3.", "Recall ∫₀^∞ e^(−(s−3)t) dt.", "Evaluates to 1/(s − 3).", "Valid for s > 3.", "1 / (s − 3).")
                    )
                )
            )
        )
    )

    // ==================== PURE MATH: PROOFS, REAL ANALYSIS & ABSTRACT ALGEBRA ====================
    val mathematicianUnits: List<UnitSpec> = listOf(
        buildCourseUnit(
            id = 10401,
            title = "Proofs, Real Analysis & Number Theory",
            subtitle = "Induction, ε-δ limits, modular arithmetic & group axioms",
            standardCodes = "PURE MATH",
            domain = Domain.PATTERNING_ALGEBRAIC,
            accentHex = 0xFFEAB308,
            visualType = VisualToolType.EXPRESSION_TILES,
            lessons = listOf(
                buildCourseLesson(
                    id = "pm_l1", unitId = 10401, orderIndex = 1,
                    title = "Induction, ε-δ Limits & Modular Proofs",
                    subtitle = "Prove statements for ALL n ∈ ℕ and unlock Fermat's Little Theorem",
                    standardCode = "PURE MATH",
                    domain = Domain.PATTERNING_ALGEBRAIC,
                    ixlSkillName = "IXL Precalculus: Mathematical Induction & Sequences",
                    ixlUrl = "https://www.ixl.com/math/precalculus/arithmetic-sequences",
                    miloTip = "Every proof by induction needs TWO pillars: (1) Base Case n = 1, and (2) Assume n = k and prove n = k + 1!",
                    allowCalculator = false,
                    watchTitle = "Watch Milo Prove Fermat: 2¹⁰⁰ mod 7",
                    watchSteps = listOf(
                        ws("7 is prime, gcd(2, 7) = 1 → 2⁶ ≡ 1 (mod 7)", "By Fermat's Little Theorem: a^(p−1) ≡ 1 (mod p)!", "Step 1: Fermat's Little Theorem"),
                        ws("100 = 6 × 16 + 4", "Divide the exponent 100 by 6 to pull out powers of 2⁶ ≡ 1!", "Step 2: Divide exponent by 6"),
                        ws("2¹⁰⁰ = (2⁶)¹⁶ · 2⁴ ≡ 1¹⁶ · 16 (mod 7)", "Every 2⁶ turns into 1, leaving just 2⁴ = 16!", "Step 3: Reduce modulo 7"),
                        ws("16 = 2(7) + 2 ≡ 2 (mod 7)  ✓", "2¹⁰⁰ leaves remainder 2 when divided by 7—done mentally!", "Rule: a^(p−1) ≡ 1 (mod p)")
                    ),
                    teachSteps = listOf(
                        TeachStep("Mathematical Induction", "Base Case P(1) + Inductive Step (P(k) ⟹ P(k+1)) proves P(n) holds for EVERY positive integer n!", "Σ_{i=1}^n i = n(n+1)/2"),
                        TeachStep("Group Axioms (Abstract Algebra)", "A set G with operation * is a Group iff it satisfies Closure, Associativity, Identity e, and Inverses a⁻¹.", "(G, *) = Group")
                    ),
                    pretest = listOf(
                        q("Using Σ_{i=1}^n i = n(n+1)/2, what is 1 + 2 + ... + 100?", "5050", listOf("5000", "4950", "5100"), "Plug n = 100 into n(n+1)/2.", "100 × 101 ÷ 2.", "n = 100 → 100 × 101 = 10,100.", "Divide by 2: 5,050.", "Carl Gauss solved this as a kid!", "5050.", true),
                        q("What is 3¹² mod 13 (by Fermat's Little Theorem)?", "1", listOf("3", "0", "9"), "13 is prime and 13 ∤ 3!", "a^(p−1) ≡ 1 (mod p) with p = 13.", "p = 13 is prime, gcd(3, 13) = 1.", "Exponent is p − 1 = 12.", "By Fermat's Little Theorem, 3¹² ≡ 1 (mod 13).", "Answer: 1.", true),
                        q("In proving lim_{x→a} (3x − 1) = 3a − 1 by ε-δ, given ε > 0, which δ works?", "δ = ε / 3", listOf("δ = 3ε", "δ = ε − 3", "δ = ε²"), "|(3x − 1) − (3a − 1)| = 3|x − a| < ε.", "Divide both sides by 3.", "Distance |f(x) − L| = |3x − 3a| = 3|x − a|.", "We need 3|x − a| < ε.", "Set δ = ε / 3.", "δ = ε / 3.")
                    ),
                    guided = q("Is (ℤ, −) (integers with subtraction) a Group?", "No — subtraction is not associative", listOf("Yes — all 4 axioms hold", "No — no identity exists", "No — not closed"), "Test (10 − 5) − 2 vs. 10 − (5 − 2).", "5 − 2 = 3 vs. 10 − 3 = 7!", "(10 − 5) − 2 = 3.", "10 − (5 − 2) = 7.", "3 ≠ 7, so Associativity fails!", "No — subtraction is not associative."),
                    practice = listOf(
                        q("What is the order of the cyclic group ℤ₁₂ under addition mod 12?", "12", listOf("6", "11", "Infinity"), "Order = number of elements in {0, 1, ..., 11}.", "Count elements.", "ℤ₁₂ = {0, 1, 2, ..., 11}.", "It contains 12 distinct residue classes.", "Generated by 1.", "Order = 12.", true),
                        q("According to Cantor's Theorem, how does |ℝ| compare to |ℕ|?", "ℝ is strictly uncountable (|ℝ| > |ℕ|)", listOf("They have the same cardinality", "ℕ is larger than ℝ", "Both are finite"), "Remember Cantor's Diagonalization argument!", "You can always build a new real number differing at digit n.", "Assume a list of all reals in (0,1).", "Flip the nth decimal digit of the nth number.", "Contradiction! No bijection exists.", "ℝ is strictly uncountable."),
                        q("Find 7⁻¹ mod 11 (the multiplicative inverse of 7 mod 11).", "8", listOf("4", "3", "9"), "Find x such that 7x ≡ 1 (mod 11).", "Test 7 × 8 = 56 = 5(11) + 1!", "We want 7x − 11k = 1.", "Try x = 8: 7 × 8 = 56.", "56 = 55 + 1 ≡ 1 (mod 11).", "7⁻¹ ≡ 8 (mod 11).", true)
                    )
                )
            )
        )
    )

    fun unitsForCourse(courseId: String): List<UnitSpec> = when (courseId) {
        "college_linear_alg" -> linearAlgebraUnits
        "college_multivar_calc" -> multivarUnits
        "college_diff_eq" -> diffEqUnits
        "mathematician_analysis" -> mathematicianUnits
        else -> emptyList()
    }
}
