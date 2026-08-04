<p align="center">
  <img src="assets/banner.svg" alt="ord0" width="100%" />
</p>

<p align="center">
  <strong>every ordered set begins at zero.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <a href="#"><img src="https://img.shields.io/badge/chain-robinhood-5865f2.svg" alt="Robinhood Chain" /></a>
  <a href="#"><img src="https://img.shields.io/badge/solidity-%5E0.8.24-363636.svg" alt="Solidity" /></a>
  <a href="#"><img src="https://img.shields.io/badge/uniswap-v4_hook-ff007a.svg" alt="Uniswap v4" /></a>
  <a href="https://ord0-dusky.vercel.app"><img src="https://img.shields.io/badge/website-live-brightgreen.svg" alt="Website" /></a>
</p>

---

[What is ord0](#what-is-ord0) · [Curve math](#curve-math) · [How it works](#how-it-works) · [Constraints](#constraints) · [Papers](#papers) · [Website](#website)

## What is ord0

ord0 is an ERC-20 on Robinhood Chain. It is issued through a bonding curve deployed as a Uniswap v4 hook. There is no team treasury, no premine, no foundation allocation, no insider round. The curve is the schedule; the smart contract enforces it.

An ordinal number is a position in a well-ordered set. The first ordinal, 0, is the empty set ∅. Each mint occupies a unique position on the curve, inherits the cost of all prior mints, and cannot be reordered. The supply is a well-ordered set. The contract enforces the ordering.

There is no admin key, no emergency function, no upgrade path. If everyone who built this disappeared tonight, the contract would run tomorrow against the same rules and the same prices.

## Curve math

Issuance happens through one contract — a Uniswap v4 hook on Robinhood Chain, set as the only minter at deployment and locked there.

```
minted supply at cumulative ether e:
  q(e) = K · (1 − e^(−e/S))       K = 21,000,000    S = 500 ether

price per token at position e:
  p(e) = (S / K) · e^(e/S)

ether owed for burning amount b from current supply q:
  Δe(q, b) = S · ln((K − q + b) / (K − q))
```

The curve is asymptotic — reachable supply is bounded around 20.5M ord0. Anything past ~2,302 cumulative ether is theoretical. Mint price grows exponentially: each new mint costs more than the last. Eventually the marginal cost exceeds the market price and minting halts on its own. Burns continue to redeem against the reserve.

## How it works

```
buyer sends ether
        │
        ▼
  uniswap v4 hook
        │
        ├── ether ──► reserve pool (locked forever)
        │
        ├── 0.3% ──► protocol fee (non-extractable)
        │
        └── ord0 tokens minted to buyer
                at curve price p(e)

burn flow (reverse):

holder sends ord0
        │
        ▼
  uniswap v4 hook
        │
        ├── ord0 burned
        │
        ├── 0.3% ──► protocol fee
        │
        └── ether returned to holder
                at inverse curve price
```

Mint deposits ether into the curve's reserve pool. Burn redeems against that pool. The pool grows monotonically when net mints exceed net burns. The reserve only moves out via burns priced by the inverse curve.

There is no token without a corresponding ether deposit on-chain. The reserve is the proof. The ordering is the guarantee.

## Constraints

Three constraints keep the curve hard to game:

| Constraint | Rule |
|------------|------|
| **Mint cap** | A single mint is capped at 5 ETH |
| **Flash loan protection** | Burning in the same block as your last mint reverts |
| **Genesis jitter** | First 100 blocks: every mint gets a random 0.9–1.1x multiplier — a tax on bots |

## Revenue

```
protocol fee split:
  50%  ──► creator
  30%  ──► stakers (yield in SOL, hourly distribution)
  20%  ──► burn
```

Stakers can withdraw anytime. Distribution is recalculated hourly.

## Papers

26 research papers across five areas:

| Area | Count |
|------|-------|
| Bonding curve mechanics | 6 |
| Protocol architecture | 5 |
| Issuance theory | 5 |
| Revenue distribution | 5 |
| Security & invariants | 5 |

Read them at [ord0-dusky.vercel.app/papers.html](https://ord0-dusky.vercel.app/papers.html).

## Website

| Page | Description |
|------|-------------|
| [Landing](https://ord0-dusky.vercel.app) | Main page with featured papers |
| [Research](https://ord0-dusky.vercel.app/research.html) | Full research index |
| [Papers](https://ord0-dusky.vercel.app/papers.html) | Downloadable PDFs |
| [Whitepaper](https://ord0-dusky.vercel.app/whitepaper.html) | Technical whitepaper |
| [Agent](https://ord0-dusky.vercel.app/agent.html) | AI research assistant |
| [Earn](https://ord0-dusky.vercel.app/earn.html) | Staking & revenue dashboard |

## Project structure

```
ord0/
├── papers/           # 26 research PDFs
├── research/         # individual research pages
├── api/              # serverless endpoints
├── docs/             # technical documentation
├── assets/           # brand assets
├── index.html        # landing page
├── papers.html       # paper browser
├── research.html     # research index
├── whitepaper.html   # whitepaper
├── agent.html        # AI research agent
├── earn.html         # staking dashboard
├── styles.css        # shared styles
├── script.js         # site logic
└── menu.js           # navigation
```

## Contracts

```
token:          tbd
hook:           tbd
manager:        robinhood chain PoolManager
genesis block:  tbd
```

## License

[MIT](LICENSE)
