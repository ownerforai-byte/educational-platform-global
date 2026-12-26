package com.ravikisan.platform.compose.ui.components.reader

/**
 * Pure-Kotlin KaTeX / TeX normalizer that bridges web math expressions
 * (aligned with `frontend/lib/content/katex.ts` + `katex/contrib/mhchem`)
 * into valid LaTeX accepted by JLaTeXMath Android (`0.2.0`), plus safe
 * fallback helpers for malformed or mid-stream expressions.
 *
 * Kept free of Android framework imports so it runs in JVM unit tests.
 */

private val TRIPLE_SLASH_BEFORE_LETTER = Regex("""\\{3,}(?=[A-Za-z])""")
private val DOUBLE_SLASH_COMMAND = Regex("""(?<!\\)\\\\([A-Za-z][A-Za-z0-9]*)""")
private val HEX_COLOR_CMD = Regex("""\\color\s*\{\s*#[0-9A-Fa-f]{3,8}\s*\}""")
private val TAG_PLAIN = Regex("""\\tag\*?""")
private val LABEL_CMD = Regex("""\\label""")
private val NONUMBER_CMD = Regex("""\\(?:nonumber|notag)(?![A-Za-z])""")
private val ENV_PAIR_EQUATION = Regex("""\\begin\{equation\*?\}([\s\S]*?)\\end\{equation\*?\}""")
private val ENV_BEGIN = Regex("""\\begin\{([A-Za-z]+\*?)\}""")
private val ENV_END = Regex("""\\end\{([A-Za-z]+\*?)\}""")
private val TEXT_CMD = Regex("""\\text(?=\{)""")
private val STRAY_SIZING = Regex("""\\(?:left|right|Bigg|bigg|Big|big|middle)(?![A-Za-z])""")
private val STRAY_STYLE = Regex("""\\(?:displaystyle|textstyle|limits|nolimits)(?![A-Za-z])""")

private val ZERO_ARG_KATEX_MACROS: LinkedHashMap<String, String> = linkedMapOf(
    "R" to """\mathbb{R}""",
    "N" to """\mathbb{N}""",
    "Z" to """\mathbb{Z}""",
    "Q" to """\mathbb{Q}""",
    "C" to """\mathbb{C}""",
    "oo" to """\infty""",
    "ddt" to """\frac{\mathrm{d}}{\mathrm{d}t}""",
    "ddx" to """\frac{\mathrm{d}}{\mathrm{d}x}""",
    "partialt" to """\frac{\partial}{\partial t}""",
    "partialx" to """\frac{\partial}{\partial x}""",
    "dd" to """\mathrm{d}""",
    "dx" to """\,dx""",
    "dt" to """\,dt""",
    "eps" to """\varepsilon""",
    "degree" to """^{\circ}""",
    "half" to """\frac{1}{2}""",
    "ee" to """\mathrm{e}""",
    "ii" to """\mathrm{i}""",
    "dotp" to """\cdot""",
    "cross" to """\times""",
    "uvi" to """\hat{\imath}""",
    "uvj" to """\hat{\jmath}""",
    "uvk" to """\hat{k}""",
    "T" to """^{\mathsf{T}}""",
    "inv" to """^{-1}""",
    "orth" to """^{\perp}""",
    "tr" to """\mathrm{tr}""",
    "rank" to """\mathrm{rank}""",
    "adj" to """\mathrm{adj}""",
    "diag" to """\mathrm{diag}""",
    // KaTeX-only / AMS aliases not built directly into JLaTeXMath 0.2.0
    "implies" to """\Longrightarrow""",
    "impliedby" to """\Longleftarrow""",
    "iff" to """\Longleftrightarrow""",
    "dfrac" to """\frac""",
    "tfrac" to """\frac""",
)

private val ENV_ALIASES: Map<String, String> = mapOf(
    "align*" to "align",
    "gather*" to "gather",
    "split" to "aligned",
    "eqnarray" to "aligned",
    "eqnarray*" to "aligned",
    "dcases" to "cases",
    "rcases" to "cases",
)

