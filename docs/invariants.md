# Invariants

## Reserve adequacy

The contract always holds enough ETH to buy back every outstanding token at the curve price.

```
reserve_balance >= integral(curve, 0, current_supply)
```

## Supply ordering

Each mint occupies a unique position on the curve. The supply is a well-ordered set — no reordering is possible.

## No privilege

No address has admin, pause, upgrade, or withdrawal rights on the hook or token contract. The 0.3% fee stays in the hook permanently.

## Atomic settlement

Every mint or burn either fully completes or fully reverts. There is no partial state.

## Anti-gaming

- Single mint capped at 5 ETH.
- Burning in the same block as your last mint reverts.
- Genesis jitter (first 100 blocks): random 0.9–1.1x multiplier on mint amount.
