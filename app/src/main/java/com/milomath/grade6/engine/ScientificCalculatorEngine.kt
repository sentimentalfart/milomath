package com.milomath.grade6.engine

import java.math.BigDecimal
import java.math.RoundingMode
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.roundToLong
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tan

data class CalcEvalResult(
    val formattedDecimal: String,
    val exactFraction: String?,
    val numericValue: Double?,
    val isError: Boolean = false
)

/**
 * 100% Offline Desmos-Style Scientific Calculator Engine for MiloMath Grade 6.
 *
 * Supports `+`, `-`, `*`/`×`, `/`/`÷`, `^`, `( )`, `|x|`, unary `-`, postfix `%`, implicit
 * multiplication, `sqrt`/`√`, `abs`, degree-mode `sin`/`cos`/`tan`, `pi`/`π`, `ans`, and exact
 * lowest-terms rational approximation (`exactFraction`, denominators up to 1000 within `1e-9`).
 */
object ScientificCalculatorEngine {

    private sealed interface Token {
        data class Num(val value: Double) : Token
        data class Ident(val name: String) : Token
        data class Op(val ch: Char) : Token
        data object LParen : Token
        data object RParen : Token
        data object Percent : Token
    }

    fun evaluate(expression: String, lastAns: Double = 0.0): CalcEvalResult {
        val trimmed = expression.trim()
        if (trimmed.isEmpty()) {
            return CalcEvalResult(
                formattedDecimal = "",
                exactFraction = null,
                numericValue = null,
                isError = false
            )
        }

        return try {
            val normalizedBars = rewritePipeAbsoluteValues(trimmed)
            val rawTokens = tokenize(normalizedBars, lastAns)
            val tokens = insertImplicitMultiplications(rawTokens)
            val parser = Parser(tokens)
            val result = parser.parseExpression()
            if (!parser.isAtEnd() || !result.isFinite()) {
                return errorResult()
            }
            val cleanVal = if (abs(result) < 1e-12) 0.0 else result
            CalcEvalResult(
                formattedDecimal = formatDecimal(cleanVal),
                exactFraction = approximateFraction(cleanVal),
                numericValue = cleanVal,
                isError = false
            )
        } catch (_: Throwable) {
            errorResult()
        }
    }

    private fun errorResult(): CalcEvalResult = CalcEvalResult(
        formattedDecimal = "Error",
        exactFraction = null,
        numericValue = null,
        isError = true
    )

    /**
     * Rewrites balanced `|expr|` bars into `abs(expr)` so keypad `|x|` expressions parse cleanly.
     */
    private fun rewritePipeAbsoluteValues(input: String): String {
        if ('|' !in input) return input
        val sb = StringBuilder()
        var openBars = 0
        for (i in input.indices) {
            val ch = input[i]
            if (ch != '|') {
                sb.append(ch)
                continue
            }
            val prevNonSpace = input.substring(0, i).trimEnd().lastOrNull()
            val isOpening = openBars == 0 ||
                prevNonSpace == null ||
                prevNonSpace in charArrayOf('(', '+', '-', '−', '*', '×', '·', '/', '÷', '^', '|')
            if (isOpening) {
                sb.append("abs(")
                openBars++
            } else {
                sb.append(')')
                openBars--
            }
        }
        while (openBars > 0) {
            sb.append(')')
            openBars--
        }
        return sb.toString()
    }

