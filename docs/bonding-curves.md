# Bonding Curve

## Issuance formula

```
q(e) = K · (1 − e^(−e/S))

K = 21,000,000 (max supply)
S = 500 ETH (scale parameter)
```

## Pricing

```
p(e) = (S / K) · e^(e/S)
```

Price per token at cumulative ether position `e`. Grows exponentially — each mint costs more than the last.

## Burn redemption

```
Δe(q, b) = S · ln((K − q + b) / (K − q))
```

Ether returned when burning `b` tokens from current supply `q`.

## Properties

- **Asymptotic supply.** Reachable supply bounded at ~20.5M ord0.
- **Exponential price.** Past ~2,302 cumulative ETH, minting becomes impractical.
- **Self-deprecating.** Minting halts naturally when cost exceeds market price.
- **Reserve-backed.** Every token has ETH in the reserve pool.

## Fees

0.3% protocol fee on each side of every mint and burn. Stays in the hook permanently. Cannot be withdrawn, governed, or redirected.

## Constraints

- Mint cap: 5 ETH per transaction.
- Same-block burn revert: flash loan protection.
- Genesis jitter: 0.9–1.1x random multiplier for first 100 blocks.
