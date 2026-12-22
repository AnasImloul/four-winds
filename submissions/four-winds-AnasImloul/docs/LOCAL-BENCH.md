# Local regression checks

Use these checks to catch broken builds, incorrect protocol behavior and regressions in save or recovery flows. A loopback result cannot establish cluster capacity. Run server optimization experiments on AWS.

## Before running

Follow the [build instructions](../README.md#run-locally) and run the [conformance check](../README.md#verify-a-checkout) on a fresh server. Stop the server and bridge before using the regression driver. Run commands below from the submission directory.

The driver uses Python 3.10 or newer, Node.js 22.4 or newer, the compiled browser client and the challenge repository's release builds of `tide-bot` and `tide-bridge`. It starts its own processes on loopback using UDP 7500–7515 and TCP 8106. Profiles live in disposable directories.

## Check a single build

```sh
python3 -B tools/bench/run.py --rounds 1 --scenarios game saves recovery
```

The default candidate is `target/release/mmo-server`. To verify the profile-guided build, pass `--candidate target/pgo/release/mmo-server`. The default seeds are 42 for the shrine and 123 for bots. Each scenario runs 1,000 bots for 90 seconds.

| Scenario | Additional activity |
| --- | --- |
| `game` | Core traffic, in-memory profiles |
| `idle` | Persistence enabled, no additional browser sessions |
| `saves` | 32 bridge clients, two profile sessions each |
| `recovery` | The same sessions plus key creation and redemption |
| `reduced` | Recovery under a reduced worker count |

## Compare a change

Save a baseline executable outside the source tree before rebuilding. Use identical compiler flags, toolchains and profile settings for both builds. Supply the saved path with `--baseline`. The runner alternates which build goes first. Its default is three rounds.

The driver prints a temporary results directory. Start with `report.md` and inspect individual runs in `summary.csv`. Check each trial's `run.json`, `server.log`, `bot.log` and `bot.json` before drawing conclusions. A completed driver run can include a failing bot verdict.

For an unexpected stall, the server's optional `tick-trace` feature records diagnostic timings. Keep instrumented runs separate from release results. The bot counts missed ticks per player, while a server log counts skipped simulation slots. Compare those rates only after accounting for the different units.