private val UNICODE_TO_LATEX: Map<Char, String> = mapOf(
    '°' to """^{\circ}""",
    '×' to """\times """,
    '÷' to """\div """,
    '±' to """\pm """,
    '∓' to """\mp """,
    '≤' to """\le """,
    '≥' to """\ge """,
    '≠' to """\ne """,
    '≈' to """\approx """,
    '∞' to """\infty """,
    '→' to """\to """,
    '←' to """\leftarrow """,
    '↔' to """\leftrightarrow """,
    '⇒' to """\Longrightarrow """,
    '⇔' to """\Longleftrightarrow """,
    '−' to "-",
    '–' to "-",
    '·' to """\cdot """,
    '²' to "^{2}",
    '³' to "^{3}",
    '√' to """\sqrt{}""",
    '∫' to """\int """,
    '∑' to """\sum """,
    '∂' to """\partial """,
    '∇' to """\nabla """,
    '∝' to """\propto """,
    '⊥' to """\perp """,
    '∥' to """\parallel """,
    '∠' to """\angle """,
    '∴' to """\therefore """,
    '∵' to """\because """,
    'α' to """\alpha """,
    'β' to """\beta """,
    'γ' to """\gamma """,
    'δ' to """\delta """,
    'ε' to """\epsilon """,
    'ζ' to """\zeta """,
    'η' to """\eta """,
    'θ' to """\theta """,
    'ι' to """\iota """,
    'κ' to """\kappa """,
    'λ' to """\lambda """,
    'μ' to """\mu """,
    'ν' to """\nu """,
    'ξ' to """\xi """,
    'π' to """\pi """,
    'ρ' to """\rho """,
    'σ' to """\sigma """,
    'τ' to """\tau """,
    'υ' to """\upsilon """,
    'φ' to """\phi """,
    'χ' to """\chi """,
    'ψ' to """\psi """,
    'ω' to """\omega """,
    'Γ' to """\Gamma """,
    'Δ' to """\Delta """,
    'Θ' to """\Theta """,
    'Λ' to """\Lambda """,
    'Ξ' to """\Xi """,
    'Π' to """\Pi """,
    'Σ' to """\Sigma """,
    'Φ' to """\Phi """,
    'Ψ' to """\Psi """,
    'Ω' to """\Omega """,
)

private val LATEX_TO_UNICODE_TOKEN: Map<String, String> = mapOf(
    "rightleftharpoons" to "⇌",
    "Longrightarrow" to "⇒",
    "Longleftarrow" to "⇐",
    "Longleftrightarrow" to "⇔",
    "rightarrow" to "→",
    "leftarrow" to "←",
    "leftrightarrow" to "↔",
    "to" to "→",
    "implies" to "⇒",
    "impliedby" to "⇐",
    "iff" to "⇔",
    "times" to "×",
    "cdot" to "·",
    "div" to "÷",
    "pm" to "±",
    "mp" to "∓",
    "le" to "≤",
    "leq" to "≤",
    "ge" to "≥",
    "geq" to "≥",
    "ne" to "≠",
    "neq" to "≠",
    "approx" to "≈",
    "infty" to "∞",
    "circ" to "°",
    "degree" to "°",
    "sum" to "∑",
    "int" to "∫",
    "partial" to "∂",
    "nabla" to "∇",
    "propto" to "∝",
    "perp" to "⊥",
    "parallel" to "∥",
    "angle" to "∠",
    "therefore" to "∴",
    "because" to "∵",
    "alpha" to "α",
    "beta" to "β",
    "gamma" to "γ",
    "delta" to "δ",
    "epsilon" to "ε",
    "varepsilon" to "ε",
    "zeta" to "ζ",
    "eta" to "η",
    "theta" to "θ",
    "iota" to "ι",
    "kappa" to "κ",
    "lambda" to "λ",
    "mu" to "μ",
    "nu" to "ν",
    "xi" to "ξ",
    "pi" to "π",
    "rho" to "ρ",
    "sigma" to "σ",
    "tau" to "τ",
    "upsilon" to "υ",
    "phi" to "φ",
    "varphi" to "φ",
    "chi" to "χ",
    "psi" to "ψ",
    "omega" to "ω",
    "Gamma" to "Γ",
    "Delta" to "Δ",
    "Theta" to "Θ",
    "Lambda" to "Λ",
    "Xi" to "Ξ",
    "Pi" to "Π",
    "Sigma" to "Σ",
    "Phi" to "Φ",
    "Psi" to "Ψ",
    "Omega" to "Ω",
)

/**
 * Fast-path repair for double- and single-encoded UTF-8 mojibake (e.g. `â€”`,
 * `Â·`, `Ã¢â‚¬â„¢`) that may arrive from older cached payloads or API outputs.
 */
fun repairMojibake(raw: String): String {
    if (raw.isEmpty() || (
            !raw.contains('\u00c3') &&
                !raw.contains('\u00c2') &&
                !raw.contains('\u00e2')
            )
    ) {
        return raw
    }
    return raw
        .replace("\u00c3\u00a2\u00e2\u20ac\u00a0\u00c2\u0090", "\u2190")
        .replace("\u00c3\u00a2\u00e2\u20ac\u00a0\u00e2\u20ac\u2122", "\u2192")
        .replace("\u00c3\u00a2\u00e2\u201a\u00ac\u00e2\u201e\u00a2", "'")
        .replace("\u00c3\u00a2\u00e2\u201a\u00ac\u00e2\u20ac\u009d", "\u2014")
        .replace("\u00c3\u00a2\u00c5\u201c\u00e2\u20ac\u0153", "\u2713")
        .replace("\u00c3\u00a2\u00c5\u201c\u00e2\u20ac\u201d", "\u2717")
        .replace("\u00c3\u201a\u00c2\u00b7", "\u00b7")
        .replace("\u00e2\u20ac\u201d", "\u2014")
        .replace("\u00e2\u20ac\u201c", "\u2013")
        .replace("\u00e2\u20ac\u2122", "\u2019")
        .replace("\u00e2\u20ac\u02dc", "\u2018")
        .replace("\u00e2\u20ac\u0153", "\u201c")
        .replace("\u00e2\u20ac\u009d", "\u201d")
        .replace("\u00e2\u20ac\u00a6", "\u2026")
        .replace("\u00e2\u20ac\u00a2", "\u2022")
        .replace("\u00e2\u2020\u2019", "\u2192")
        .replace("\u00e2\u2020\u0090", "\u2190")
        .replace("\u00e2\u0153\u201c", "\u2713")
        .replace("\u00e2\u0153\u2014", "\u2717")
        .replace("\u00e2\u201d\u20ac", "\u2500")
        .replace("\u00c2\u00b7", "\u00b7")
        .replace("\u00c2\u00b0", "\u00b0")
        .replace("\u00c2\u00b1", "\u00b1")
        .replace("\u00c2\u00b2", "\u00b2")
        .replace("\u00c2\u00b3", "\u00b3")
        .replace("\u00c2\u00a7", "\u00a7")
        .replace("\u00c3\u2014", "\u00d7")
        .replace("\u00c3\u00b7", "\u00f7")
        .replace("\u00c2\u00a0", " ")
        .replace("\u00c2 ", " ")
}

