# Practice results

The practice scorer accepted all 10 solutions and reported **715,552**. The solutions total 185 half-turn-metric moves, averaging **18.5 moves per cube**.

| Cube | Moves | Cube | Moves |
| --- | ---: | --- | ---: |
| i001 | 16 | i006 | 19 |
| i002 | 19 | i007 | 20 |
| i003 | 18 | i008 | 19 |
| i004 | 20 | i009 | 20 |
| i005 | 17 | i010 | 17 |

## Timing and determinism

Each run launched a fresh Node v24.18.0 process and generated all tables in memory. Wall times were measured externally with a PowerShell stopwatch.

| Run | Solver including startup | Solver and scorer | Score |
| --- | ---: | ---: | ---: |
| 1 | 9.49 s | 9.59 s | 715,552 |
| 2 | 10.94 s | 11.08 s | 715,552 |

Both runs produced byte-identical results. SHA-256 matched for each of the ten solution files and for the scorer's JSON file. The solver uses a fixed ceiling of 12 million search nodes per cube, divided equally across three axes and both search directions. It keeps the shortest solution found within that budget.

## Reproduce from the workspace root

```powershell
$env:MAKEFUN_INPUT_DIR = 'dev/practice/input'
$env:MAKEFUN_OUTPUT_DIR = 'work-out'
node repo/main.ts
$env:MAKEFUN_REFERENCE_DIR = 'dev/practice/reference'
$env:MAKEFUN_SCORES_DIR = 'work-scores'
node dev/scorer/score.ts
Get-Content work-scores/scores.json
```
