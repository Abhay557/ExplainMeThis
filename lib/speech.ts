/*
 * Converts notebook text (which may carry LaTeX formulas and markdown) into
 * plain spoken English so Bulbul TTS pronounces formulas naturally instead
 * of reading "\frac{1}{2}" literally.
 * Example: "Energy = $E=mc^2$ and \\alpha + \\frac{1}{2}x_{1}"
 *        -> "Energy = E equals m c squared and alpha + 1 over 2 x sub 1 ..."
 */

const GREEK: Record<string, string> = {
  alpha: "alpha", beta: "beta", gamma: "gamma", delta: "delta", epsilon: "epsilon",
  varepsilon: "epsilon", zeta: "zeta", eta: "eta", theta: "theta", vartheta: "theta",
  iota: "iota", kappa: "kappa", lambda: "lambda", mu: "mu", nu: "nu", xi: "xi",
  omicron: "omicron", pi: "pi", varpi: "pi", rho: "rho", varrho: "rho", sigma: "sigma",
  varsigma: "sigma", tau: "tau", upsilon: "upsilon", phi: "phi", varphi: "phi",
  chi: "chi", psi: "psi", omega: "omega",
  Gamma: "Gamma", Delta: "Delta", Theta: "Theta", Lambda: "Lambda", Xi: "Xi",
  Pi: "Pi", Sigma: "Sigma", Upsilon: "Upsilon", Phi: "Phi", Psi: "Psi", Omega: "Omega",
};

/** Standalone LaTeX commands spoken as words (no argument consumed). */
const WORDS: Record<string, string> = {
  sum: "sum", prod: "product", coprod: "coproduct", int: "integral", iint: "double integral",
  iiint: "triple integral", oint: "contour integral", lim: "limit", limsup: "limit superior",
  liminf: "limit inferior", sup: "supremum", inf: "infimum", max: "maximum", min: "minimum",
  arg: "argument", det: "determinant", dim: "dimension", gcd: "greatest common divisor",
  hom: "homomorphism", ker: "kernel", log: "log", ln: "natural log", lg: "log", exp: "exponential",
  sin: "sine", cos: "cosine", tan: "tangent", cot: "cotangent", sec: "secant", csc: "cosecant",
  arcsin: "arc sine", arccos: "arc cosine", arctan: "arc tangent", sinh: "hyperbolic sine",
  cosh: "hyperbolic cosine", tanh: "hyperbolic tangent",
  approx: "approximately equal to", sim: "similar to", simeq: "approximately equal to",
  cong: "congruent to", propto: "proportional to", neq: "not equal to", ne: "not equal to",
  leq: "less than or equal to", geq: "greater than or equal to", le: "less than or equal to",
  ge: "greater than or equal to", ll: "much less than", gg: "much greater than",
  in: "in", notin: "not in", ni: "contains", subset: "subset of", supset: "superset of",
  subseteq: "subset or equal to", supseteq: "superset or equal to", cup: "union", cap: "intersection",
  setminus: "minus", emptyset: "empty set", varnothing: "empty set", forall: "for all",
  exists: "there exists", nexists: "there does not exist", neg: "not", lnot: "not",
  to: "goes to", rightarrow: "gives", leftarrow: "comes from", leftrightarrow: "if and only if",
  Rightarrow: "implies", Leftarrow: "is implied by", Leftrightarrow: "if and only if",
  longrightarrow: "goes to", longleftarrow: "comes from", mapsto: "maps to",
  uparrow: "up arrow", downarrow: "down arrow", updownarrow: "up and down arrow",
  nearrow: "north east arrow", searrow: "south east arrow", swarrow: "south west arrow",
  nwarrow: "north west arrow", Uparrow: "up arrow", Downarrow: "down arrow",
  cdot: "dot", cdots: "dot dot dot", ldots: "dot dot dot", dots: "dot dot dot",
  vdots: "vertical dots", ddots: "diagonal dots", times: "times", div: "divided by",
  pm: "plus or minus", mp: "minus or plus", ast: "asterisk", star: "star", circ: "circle",
  bullet: "bullet", degree: "degrees", angle: "angle", triangle: "triangle", square: "square",
  partial: "partial", nabla: "nabla", hbar: "h bar", ell: "l", Re: "real part", Im: "imaginary part",
  aleph: "aleph", infty: "infinity", prime: "prime", over: "over", choose: "choose", atop: "over",
  perp: "perpendicular to", parallel: "parallel to", mid: "such that", colon: "such that",
  rightleftharpoons: "equilibrium arrow", leftrightharpoons: "equilibrium arrow",
  xrightarrow: "gives", xleftarrow: "gives", bond: "bond",
  lbrace: "open brace", rbrace: "close brace", langle: "open angle bracket",
  rangle: "close angle bracket", lfloor: "open floor", rfloor: "close floor",
  lceil: "open ceiling", rceil: "close ceiling", vert: "absolute value", lvert: "absolute value",
  rvert: "absolute value", Vert: "norm", lVert: "norm", rVert: "norm", backslash: "backslash",
  quad: " ", qquad: " ", hspace: " ", vspace: " ",
};