/**
 * Formats text containing inline/display LaTeX or bare TeX commands into clean
 * readable Unicode with mojibake repaired, for single-line / highlighted plain
 * text surfaces such as search result cards.
 */
fun formatInlineMathPlain(raw: String): String {
    val clean = repairMojibake(raw)
    if (clean.isEmpty() || (!clean.contains('$') && !clean.contains('\\'))) return clean
    val wrapped = sanitizeAndWrapBareLatex(clean)
    val runs = splitMathRuns(wrapped)
    if (runs.all { it is MathRun.Plain }) return clean
    return runs.joinToString("") { run ->
        when (run) {
            is MathRun.Plain -> run.text
            is MathRun.Inline -> latexToReadableUnicode(run.latex).ifBlank { run.latex }
            is MathRun.Display -> latexToReadableUnicode(run.latex).ifBlank { run.latex }
        }
    }.replace(Regex("""[ \t]{2,}"""), " ").trim()
}

/**
 * Normalizes KaTeX / mhchem / web-authored LaTeX into clean TeX supported by
 * `ru.noties:jlatexmath-android:0.2.0`.
 */
fun normalizeLatexForJLatexMath(raw: String): String {
    var result = repairMojibake(raw).trim()
    if (result.isEmpty()) return ""

    // 1. Repair JSON double/triple-escaped command backslashes while keeping `\\` row breaks.
    result = TRIPLE_SLASH_BEFORE_LETTER.replace(result) { "\\" }
    result = DOUBLE_SLASH_COMMAND.replace(result) { match -> """\${match.groupValues[1]}""" }

    // 2. Strip equation metadata commands that KaTeX ignores/tags but JLaTeXMath rejects.
    result = replaceCommandWithArgs(result, "tag*", 1) { "" }
    result = replaceCommandWithArgs(result, "tag", 1) { "" }
    result = replaceCommandWithArgs(result, "label", 1) { "" }
    result = NONUMBER_CMD.replace(result, "")

    // Strip CSS hex colors (`\textcolor{#...}{body}`, `\color{#...}`).
    result = replaceCommandWithArgs(result, "textcolor", 2) { args ->
        if (args[0].trim().startsWith("#")) args[1] else """\textcolor{${args[0]}}{${args[1]}}"""
    }
    result = HEX_COLOR_CMD.replace(result, "")

    // Unwrap `\begin{equation}` / `\begin{equation*}` since caller already places it in display mode.
    result = ENV_PAIR_EQUATION.replace(result) { it.groupValues[1].trim() }

    // Rewrite unsupported environment names (e.g., align* -> align, split -> aligned).
    result = ENV_BEGIN.replace(result) { m ->
        val name = m.groupValues[1]
        val mapped = ENV_ALIASES[name] ?: name
        """\begin{$mapped}"""
    }
    result = ENV_END.replace(result) { m ->
        val name = m.groupValues[1]
        val mapped = ENV_ALIASES[name] ?: name
        """\end{$mapped}"""
    }

    // 3. Expand mhchem `\ce{...}` and `\pu{...}` macros.
    result = replaceCommandWithArgs(result, "ce", 1) { args -> translateChemistry(args[0]) }
    result = replaceCommandWithArgs(result, "pu", 1) { args -> translatePhysicalUnits(args[0]) }

    // 4. Expand parameterized macros from website `KATEX_MACROS` (repeat briefly for nested macros).
    repeat(3) {
        val before = result
        result = expandParameterizedMacros(result)
        if (result == before) return@repeat
    }

    // 5. Expand 0-arg macros & KaTeX aliases using word-boundary awareness.
    result = expandZeroArgMacros(result)

    // 6. Replace Unicode math & Greek characters outside `\text{...}` spans.
    result = replaceUnicodeOutsideText(result)

    return result.trim()
}

