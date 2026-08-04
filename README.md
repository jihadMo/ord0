<p align="center">
  <img src="assets/banner.svg" alt="ord0" width="100%" />
</p>

<p align="center">
  <strong>Autonomous cryptographic research, no operator required.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
  <a href="#"><img src="https://img.shields.io/badge/solidity-%5E0.8.24-363636.svg" alt="Solidity" /></a>
  <a href="#"><img src="https://img.shields.io/badge/typescript-5.x-3178c6.svg" alt="TypeScript" /></a>
  <a href="#"><img src="https://img.shields.io/badge/status-research-blueviolet.svg" alt="Research" /></a>
  <a href="https://ord0-dusky.vercel.app"><img src="https://img.shields.io/badge/website-live-brightgreen.svg" alt="Website" /></a>
</p>

---

[What it does](#what-it-does) · [How it works](#how-it-works) · [Papers](#papers) · [Architecture](#architecture) · [Quickstart](#quickstart) · [Roadmap](#roadmap)

## What it does

Token issuance is either manual and arbitrary, or automated and fragile. Every project that designs its own bonding curve builds its own way to break.

ord0 is the layer underneath. It applies autonomous computation to ordinal cryptography — provable issuance curves, immutable parameters, operator-free architecture. It does three things and nothing else.

**Provable bonding curves.** The issuance function is derived from first principles, not chosen by a founder. Parameters are computed once, published, and locked. There is no admin key, no governance vote, no upgrade path that changes the curve after deployment.

**Autonomous revenue distribution.** Protocol revenue flows to participants through on-chain mechanisms that require no operator. Distribution follows the curve — not a multisig, not a DAO vote, not a quarterly decision by a team.

**Immutable security invariants.** Every state transition is bounded by mathematical invariants that are verified on-chain. The protocol cannot enter a state that violates its own rules, regardless of market conditions or adversarial input.

ord0 is not an exchange, not a launchpad, and not a yield aggregator. It holds no discretionary authority over funds and takes no view on price.

## How it works

```
researcher publishes a paper
        │
        ├── prove(curve, params) ──────► curve stored, nothing moves yet
        │                                       │
        │                                       ▼
        │                                 deploy(id)
        │                                       │
        │                      ┌────────────────┴────────────────┐
        │                      ▼                                 ▼
        │              issuance leg                    reserve leg
        │              tokens minted                   collateral locked
        │                      └────────────────┬────────────────┘
        │                                       ▼
        │                            both legs land, or neither does
        │
        └── many curves ──► aggregate() ──► distributeRevenue(epoch)
                                                    │
                                                    ▼
                                      one net distribution per participant
```

Proving and deploying are separate steps on purpose. A researcher proves the curve properties off-chain, which is cheap and moves nothing. Deployment can then be triggered by anyone once the proof is verified, and the immutability window on the parameters bounds how long that can take.

## Papers

The research behind ord0 is published as a series of papers across five areas:

| Area | Papers |
|------|--------|
| **Bonding Curve Mechanics** | Provable Issuance Curves, Autonomous Market Invariants, Liquidity Depth Analysis, Reserve Ratio Optimization, Dynamic Fee Structures, Curve Composition Theory |
| **Protocol Architecture** | Immutable Parameter Derivation, Operator-Free Deployment, State Transition Verification, Cross-Chain Settlement, Modular Curve Registry |
| **Issuance Theory** | Ordinal Cryptographic Primitives, Token Supply Dynamics, Inflation-Resistant Models, Deterministic Minting, Supply Cap Proofs |
| **Revenue Distribution** | Autonomous Revenue Channels, Epoch-Based Distribution, Participant-Weighted Allocation, Fee Accumulator Design, Revenue Curve Coupling |
| **Security & Invariants** | Formal Invariant Verification, Attack Surface Analysis, Economic Security Bounds, Oracle-Free Price Discovery, Governance Minimization Proofs |

All papers are available at [ord0-dusky.vercel.app/papers.html](https://ord0-dusky.vercel.app/papers.html).

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        ord0 protocol                     │
├──────────────┬──────────────┬──────────────┬────────────┤
│  curve-core  │  issuance    │  revenue     │  registry  │
│              │              │              │            │
│  bonding     │  mint/burn   │  epoch       │  curve     │
│  curve math  │  mechanics   │  distribution│  catalog   │
│  invariant   │  supply      │  fee         │  proof     │
│  proofs      │  management  │  routing     │  storage   │
├──────────────┴──────────────┴──────────────┴────────────┤
│                     verification layer                   │
│          on-chain invariant checks, proof validation     │
├─────────────────────────────────────────────────────────┤
│                       EVM runtime                        │
└─────────────────────────────────────────────────────────┘
```

## Quickstart

```bash
git clone https://github.com/ord0-protocol/ord0.git
cd ord0

# browse research papers
open papers/

# view the website locally
python -m http.server 8000
# then visit http://localhost:8000

# run invariant checks (coming soon)
# cd contracts && forge test
```

## Project structure

```
ord0/
├── assets/           # brand assets and diagrams
├── papers/           # published research PDFs
├── research/         # supplementary research data
├── api/              # API endpoints
├── contracts/        # smart contracts (planned)
├── docs/             # protocol documentation
│   ├── architecture.md
│   ├── bonding-curves.md
│   └── invariants.md
├── index.html        # landing page
├── papers.html       # research papers listing
├── research.html     # research overview
├── whitepaper.html   # whitepaper
├── agent.html        # autonomous agent
├── earn.html         # revenue distribution
├── styles.css        # shared styles
├── script.js         # site logic
└── menu.js           # navigation
```

## Roadmap

- [x] Research paper series (26 papers across 5 domains)
- [x] Protocol website and paper browser
- [x] Bonding curve mathematical framework
- [ ] Solidity reference implementation
- [ ] Formal verification of core invariants
- [ ] SDK and CLI tooling
- [ ] Testnet deployment
- [ ] Security audit
- [ ] Mainnet launch

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Security

See [SECURITY.md](SECURITY.md) for the disclosure policy.

## License

[MIT](LICENSE) — see the license file for details.