    private fun tokenize(src: String, lastAns: Double): List<Token> {
        val out = mutableListOf<Token>()
        var i = 0
        while (i < src.length) {
            when (val ch = src[i]) {
                ' ', '\t', '\n', '\r', ',' -> i++
                '(' -> {
                    out += Token.LParen
                    i++
                }
                ')' -> {
                    out += Token.RParen
                    i++
                }
                '%' -> {
                    out += Token.Percent
                    i++
                }
                '+', '^' -> {
                    out += Token.Op(ch)
                    i++
                }
                '-', '−', '–' -> {
                    out += Token.Op('-')
                    i++
                }
                '*', '×', '·' -> {
                    out += Token.Op('*')
                    i++
                }
                '/', '÷' -> {
                    out += Token.Op('/')
                    i++
                }
                '√' -> {
                    out += Token.Ident("sqrt")
                    i++
                }
                'π' -> {
                    out += Token.Num(PI)
                    i++
                }
                in '0'..'9', '.' -> {
                    val start = i
                    var dotSeen = false
                    while (i < src.length && (src[i].isDigit() || (!dotSeen && src[i] == '.'))) {
                        if (src[i] == '.') dotSeen = true
                        i++
                    }
                    // Scientific notation e.g. 1.5e-3
                    if (i < src.length && (src[i] == 'e' || src[i] == 'E')) {
                        val nextIdx = i + 1
                        if (nextIdx < src.length && (src[nextIdx].isDigit() || src[nextIdx] == '+' || src[nextIdx] == '-')) {
                            i++
                            if (src[i] == '+' || src[i] == '-') i++
                            while (i < src.length && src[i].isDigit()) i++
                        }
                    }
                    val numStr = src.substring(start, i)
                    val parsed = numStr.toDoubleOrNull() ?: throw IllegalArgumentException("Bad number")
                    out += Token.Num(parsed)
                }
                else -> {
                    if (ch.isLetter()) {
                        val start = i
                        while (i < src.length && src[i].isLetter()) i++
                        when (val word = src.substring(start, i).lowercase()) {
                            "pi" -> out += Token.Num(PI)
                            "ans" -> out += Token.Num(lastAns)
                            "sqrt", "abs", "sin", "cos", "tan" -> out += Token.Ident(word)
                            else -> throw IllegalArgumentException("Unknown symbol: $word")
                        }
                    } else {
                        throw IllegalArgumentException("Unexpected char: $ch")
                    }
                }
            }
        }
        if (out.isEmpty()) throw IllegalArgumentException("No tokens")
        return out
    }

    private fun insertImplicitMultiplications(tokens: List<Token>): List<Token> {
        val result = ArrayList<Token>(tokens.size * 2)
        for (idx in tokens.indices) {
            val curr = tokens[idx]
            if (idx > 0) {
                val prev = tokens[idx - 1]
                val prevEndsValue = prev is Token.Num || prev is Token.RParen || prev is Token.Percent
                val currStartsValue = curr is Token.Num || curr is Token.LParen || curr is Token.Ident
                if (prevEndsValue && currStartsValue) {
                    result += Token.Op('*')
                }
            }
            result += curr
        }
        return result
    }

    private class Parser(private val tokens: List<Token>) {
        private var pos = 0

        fun isAtEnd(): Boolean = pos >= tokens.size

        private fun peek(): Token? = tokens.getOrNull(pos)

        private fun advance(): Token = tokens[pos++]

        fun parseExpression(): Double {
            var left = parseTerm()
            while (true) {
                val next = peek()
                if (next is Token.Op && (next.ch == '+' || next.ch == '-')) {
                    advance()
                    val right = parseTerm()
                    left = if (next.ch == '+') left + right else left - right
                } else {
                    break
                }
            }
            return left
        }

        private fun parseTerm(): Double {
            var left = parseUnary()
            while (true) {
                val next = peek()
                if (next is Token.Op && (next.ch == '*' || next.ch == '/')) {
                    advance()
                    val right = parseUnary()
                    if (next.ch == '/') {
                        if (abs(right) < 1e-15) throw ArithmeticException("Divide by zero")
                        left /= right
                    } else {
                        left *= right
                    }
                } else {
                    break
                }
            }
            return left
        }

        private fun parseUnary(): Double {
            val next = peek()
            if (next is Token.Op && (next.ch == '+' || next.ch == '-')) {
                advance()
                val operand = parseUnary()
                return if (next.ch == '-') -operand else operand
            }
            return parsePower()
        }

        private fun parsePower(): Double {
            val base = parsePostfix()
            val next = peek()
            if (next is Token.Op && next.ch == '^') {
                advance()
                val exponent = parseUnary() // Right-associative + allows 2^-3
                val computed = base.pow(exponent)
                if (!computed.isFinite()) throw ArithmeticException("Invalid power")
                return computed
            }
            return base
        }