/** Commands that take an argument spoken BEFORE the word: \hat{x} -> "x hat". */
const POSTFIX: Record<string, string> = {
  hat: "hat", widehat: "hat", bar: "bar", vec: "vector", dot: "dot", ddot: "double dot",
  tilde: "tilde", widetilde: "tilde", acute: "acute", grave: "grave", check: "check",
  breve: "breve", mathring: "ring", overrightarrow: "right arrow", overleftarrow: "left arrow",
};

/** Commands that take an argument spoken AFTER the word: \overline{x} -> "overline x". */
const PREFIX: Record<string, string> = {
  overline: "overline", underline: "underline",
};

/** Font/style wrappers: drop the command, speak the argument. */
const KEEP_ARG = new Set([
  "mathbf", "mathrm", "mathit", "mathsf", "mathtt", "mathcal", "mathbb", "mathfrak", "mathscr",
  "boldsymbol", "textbf", "textit", "textrm", "mbox", "text", "operatorname", "boxed", "cancel",
  "bcancel", "xcancel", "ce", "pu", "fbox", "phantom", "vphantom", "hphantom",
]);

/** Size/spacing commands with no spoken content (argument, if any, is dropped). */
const DROP_WITH_ARG = new Set(["hline", "cline", "kern", "mkern", "raisebox", "vspace", "hspace"]);

const DROP_ALONE = new Set([
  "left", "right", "big", "Big", "bigg", "Bigg", "bigl", "bigr", "Bigl", "Bigr",
  "biggl", "biggr", "Biggl", "Biggr", "middle", "limits", "nolimits", "displaystyle",
  "textstyle", "scriptstyle", "scriptscriptstyle", "limits", "noindent", "mathstrut", "strut",
  "small", "large", "Large", "normalsize", "tiny", "footnotesize", "scriptsize",
]);

const FRAC_COMMANDS = new Set(["frac", "dfrac", "tfrac", "cfrac"]);

const ENV_WORDS: Record<string, string> = {
  matrix: "matrix", pmatrix: "matrix", bmatrix: "matrix", Bmatrix: "matrix",
  vmatrix: "determinant", Vmatrix: "determinant", smallmatrix: "matrix",
  cases: "piecewise", aligned: "", align: "", gathered: "", split: "", array: "table",
  equation: "", displaymath: "", eqnarray: "",
};

const UNICODE_MAP: Record<string, string> = {
  "≤": "less than or equal to", "≥": "greater than or equal to", "≠": "not equal to",
  "≈": "approximately equal to", "∞": "infinity", "π": "pi", "θ": "theta", "λ": "lambda",
  "Δ": "delta", "Σ": "sigma", "φ": "phi", "ϕ": "phi", "μ": "mu", "µ": "micro",
  "α": "alpha", "β": "beta", "γ": "gamma", "δ": "delta", "ε": "epsilon", "ζ": "zeta",
  "η": "eta", "ι": "iota", "κ": "kappa", "ν": "nu", "ξ": "xi", "ρ": "rho", "σ": "sigma",
  "τ": "tau", "υ": "upsilon", "χ": "chi", "ψ": "psi", "ω": "omega", "Γ": "Gamma",
  "Θ": "Theta", "Λ": "Lambda", "Ξ": "Xi", "Π": "Pi", "Φ": "Phi", "Ψ": "Psi", "Ω": "Omega",
  "∫": "integral", "∂": "partial", "∇": "nabla", "√": "square root of", "×": "times",
  "÷": "divided by", "±": "plus or minus", "→": "gives", "←": "comes from",
  "↔": "if and only if", "⇒": "implies", "⇐": "is implied by", "°": "degrees",
  "·": "dot", "⋅": "dot", "∝": "proportional to", "∈": "in", "∉": "not in",
  "⊂": "subset of", "⊃": "superset of", "∪": "union", "∩": "intersection",
  "∀": "for all", "∃": "there exists", "¬": "not", "∧": "and", "∨": "or",
  "∠": "angle", "∴": "therefore", "∵": "because", "∼": "approximately", "≡": "identical to",
  "≪": "much less than", "≫": "much greater than", "≅": "congruent to",
};

