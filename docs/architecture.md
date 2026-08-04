# Architecture

## Overview

ord0 is an ERC-20 token on Robinhood Chain issued through a bonding curve deployed as a Uniswap v4 hook.

## Components

### Uniswap v4 Hook

The sole minter and burner. Set at deployment, locked permanently. Handles:

- Minting: accepts ETH, computes curve price, mints ord0
- Burning: accepts ord0, computes inverse curve price, returns ETH
- Fee collection: 0.3% on each side of every mint and burn

### Reserve Pool

ETH deposited at mint time. Only exits via burns at the inverse curve price. No admin withdrawal, no emergency function.

### Revenue Distribution

- 50% creator
- 30% stakers (yield in SOL, hourly)
- 20% burn

## Invariants

1. **Reserve backing.** Every token has a corresponding ETH deposit on-chain.
2. **Monotonic pricing.** Each mint costs more than the last.
3. **No privilege.** No admin key, no pause, no upgrade path.
4. **Atomic settlement.** Mint or burn fully completes or fully reverts.