private fun expandParameterizedMacros(input: String): String {
    var out = input
    // 2-arg macros
    out = replaceCommandWithArgs(out, "limto", 2) { (v, target) -> """\lim_{$v \to $target}""" }
    out = replaceCommandWithArgs(out, "set", 2) { (lhs, cond) -> """\left\{\,$lhs\;\middle|\;$cond\,\right\}""" }
    out = replaceCommandWithArgs(out, "proj", 2) { (u, v) -> """\text{proj}_{$u}\,$v""" }

    // 1-arg KATEX_MACROS
    out = replaceCommandWithArgs(out, "abs", 1) { (x) -> """\left|$x\right|""" }
    out = replaceCommandWithArgs(out, "norm", 1) { (x) -> """\left\|$x\right\|""" }
    out = replaceCommandWithArgs(out, "ve", 1) { (x) -> """\vec{$x}""" }
    out = replaceCommandWithArgs(out, "vv", 1) { (x) -> """\boldsymbol{$x}""" }
    out = replaceCommandWithArgs(out, "unit", 1) { (x) -> """\,\mathrm{$x}""" }
    out = replaceCommandWithArgs(out, "ket", 1) { (x) -> """\left|$x\right\rangle""" }
    out = replaceCommandWithArgs(out, "bra", 1) { (x) -> """\left\langle $x\right|""" }
    out = replaceCommandWithArgs(out, "card", 1) { (x) -> """\left|$x\right|""" }
    out = replaceCommandWithArgs(out, "pow", 1) { (x) -> """\mathcal{P}\left($x\right)""" }

    // KaTeX-only / unsupported wrappers in JLaTeXMath
    out = replaceCommandWithArgs(out, "boxed", 1) { (x) -> """\fbox{$x}""" }
    out = replaceCommandWithArgs(out, "operatorname", 1) { (x) -> """\mathop{\mathrm{$x}}""" }
    out = replaceCommandWithArgs(out, "textbf", 1) { (x) -> """\mathbf{$x}""" }
    out = replaceCommandWithArgs(out, "textit", 1) { (x) -> """\mathit{$x}""" }
    out = replaceCommandWithArgs(out, "xcancel", 1) { (x) -> x }
    out = replaceCommandWithArgs(out, "bcancel", 1) { (x) -> x }
    out = replaceCommandWithArgs(out, "cancel", 1) { (x) -> x }
    out = replaceCommandWithArgs(out, "substack", 1) { (x) -> """\begin{array}{c}$x\end{array}""" }
    return out
}

private fun expandZeroArgMacros(input: String): String {
    val sb = StringBuilder(input.length)
    var i = 0
    while (i < input.length) {
        if (input[i] == '\\') {
            if (i + 1 < input.length && input[i + 1] == '\\') {
                sb.append("\\\\")
                i += 2
                continue
            }
            var j = i + 1
            while (j < input.length && input[j].isLetter()) j++
            if (j > i + 1) {
                val cmd = input.substring(i + 1, j)
                val replacement = ZERO_ARG_KATEX_MACROS[cmd]
                if (replacement != null) {
                    sb.append(replacement)
                    // Avoid gluing into adjacent letters when replacement ends in a letter
                    if (j < input.length && input[j].isWhitespace().not() &&
                        replacement.last().isLetter() && input[j].isLetter()
                    ) {
                        sb.append(' ')
                    }
                    i = j
                    continue
                }
            }
        }
        sb.append(input[i])
        i++
    }
    return sb.toString()
}

private fun replaceUnicodeOutsideText(input: String): String {
    val sb = StringBuilder(input.length)
    var i = 0
    while (i < input.length) {
        if (matchesCommandAt(input, i, "text")) {
            val openBrace = skipSpaces(input, i + 5)
            if (openBrace < input.length && input[openBrace] == '{') {
                val closeBrace = findMatchingBrace(input, openBrace)
                if (closeBrace >= 0) {
                    sb.append(input, i, closeBrace + 1)
                    i = closeBrace + 1
                    continue
                }
            }
        }
        val ch = input[i]
        val mapped = UNICODE_TO_LATEX[ch]
        if (mapped != null) {
            sb.append(mapped)
        } else {
            sb.append(ch)
        }
        i++
    }
    return sb.toString()
}

/**
 * Translates an mhchem `\ce{...}` body into standard LaTeX math expressions.
 */
