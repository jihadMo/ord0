# Architecture

## Overview

ord0 is structured as a layered protocol with four core modules operating on top of a shared verification layer.

## Modules

### curve-core

The mathematical foundation. Implements bonding curve functions, computes issuance parameters from first principles, and generates proofs that the curve satisfies required invariants.

### issuance

Handles token minting and burning against the bonding curve. Ensures supply changes follow the proven curve exactly.

### revenue

Distributes protocol revenue to participants based on epoch boundaries. Routing follows the curve — no operator discretion.

### registry

Stores proven curves and their parameters. Each curve is keyed by its proof hash. Once registered, parameters cannot be modified.

## Verification layer

Every state transition passes through the verification layer before execution. This layer checks:

- Curve invariants hold after the proposed state change
- Proofs are valid and match the registered curve
- Supply bounds are respected
- Revenue distribution sums correctly

## Design principles

1. **No admin keys.** Once deployed, no address has special privileges.
2. **No upgradability.** The contracts are immutable. New versions deploy as new instances.
3. **No oracle dependency.** Price is determined by the curve, not by an external feed.
4. **Atomic transitions.** Every operation either fully completes or fully reverts.
