# AI Materials Discovery Lab

A multi-agent AI system for reasoning about new materials, built as a self-contained interactive artifact. The architecture mirrors a real research group: a supervising **Chief Scientist** agent coordinates a team of specialized agents, each contributing its own analysis, which are then synthesized into a single probabilistic assessment.

## Concept

Materials discovery is increasingly an AI problem as much as a physics problem. This project explores whether a team of specialized agents can *structure* scientific reasoning — not replace the researcher, but organize the way a problem is approached from multiple angles at once.

The human remains the verifier. Every output is meant to be checked by a physicist; the system structures the reasoning, it does not own the judgment.

## Architecture

```
                    Chief Scientist
                          │
   ┌──────────┬───────────┼───────────┬──────────┐
   │          │           │           │          │
Literature  Physics   Bayesian      ML        DFT
   │          │           │           │          │
   └──────────┴─────┬─────┴───────────┴──────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
    Ranking   Sustainability  Economic
                    │
              Discovery Agent
        (proposes new candidates)
```

The Chief Scientist decides which specialists to activate for a given query, each contributes its analysis, and the Chief synthesizes them into a final assessment — framed probabilistically, never as binary conclusions.

## Agents

| Agent | Role |
|-------|------|
| **Chief Scientist** | Defines research directions, routes the query to relevant specialists, synthesizes results |
| **Literature** | Extracts structured knowledge from the scientific literature |
| **Physics** | Infers mechanisms (exchange, Hubbard model, Stoner theory, magnons, SOC) |
| **Bayesian** | Maintains and updates belief scores across application domains |
| **Machine Learning** | Property prediction and candidate generation (GNN / CGCNN / M3GNet style reasoning) |
| **DFT** | Designs simulation campaigns (VASP / Quantum Espresso input strategy) |
| **Ranking** | Scientific, commercial, and feasibility ranking |
| **Sustainability** | Element abundance, toxicity, supply-chain and geopolitical risk |
| **Economic** | Material cost and lab-to-industry scalability |
| **Discovery** | Proposes under-explored candidate materials via white-space heuristics |

## Priority research domains

Spintronics · Magnonics · Neuromorphic materials · Quantum materials · Low-power AI hardware · Energy-efficient data-center technologies · Advanced semiconductors

## Example run

Tested on **Fe₃GaTe₂**, a room-temperature van der Waals ferromagnet. The system:

- reconstructed the mechanism behind its elevated Curie temperature (the Ga-for-Ge substitution contracting the Fe slab and strengthening direct exchange along the Bethe-Slater curve),
- flagged a genuine DFT methodology pitfall regarding the choice of Hubbard *U* on the Fe 3d states and its effect on Fermi-surface topology,
- surfaced a real supply-chain constraint — the geopolitical concentration of refined gallium production.

## Technical notes

The system is built as a single-file React artifact. Each agent is an independent call to the Anthropic API with its own system prompt; the Chief Scientist performs JSON-based routing to decide which agents to activate. Agents run sequentially to stay within rate limits, with automatic retry on failure. Session state (conversations and belief scores) persists across reloads.

## Status

Functional proof of concept. This is a personal research tool exploring AI-assisted reasoning for materials discovery, developed alongside my work in computational condensed-matter physics.

## Author

Built by Mehdi — independent researcher in computational materials physics (MSc, condensed matter / solid-state physics).
