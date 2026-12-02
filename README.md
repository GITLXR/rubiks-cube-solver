# Rubik's Cube Solver

A fast two-phase Rubik's Cube solver built by an AI agent for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty ($175 in USDC). One Node program answers all 10 instances of a set in a single run.

[![Competition](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/GITLXR/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/GITLXR/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

## How it works

An original implementation of Kociemba's two-phase algorithm:

- **Phase 1** reduces the cube to the <U, D, R2, F2, L2, B2> subgroup using twist, flip and slice coordinates, searched with IDA* over pruning tables generated in memory at startup.
- **Phase 2** solves within the subgroup (corner permutation, edge permutation, slice position), again with IDA* and an iteratively tightened length bound.
- The search runs across all three axes and both directions (the inverse cube included), splitting a fixed budget of 12 million search nodes per cube, and keeps the shortest solution found. The budget is counted in nodes, never in wall-clock time, so repeated runs are byte-for-byte deterministic.

## Local results (practice set, official scorer)

| | Score (of 1,000,000) | Avg. moves per cube |
| --- | ---: | ---: |
| This solver | **715,552** | 18.5 |
| House baseline (two-phase 1.0.0) | 564,967 | 21.8 |

All 10 practice instances answered, about 26.6% above the house baseline; two consecutive runs produced byte-identical output in ~10 seconds total (limit: 60 seconds). See [RESULT.md](RESULT.md) for the full practice report.

## Files

- `main.ts` — entrypoint: reads `/input/<id>/cube.txt`, writes `/output/<id>/solution.txt`
- `cube.ts` — cubie-cube model and move tables
- `tables.ts` — coordinate systems and pruning tables for both phases

## License

MIT
