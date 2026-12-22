#!/usr/bin/env bash
# Builds the server. Runs as a normal user from inside this folder (10-minute limit).
set -euo pipefail
cd "$(dirname "$0")"
# Built on the box that runs it, so for its own CPU (AVX-512 on the scoring box).
RUSTFLAGS="-C target-cpu=native" cargo build --release --locked -p mmo-server
# Profile-guided build from pgo/mmo-server.profdata (recorded on the scoring box type). run.sh falls back to the plain
# build if this one fails.
# The profile goes in under a name from its checksum: cargo tracks the flags but not the file, so a new profile at the
# same path would not rebuild.
if [ -f pgo/mmo-server.profdata ]; then
  rm -f target/pgo/release/mmo-server
  P="$PWD/target/pgo-$(cksum <pgo/mmo-server.profdata | cut -d' ' -f1).profdata"
  cp pgo/mmo-server.profdata "$P"
  RUSTFLAGS="-C target-cpu=native -Cprofile-use=$P" CARGO_TARGET_DIR=target/pgo \
    cargo build --release --locked -p mmo-server || echo "PGO build failed, the plain build runs"
fi
