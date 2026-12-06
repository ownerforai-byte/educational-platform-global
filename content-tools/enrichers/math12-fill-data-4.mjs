// Mathematics — empty-tab fill data, part 8: class-12 supplements for
// fields the part 4–5 records did not cover (confusion on four topics).

export const TOPICS = {
  "d12-higher": {
    confusion: [
      "❌ The nth derivative of a product is the product of nth derivatives. ✅ Products need Leibniz's theorem — a binomial sum of shifted derivatives.",
      "❌ Higher derivatives of sin x cycle between ±sin and ±cos chaotically. ✅ The cycle has period 4: sin → cos → −sin → −cos → sin.",
    ],
  },
  "i12-definite": {
    confusion: [
      "❌ Definite integrals need +C. ✅ Substituting the limits cancels any constant — writing C in a definite integral is a marked error.",
      "❌ ∫ₐᵇ f(x)dx is always the area. ✅ It is signed area — parts below the axis contribute negatively; use |f| for geometric area.",
    ],
  },
  "l12-differentiability": {
    confusion: [
      "❌ Continuous functions are differentiable. ✅ |x| is continuous everywhere but has no derivative at 0 — the corner kills it.",
      "❌ If both one-sided derivatives exist, the derivative exists. ✅ They must be EQUAL — unequal one-sided slopes mean no derivative.",
    ],
  },
  "prob-conditional": {
    confusion: [
      "❌ P(A|B) = P(A) always. ✅ Conditioning changes the probability unless A and B are independent — the whole point of conditional probability.",
      "❌ P(A|B) and P(B|A) are equal. ✅ They are generally different — Bayes' theorem exists precisely to convert one into the other.",
    ],
  },
};