internal fun translateChemistry(raw: String): String {
    val expr = raw.trim()
    if (expr.isEmpty()) return ""
    val out = StringBuilder()
    var i = 0
    var atTokenStart = true

    while (i < expr.length) {
        val c = expr[i]
        when {
            c.isWhitespace() -> {
                if (out.isNotEmpty() && !out.endsWith(" ")) out.append(' ')
                i++
                atTokenStart = true
            }
            expr.startsWith("<=>", i) -> {
                out.append(""" \rightleftharpoons """)
                i += 3
                atTokenStart = true
            }
            expr.startsWith("<-->", i) -> {
                out.append(""" \rightleftharpoons """)
                i += 4
                atTokenStart = true
            }
            expr.startsWith("<->", i) -> {
                out.append(""" \leftrightarrow """)
                i += 3
                atTokenStart = true
            }
            expr.startsWith("->", i) -> {
                i += 2
                val firstBracket = readOptionalBracket(expr, i)
                if (firstBracket != null) {
                    i = firstBracket.second
                    val secondBracket = readOptionalBracket(expr, i)
                    if (secondBracket != null) {
                        i = secondBracket.second
                        out.append(""" \xrightarrow[\text{${secondBracket.first.trim()}}]{\text{${firstBracket.first.trim()}}} """)
                    } else {
                        out.append(""" \xrightarrow{\text{${firstBracket.first.trim()}}} """)
                    }
                } else {
                    out.append(""" \rightarrow """)
                }
                atTokenStart = true
            }
            expr.startsWith("<-", i) -> {
                out.append(""" \leftarrow """)
                i += 2
                atTokenStart = true
            }
            expr.startsWith("==", i) -> {
                out.append(" = ")
                i += 2
                atTokenStart = true
            }
            (c == '.' || c == '*') && out.isNotEmpty() -> {
                out.append(""" \cdot """)
                i++
                atTokenStart = true
            }
            c == '\\' -> {
                // Keep embedded TeX commands like \Delta or \mathrm{...}
                var j = i + 1
                if (j < expr.length && expr[j].isLetter()) {
                    while (j < expr.length && expr[j].isLetter()) j++
                    out.append(expr, i, j)
                    i = j
                    if (i < expr.length && expr[i] == '{') {
                        val close = findMatchingBrace(expr, i)
                        if (close >= 0) {
                            out.append(expr, i, close + 1)
                            i = close + 1
                        }
                    }
                } else {
                    out.append(c)
                    i++
                }
                atTokenStart = false
            }
            c == '^' -> {
                i++
                if (i < expr.length && expr[i] == '{') {
                    val close = findMatchingBrace(expr, i)
                    if (close >= 0) {
                        out.append("^{").append(expr, i + 1, close).append('}')
                        i = close + 1
                    } else {
                        out.append('^')
                    }
                } else {
                    var j = i
                    while (j < expr.length && (expr[j].isDigit() || expr[j] == '+' || expr[j] == '-' || expr[j] == '.')) {
                        j++
                    }
                    if (j > i) {
                        out.append("^{").append(expr, i, j).append('}')
                        i = j
                    } else {
                        out.append('^')
                    }
                }
                atTokenStart = false
            }
            c == '_' -> {
                i++
                if (i < expr.length && expr[i] == '{') {
                    val close = findMatchingBrace(expr, i)
                    if (close >= 0) {
                        out.append("_{").append(expr, i + 1, close).append('}')
                        i = close + 1
                    } else {
                        out.append('_')
                    }
                } else {
                    var j = i
                    while (j < expr.length && expr[j].isLetterOrDigit()) j++
                    if (j > i) {
                        out.append("_{").append(expr, i, j).append('}')
                        i = j
                    } else {
                        out.append('_')
                    }
                }
                atTokenStart = false
            }
            // Stoichiometric leading number (`2H2O`, `5H2O`, `1/2 O2`)
            c.isDigit() && atTokenStart -> {
                var j = i
                while (j < expr.length && (expr[j].isDigit() || expr[j] == '/' || expr[j] == '.')) j++
                out.append(expr, i, j)
                if (j < expr.length && (expr[j].isLetter() || expr[j] == '(' || expr[j] == '[')) {
                    out.append("""\,""")
                }
                i = j
                atTokenStart = false
            }
            // State symbols `(aq)`, `(s)`, `(l)`, `(g)`
            c == '(' && isStateSymbolAt(expr, i) -> {
                val close = expr.indexOf(')', i)
                val inner = expr.substring(i + 1, close)
                out.append("""(\mathrm{$inner})""")
                i = close + 1
                atTokenStart = false
            }
            c.isLetter() -> {
                var j = i
                while (j < expr.length && expr[j].isLetter()) j++
                val word = expr.substring(i, j)
                out.append("""\mathrm{$word}""")
                i = j
                atTokenStart = false
            }
            c.isDigit() -> {
                var j = i
                while (j < expr.length && expr[j].isDigit()) j++
                val digits = expr.substring(i, j)
                val next = expr.getOrNull(j)
                // mhchem semantics: digits after a symbol are subscripts (MnO4- -> MnO_4^-);
                // explicit charges use a caret (SO4^2-, Fe^{2+}).
                out.append("_{$digits}")
                i = j
                atTokenStart = false
            }
            (c == '+' || c == '-') && !atTokenStart -> {
                // Attached charge (H+, OH-, SO4-) vs binary reaction `+` / `-`
                val next = expr.getOrNull(i + 1)
                if (next == null || next.isWhitespace() || next == '(' || next == ')' || next == ',' || next == ';') {
                    out.append("^{$c}")
                } else {
                    out.append(" $c ")
                }
                i++
                atTokenStart = false
            }
            else -> {
                out.append(c)
                i++
                atTokenStart = c == '(' || c == '[' || c == '{' || c == '+' || c == '-'
            }
        }
    }
    return out.toString().trim()
}

private fun isStateSymbolAt(expr: String, index: Int): Boolean {
    if (index < 0 || index >= expr.length || expr[index] != '(') return false
    val close = expr.indexOf(')', index + 1)
    if (close < 0 || close - index > 4) return false
    val inner = expr.substring(index + 1, close)
    return inner == "aq" || inner == "s" || inner == "l" || inner == "g"
}