        private fun parsePostfix(): Double {
            var value = parsePrimary()
            while (peek() is Token.Percent) {
                advance()
                value /= 100.0
            }
            return value
        }

        private fun parsePrimary(): Double {
            return when (val tok = peek()) {
                is Token.Num -> {
                    advance()
                    tok.value
                }

                is Token.LParen -> {
                    advance()
                    val inner = parseExpression()
                    if (peek() is Token.RParen) {
                        advance()
                    }
                    inner
                }

                is Token.Ident -> {
                    advance()
                    val arg = if (peek() is Token.LParen) {
                        advance()
                        val inside = parseExpression()
                        if (peek() is Token.RParen) advance()
                        inside
                    } else {
                        parseUnary()
                    }
                    applyFunction(tok.name, arg)
                }

                else -> throw IllegalArgumentException("Expected expression")
            }
        }

        private fun applyFunction(name: String, arg: Double): Double = when (name) {
            "sqrt" -> {
                if (arg < -1e-12) throw ArithmeticException("Negative sqrt")
                sqrt(arg.coerceAtLeast(0.0))
            }
            "abs" -> abs(arg)
            "sin" -> {
                val modDeg = ((arg % 360.0) + 360.0) % 360.0
                if (abs(modDeg) < 1e-12 || abs(modDeg - 180.0) < 1e-12) {
                    0.0
                } else {
                    sin(Math.toRadians(arg))
                }
            }
            "cos" -> {
                val modDeg = ((arg % 360.0) + 360.0) % 360.0
                if (abs(modDeg - 90.0) < 1e-12 || abs(modDeg - 270.0) < 1e-12) {
                    0.0
                } else {
                    cos(Math.toRadians(arg))
                }
            }
            "tan" -> {
                val modDeg = ((arg % 180.0) + 180.0) % 180.0
                if (abs(modDeg - 90.0) < 1e-9) {
                    throw ArithmeticException("Undefined tangent")
                }
                if (abs(modDeg) < 1e-12) 0.0 else tan(Math.toRadians(arg))
            }
            else -> throw IllegalArgumentException("Unknown function $name")
        }
    }

    private fun formatDecimal(value: Double): String {
        val nearestLong = value.roundToLong()
        if (abs(value) < 1e15 && abs(value - nearestLong.toDouble()) < 1e-10) {
            return nearestLong.toString()
        }
        return BigDecimal.valueOf(value)
            .setScale(8, RoundingMode.HALF_UP)
            .stripTrailingZeros()
            .toPlainString()
    }

    /**
     * Continued-fraction rational approximation up to denominator 1000 within `1e-9`.
     * Returns `null` for integers or irrationals so only meaningful `p/q` fractions appear.
     */
    internal fun approximateFraction(
        value: Double,
        maxDenominator: Long = 1000L,
        tolerance: Double = 1e-9
    ): String? {
        if (!value.isFinite() || abs(value) > 1_000_000.0) return null
        val sign = if (value < 0) -1L else 1L
        val target = abs(value)

        if (abs(target - target.roundToLong().toDouble()) <= tolerance) {
            return null
        }

        var x = target
        var hPrev = 0L
        var hCurr = 1L
        var kPrev = 1L
        var kCurr = 0L

        for (step in 0 until 24) {
            val a = floor(x).toLong()
            val hNext = a * hCurr + hPrev
            val kNext = a * kCurr + kPrev
            if (kNext > maxDenominator) break

            hPrev = hCurr
            hCurr = hNext
            kPrev = kCurr
            kCurr = kNext

            if (kCurr >= 2L && abs(target - (hCurr.toDouble() / kCurr.toDouble())) <= tolerance) {
                val g = gcd(hCurr, kCurr)
                val num = sign * (hCurr / g)
                val den = kCurr / g
                return if (den >= 2L) "$num/$den" else null
            }

            val rem = x - a.toDouble()
            if (rem < 1e-12) break
            x = 1.0 / rem
        }
        return null
    }

    private tailrec fun gcd(a: Long, b: Long): Long =
        if (b == 0L) abs(a) else gcd(b, a % b)
}