const SINGLE_CHAR_COMMANDS: Record<string, string> = {
  "(": "", ")": "", "[": "", "]": "", "{": "open brace ", "}": "close brace ",
  "|": " ", ",": "", ";": "", ":": " ", "%": " percent ", "&": ", ", "#": " ", "_": " ",
  " ": " ", "$": "", "!": "",
};

/** Read a balanced {...} group starting at text[start] === '{'. */
function readBalanced(text: string, start: number): { content: string; end: number } {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (c === "\\") { i++; continue; }
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return { content: text.slice(start + 1, i), end: i + 1 };
    }
  }
  return { content: text.slice(start + 1), end: text.length };
}

function readBalancedBracket(text: string, start: number): { content: string; end: number } {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (c === "\\") { i++; continue; }
    if (c === "[") depth++;
    else if (c === "]") {
      depth--;
      if (depth === 0) return { content: text.slice(start + 1, i), end: i + 1 };
    }
  }
  return { content: text.slice(start + 1), end: text.length };
}

function skipSpaces(text: string, i: number): number {
  while (i < text.length && (text[i] === " " || text[i] === "\t")) i++;
  return i;
}

/** Read a command argument: {...} group, or a single character (e.g. \frac12, \hat x). */
function readArg(text: string, i: number): { raw: string; end: number } {
  const start = skipSpaces(text, i);
  if (start >= text.length) return { raw: "", end: start };
  if (text[start] === "{") {
    const g = readBalanced(text, start);
    return { raw: g.content, end: g.end };
  }
  return { raw: text[start], end: start + 1 };
}

/** Consume a {...} group only if one follows (after spaces); else consume nothing. */
function readGroupIfPresent(text: string, i: number): { raw: string | null; end: number } {
  const start = skipSpaces(text, i);
  if (text[start] === "{") {
    const g = readBalanced(text, start);
    return { raw: g.content, end: g.end };
  }
  return { raw: null, end: i };
}

/** Read a superscript/subscript token after ^ or _. */
function readSupSub(text: string, i: number): { raw: string; end: number } {
  const start = skipSpaces(text, i);
  if (start >= text.length) return { raw: "", end: start };
  if (text[start] === "{") {
    const g = readBalanced(text, start);
    return { raw: g.content, end: g.end };
  }
  if (text[start] === "\\") {
    // e.g. ^\alpha — take the whole command (plus its group, for \frac etc.)
    let j = start + 1;
    while (j < text.length && /[A-Za-z]/.test(text[j])) j++;
    const g = readGroupIfPresent(text, j);
    return { raw: text.slice(start, g.end), end: g.end };
  }
  const num = /^[+-]?\d+(?:\.\d+)?/.exec(text.slice(start));
  if (num) return { raw: num[0], end: start + num[0].length };
  return { raw: text[start], end: start + 1 };
}

function speak(raw: string): string {
  return parseLatex(raw).trim();
}