private fun readOptionalBracket(text: String, startIndex: Int): Pair<String, Int>? {
    if (startIndex >= text.length || text[startIndex] != '[') return null
    val close = text.indexOf(']', startIndex + 1)
    if (close < 0) return null
    return text.substring(startIndex + 1, close) to (close + 1)
}

/**
 * Translates an mhchem `\pu{...}` physical-unit expression into upright LaTeX units.
 */
internal fun translatePhysicalUnits(raw: String): String {
    val expr = raw.trim()
    if (expr.isEmpty()) return ""
    val out = StringBuilder()
    var i = 0
    while (i < expr.length) {
        val c = expr[i]
        when {
            c.isWhitespace() -> {
                out.append("""\,""")
                i++
            }
            c == '\\' -> {
                var j = i + 1
                while (j < expr.length && expr[j].isLetter()) j++
                if (j > i + 1) {
                    out.append(expr, i, j)
                    i = j
                } else {
                    out.append(c)
                    i++
                }
            }
            c == '^' -> {
                i++
                if (i < expr.length && expr[i] == '{') {
                    val close = findMatchingBrace(expr, i)
                    if (close >= 0) {
                        out.append("^{").append(expr, i + 1, close).append('}')
                        i = close + 1
                    } else {
                        out.append('^')
                    }
                } else {
                    var j = i
                    if (j < expr.length && (expr[j] == '+' || expr[j] == '-')) j++
                    while (j < expr.length && expr[j].isDigit()) j++
                    if (j > i) {
                        out.append("^{").append(expr, i, j).append('}')
                        i = j
                    } else {
                        out.append('^')
                    }
                }
            }
            c.isLetter() -> {
                var j = i
                while (j < expr.length && expr[j].isLetter()) j++
                out.append("""\mathrm{""").append(expr, i, j).append('}')
                i = j
            }
            else -> {
                out.append(c)
                i++
            }
        }
    }
    return out.toString().trim()
}

/**
 * Last-chance simplification when JLaTeXMath throws on sizing/style wrappers
 * or unclosed trailing braces.
 */
fun simplifyLatexFallback(normalized: String): String {
    var s = normalized.trim()
    if (s.isEmpty()) return ""
    s = STRAY_SIZING.replace(s, "")
    s = STRAY_STYLE.replace(s, "")
    s = TEXT_CMD.replace(s) { "\\mathrm" }
    // Strip trailing lone backslash
    if (s.endsWith("\\") && !s.endsWith("\\\\")) {
        s = s.dropLast(1)
    }
    // Balance curly braces
    var depth = 0
    val sb = StringBuilder(s.length)
    var i = 0
    while (i < s.length) {
        val ch = s[i]
        if (ch == '\\' && i + 1 < s.length && (s[i + 1] == '{' || s[i + 1] == '}')) {
            sb.append(ch).append(s[i + 1])
            i += 2
            continue
        }
        when (ch) {
            '{' -> {
                depth++
                sb.append(ch)
            }
            '}' -> {
                if (depth > 0) {
                    depth--
                    sb.append(ch)
                }
            }
            else -> sb.append(ch)
        }
        i++
    }
    repeat(depth) { sb.append('}') }
    return sb.toString().trim()
}

/**
 * Human-readable Unicode fallback shown only if JLaTeXMath cannot parse an
 * expression (or during invalid mid-stream syntax) — avoids dumping noisy raw TeX.
 */
fun latexToReadableUnicode(raw: String): String {
    var s = repairMojibake(raw).trim()
    if (s.isEmpty()) return ""

    // Expand \ce / \pu raw text cleanly first
    s = replaceCommandWithArgs(s, "ce", 1) { (x) -> x }
    s = replaceCommandWithArgs(s, "pu", 1) { (x) -> x }
    s = replaceCommandWithArgs(s, "dfrac", 2) { (a, b) -> "($a)/($b)" }
    s = replaceCommandWithArgs(s, "tfrac", 2) { (a, b) -> "($a)/($b)" }
    s = replaceCommandWithArgs(s, "frac", 2) { (a, b) -> "($a)/($b)" }
    s = replaceCommandWithArgs(s, "sqrt", 1) { (a) -> "√($a)" }
    s = replaceCommandWithArgs(s, "text", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "mathrm", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "mathbf", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "mathit", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "mathbb", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "operatorname", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "boldsymbol", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "vec", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "hat", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "bar", 1) { (a) -> a }
    s = replaceCommandWithArgs(s, "overline", 1) { (a) -> a }

    s = STRAY_SIZING.replace(s, "")
    s = STRAY_STYLE.replace(s, "")

    // Replace known TeX command tokens with Unicode glyphs
    val tokenRegex = Regex("""\\([A-Za-z]+)""")
    s = tokenRegex.replace(s) { m ->
        LATEX_TO_UNICODE_TOKEN[m.groupValues[1]] ?: ""
    }

    s = s.replace("^{2}", "²").replace("^2", "²")
        .replace("^{3}", "³").replace("^3", "³")
        .replace("^{-1}", "⁻¹").replace("^-1", "⁻¹")
        .replace("^{0}", "⁰").replace("^{1}", "¹")
        .replace("_{0}", "₀").replace("_0", "₀")
        .replace("_{1}", "₁").replace("_1", "₁")
        .replace("_{2}", "₂").replace("_2", "₂")
        .replace("_{3}", "₃").replace("_3", "₃")
        .replace("_{4}", "₄").replace("_4", "₄")
        .replace("""\\""", "\n")
        .replace("{", "")
        .replace("}", "")
        .replace(Regex("""[ \t]{2,}"""), " ")

    return s.trim()
}

