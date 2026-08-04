# Bonding curves

## Definition

A bonding curve is a mathematical function that defines the relationship between token supply and token price. In ord0, the curve is not chosen — it is derived from a set of constraints and proven to satisfy required invariants before deployment.

## Properties

Every ord0 bonding curve must satisfy:

1. **Monotonicity.** Price is non-decreasing as a function of supply.
2. **Continuity.** No discontinuous jumps in price.
3. **Bounded reserves.** The integral of the curve (total reserves) is bounded for any finite supply.
4. **Reversibility.** Burning tokens returns collateral according to the same curve.

## Curve families

The research papers explore several curve families:

- **Polynomial curves** — `P(s) = a * s^n + b`
- **Logarithmic curves** — `P(s) = a * ln(s + 1) + b`
- **Sigmoid curves** — `P(s) = L / (1 + e^(-k(s - s0)))`
- **Composite curves** — piecewise combinations with smooth transitions

## Parameter derivation

Parameters are not free variables. They are derived from:

- Target supply cap
- Desired reserve ratio at equilibrium
- Minimum and maximum price bounds
- Fee structure requirements

The derivation process is deterministic — the same constraints always produce the same parameters.
