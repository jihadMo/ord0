# Invariants

## Core protocol invariants

These invariants hold at all times, enforced on-chain:

### 1. Reserve adequacy

```
reserve_balance >= integral(curve, 0, current_supply)
```

The contract always holds enough collateral to buy back every outstanding token at the curve price.

### 2. Supply consistency

```
total_supply == sum(all_balances)
```

Token supply equals the sum of all holder balances. No tokens exist outside tracked balances.

### 3. Price monotonicity

```
for all s1 < s2: curve(s1) <= curve(s2)
```

Price never decreases as supply increases.

### 4. Atomic settlement

```
if mint succeeds: supply_after == supply_before + amount AND reserve_after == reserve_before + cost
if mint reverts: supply_after == supply_before AND reserve_after == reserve_before
```

State changes are atomic. Partial execution is impossible.

### 5. Fee conservation

```
total_fees_collected == sum(all_fee_distributions) + undistributed_fees
```

Fees are never created or destroyed, only routed.

## Verification

Each invariant is checked as a require statement in the corresponding contract function. If any check fails, the entire transaction reverts.