private val CTRL_LATEX_REPAIRS = listOf(
    Regex("""\u000C(?=[A-Za-z])""") to "\\f",
    Regex("""\u0009(?=(?:imes|heta|ext|au|an|o|frac|ilde|riangle)\b)""") to "\\t",
    Regex("""\u0008(?=(?:eta|inom|ar|egin|f)\b)""") to "\\b",
    Regex("""\u000D(?=(?:ho|ightarrow|angle)\b)""") to "\\r",
)

private val BARE_LATEX_CMD_SET: Set<String> = setOf(
    "frac", "dfrac", "tfrac", "sqrt", "ce", "pu", "vec", "hat", "bar", "overline",
    "underline", "text", "mathrm", "mathbf", "mathit", "mathbb", "boldsymbol",
    "operatorname", "boxed", "lim", "limto", "sum", "int", "prod", "sin", "cos",
    "tan", "cot", "sec", "csc", "log", "ln", "exp", "times", "cdot", "div", "pm",
    "mp", "le", "leq", "ge", "geq", "ne", "neq", "approx", "equiv", "propto",
    "infty", "to", "rightarrow", "leftarrow", "leftrightarrow", "Rightarrow",
    "Leftarrow", "Leftrightarrow", "Longrightarrow", "Longleftarrow",
    "Longleftrightarrow", "rightleftharpoons", "implies", "impliedby", "iff",
    "partial", "nabla", "perp", "parallel", "angle", "triangle", "degree", "circ",
    "alpha", "beta", "gamma", "delta", "epsilon", "varepsilon", "zeta", "eta",
    "theta", "iota", "kappa", "lambda", "mu", "nu", "xi", "pi", "rho", "sigma",
    "tau", "upsilon", "phi", "varphi", "chi", "psi", "omega", "Gamma", "Delta",
    "Theta", "Lambda", "Xi", "Pi", "Sigma", "Phi", "Psi", "Omega",
    "therefore", "because", "in", "notin", "subset", "subseteq", "cup", "cap",
    "forall", "exists", "left", "right", "ddt", "ddx", "half", "eps",
)

/**
 * Repairs accidental JSON control-char escapes inside LaTeX strings and wraps
 * bare LaTeX commands outside math delimiters/inline code in `$...$` so
 * [splitMathRuns] and JLaTeXMath render clean equations instead of raw TeX.
 */
fun sanitizeAndWrapBareLatex(raw: String): String {
    if (raw.isEmpty()) return raw
    var s = repairMojibake(raw)
    for ((regex, replacement) in CTRL_LATEX_REPAIRS) {
        s = regex.replace(s, replacement)
    }
    if (!s.contains('\\')) return s

    val out = StringBuilder(s.length + 16)
    var i = 0
    while (i < s.length) {
        val c = s[i]
        // Keep inline code untouched.
        if (c == '`') {
            var tickLen = 1
            while (i + tickLen < s.length && s[i + tickLen] == '`') tickLen++
            val fence = "`".repeat(tickLen)
            val close = s.indexOf(fence, i + tickLen)
            if (close >= 0) {
                out.append(s, i, close + tickLen)
                i = close + tickLen
                continue
            }
        }
        // Keep existing $$...$$ untouched.
        if (c == '$' && i + 1 < s.length && s[i + 1] == '$') {
            val close = s.indexOf("$$", i + 2)
            if (close >= 0) {
                out.append(s, i, close + 2)
                i = close + 2
                continue
            }
        }
        // Keep existing $...$ untouched.
        if (c == '$' && !(i > 0 && s[i - 1] == '\\')) {
            val close = findSimpleDollarClose(s, i + 1)
            if (close >= 0) {
                out.append(s, i, close + 1)
                i = close + 1
                continue
            }
        }
        // Keep existing \(...\) and \[...\] untouched.
        if (c == '\\' && i + 1 < s.length && (s[i + 1] == '(' || s[i + 1] == '[')) {
            val close = if (s[i + 1] == '[') "\\]" else "\\)"
            val end = s.indexOf(close, i + 2)
            if (end >= 0) {
                out.append(s, i, end + close.length)
                i = end + close.length
                continue
            }
        }
        // Keep bare \begin{env}...\end{env} untouched for splitMathRuns.
        if (c == '\\' && s.startsWith("\\begin{", i)) {
            val nameEnd = s.indexOf('}', i + 7)
            if (nameEnd > i + 7) {
                val envName = s.substring(i + 7, nameEnd)
                val endTag = "\\end{$envName}"
                val endPos = s.indexOf(endTag, nameEnd + 1)
                if (endPos >= 0) {
                    out.append(s, i, endPos + endTag.length)
                    i = endPos + endTag.length
                    continue
                }
            }
        }
        // Keep literal \\ pairs untouched.
        if (c == '\\' && i + 1 < s.length && s[i + 1] == '\\') {
            out.append("\\\\")
            i += 2
            continue
        }
        // Detect a bare LaTeX command outside math delimiters and wrap it in $...$.
        if (c == '\\' && i + 1 < s.length && s[i + 1].isLetter()) {
            var nameEnd = i + 1
            while (nameEnd < s.length && s[nameEnd].isLetter()) nameEnd++
            val cmd = s.substring(i + 1, nameEnd)
            if (cmd in BARE_LATEX_CMD_SET) {
                var end = consumeLatexAtom(s, nameEnd)
                // Extend through attached ^/ _ exponents and simple contiguous math chunks.
                while (end < s.length && (s[end] == '^' || s[end] == '_')) {
                    end = consumeScript(s, end + 1)
                }
                val expr = s.substring(i, end).trim()
                if (expr.isNotEmpty()) {
                    out.append('$').append(expr).append('$')
                    i = end
                    continue
                }
            }
        }
        out.append(c)
        i++
    }
    return out.toString()
}