function parseLatex(text: string): string {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    const c = text[i];

    if (c === "\\") {
      // row separator \\ inside matrices
      if (text[i + 1] === "\\") { out += ". "; i += 2; continue; }
      if (i + 1 >= n) { i++; continue; }
      const nc = text[i + 1];

      if (!/[A-Za-z]/.test(nc)) {
        out += SINGLE_CHAR_COMMANDS[nc] ?? "";
        i += 2;
        continue;
      }

      let j = i + 1;
      while (j < n && /[A-Za-z]/.test(text[j])) j++;
      const name = text.slice(i + 1, j);
      i = j;

      if (name === "sqrt") {
        let root = "square";
        const k = skipSpaces(text, i);
        if (text[k] === "[") {
          const b = readBalancedBracket(text, k);
          const idx = b.content.trim();
          i = b.end;
          root = idx === "2" ? "square" : idx === "3" ? "cube" : `${speak(idx)}th`;
        }
        const a = readArg(text, i);
        out += `${root} root of ${speak(a.raw)} `;
        i = a.end;
        continue;
      }

      if (FRAC_COMMANDS.has(name)) {
        const a = readArg(text, i);
        const b = readArg(text, a.end);
        out += `${speak(a.raw)} over ${speak(b.raw)} `;
        i = b.end;
        continue;
      }

      if (name === "binom") {
        const a = readArg(text, i);
        const b = readArg(text, a.end);
        out += `${speak(a.raw)} choose ${speak(b.raw)} `;
        i = b.end;
        continue;
      }

      if (name === "begin") {
        const a = readArg(text, i);
        const env = a.raw.replace(/\*$/, "").trim();
        i = a.end;
        if (env === "array") {
          const spec = readGroupIfPresent(text, i); // column spec {ccc} — drop
          i = spec.end;
        }
        const w = ENV_WORDS[env];
        out += w ? `${w}. ` : "";
        continue;
      }
      if (name === "end") {
        const a = readArg(text, i);
        i = a.end;
        out += ". ";
        continue;
      }

      if (POSTFIX[name]) {
        const a = readArg(text, i);
        out += `${speak(a.raw)} ${POSTFIX[name]} `;
        i = a.end;
        continue;
      }
      if (PREFIX[name]) {
        const a = readArg(text, i);
        out += `${PREFIX[name]} ${speak(a.raw)} `;
        i = a.end;
        continue;
      }
      if (KEEP_ARG.has(name)) {
        const g = readGroupIfPresent(text, i);
        if (g.raw !== null) { out += `${speak(g.raw)} `; i = g.end; }
        continue;
      }
      if (DROP_WITH_ARG.has(name)) {
        const g = readGroupIfPresent(text, i);
        i = g.end;
        continue;
      }
      if (DROP_ALONE.has(name)) continue;
      if (GREEK[name]) { out += `${GREEK[name]} `; continue; }
      if (WORDS[name]) { out += `${WORDS[name]} `; continue; }
      if (name.includes("arrow")) { out += "arrow "; continue; }
      if (name.startsWith("var") && GREEK[name.slice(3)]) { out += `${GREEK[name.slice(3)]} `; continue; }

      // Unknown command: drop the name, keep any {...} argument spoken.
      const g = readGroupIfPresent(text, i);
      if (g.raw !== null) { out += `${speak(g.raw)} `; i = g.end; }
      continue;
    }

    if (c === "^" || c === "_") {
      const tok = readSupSub(text, i + 1);
      const spoken = speak(tok.raw);
      if (c === "^") {
        const t = tok.raw.trim();
        if (t === "2") out += " squared ";
        else if (t === "3") out += " cubed ";
        else out += ` to the power ${spoken} `;
      } else {
        out += ` sub ${spoken} `;
      }
      i = tok.end;
      continue;
    }

    if (c === "&") { out += ", "; i++; continue; }
    if (c === "$" || c === "{" || c === "}") { i++; continue; }
    if (c === "~") { out += " "; i++; continue; }
    if (c === "=") { out += " equals "; i++; continue; }
    if (c === "<") { out += " less than "; i++; continue; }
    if (c === ">") { out += " greater than "; i++; continue; }
    if (c === "%") { out += " percent "; i++; continue; }
    if (UNICODE_MAP[c]) { out += ` ${UNICODE_MAP[c]} `; i++; continue; }

    out += c;
    i++;
  }
  return out;
}

function preClean(input: string): string {
  let t = input;

  // Unicode super/subscripts and vulgar fractions
  const SUB_DIGIT: Record<string, string> = {
    "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  };
  t = t.replace(/[₀-₉]/g, (ch) => ` sub ${SUB_DIGIT[ch] ?? ""} `);
  t = t
    .replaceAll("²", " squared ")
    .replaceAll("³", " cubed ")
    .replaceAll("¹", " to the power 1 ")
    .replaceAll("⁴", " to the power 4 ")
    .replaceAll("⁵", " to the power 5 ")
    .replaceAll("⁶", " to the power 6 ")
    .replaceAll("⁷", " to the power 7 ")
    .replaceAll("⁸", " to the power 8 ")
    .replaceAll("⁹", " to the power 9 ")
    .replaceAll("⁰", " to the power 0 ")
    .replaceAll("ⁿ", " to the power n ")
    .replaceAll("⁻", " minus ")
    .replaceAll("½", " one half ")
    .replaceAll("¼", " one quarter ")
    .replaceAll("¾", " three quarters ");

  // Markdown: images/links keep their text; headings, quotes, table pipes flatten
  t = t.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  t = t.replace(/^\s{0,3}#{1,6}\s+/gm, "").replace(/^\s*>\s?/gm, "").replace(/\|/g, ", ");

  // Markdown emphasis markers (paired only, so math subscripts written _x_ survive as words)
  t = t
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`(.*?)`/g, "$1");
  t = t.replace(/(^|[^A-Za-z0-9])_([^_\n]+)_/g, "$1$2");

  // Prime notation: x' -> x prime (not contractions like "don't")
  t = t.replace(/([A-Za-z0-9])'(?=$|[\s.,;:)\]])/g, "$1 prime");

  return t;
}

/**
 * Convert notebook text into speakable plain text for TTS.
 * Idempotent: running it on already-spoken text changes nothing meaningful.
 */
export function toSpeakableText(input: string): string {
  const spoken = parseLatex(preClean(input || ""));
  let cleaned = spoken
    .replace(/(\S)\+/g, "$1 +")
    .replace(/\+(\S)/g, "+ $1")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?%])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();
  if (cleaned && !/[.!?]$/.test(cleaned)) cleaned += ".";
  return cleaned;
}