private fun findSimpleDollarClose(s: String, from: Int): Int {
    if (from >= s.length || s[from].isWhitespace()) return -1
    var j = from
    while (j < s.length) {
        if (s[j] == '\\' && j + 1 < s.length) {
            j += 2
            continue
        }
        if (s[j] == '$') {
            val before = s[j - 1]
            val after = s.getOrNull(j + 1)
            if (!before.isWhitespace() && (after == null || !after.isDigit())) return j
        }
        j++
    }
    return -1
}

private fun consumeLatexAtom(s: String, start: Int): Int {
    var cursor = start
    // Consume optional [arg] and any attached {arg} groups (e.g. \frac{a}{b}, \sqrt[3]{x}, \ce{H2O}).
    if (cursor < s.length && s[cursor] == '[') {
        val close = s.indexOf(']', cursor + 1)
        if (close > cursor) cursor = close + 1
    }
    var braceGroups = 0
    while (braceGroups < 3) {
        val afterSpaces = skipSpaces(s, cursor)
        if (afterSpaces < s.length && s[afterSpaces] == '{') {
            val close = findMatchingBrace(s, afterSpaces)
            if (close >= 0) {
                cursor = close + 1
                braceGroups++
                continue
            }
        }
        break
    }
    return cursor
}

private fun consumeScript(s: String, start: Int): Int {
    if (start >= s.length) return start
    if (s[start] == '{') {
        val close = findMatchingBrace(s, start)
        return if (close >= 0) close + 1 else start
    }
    var j = start
    if (s[j] == '\\' && j + 1 < s.length && s[j + 1].isLetter()) {
        j++
        while (j < s.length && s[j].isLetter()) j++
        return j
    }
    while (j < s.length && (s[j].isLetterOrDigit() || s[j] == '+' || s[j] == '-')) j++
    return j
}

internal fun replaceCommandWithArgs(
    input: String,
    command: String,
    argCount: Int,
    transform: (List<String>) -> String,
): String {
    val sb = StringBuilder(input.length)
    var i = 0
    val cmdLen = 1 + command.length
    while (i < input.length) {
        if (matchesCommandAt(input, i, command)) {
            var cursor = skipSpaces(input, i + cmdLen)
            val args = ArrayList<String>(argCount)
            var ok = true
            for (k in 0 until argCount) {
                cursor = skipSpaces(input, cursor)
                if (cursor >= input.length || input[cursor] != '{') {
                    ok = false
                    break
                }
                val close = findMatchingBrace(input, cursor)
                if (close < 0) {
                    ok = false
                    break
                }
                args.add(input.substring(cursor + 1, close))
                cursor = close + 1
            }
            if (ok) {
                sb.append(transform(args))
                i = cursor
                continue
            }
        }
        sb.append(input[i])
        i++
    }
    return sb.toString()
}

private fun matchesCommandAt(text: String, index: Int, command: String): Boolean {
    if (index < 0 || index >= text.length || text[index] != '\\') return false
    // Must not be preceded by an unescaped backslash (`\\cmd`)
    if (index > 0 && text[index - 1] == '\\') return false
    val start = index + 1
    if (!text.startsWith(command, start)) return false
    val after = start + command.length
    if (after < text.length && text[after].isLetter()) return false
    return true
}

private fun skipSpaces(text: String, index: Int): Int {
    var i = index
    while (i < text.length && text[i].isWhitespace()) i++
    return i
}

private fun findMatchingBrace(text: String, openIndex: Int): Int {
    if (openIndex < 0 || openIndex >= text.length || text[openIndex] != '{') return -1
    var depth = 0
    var i = openIndex
    while (i < text.length) {
        val c = text[i]
        if (c == '\\' && i + 1 < text.length) {
            i += 2
            continue
        }
        if (c == '{') {
            depth++
        } else if (c == '}') {
            depth--
            if (depth == 0) return i
        }
        i++
    }
    return -1
}
